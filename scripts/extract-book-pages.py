import argparse
import io
import sys
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PAGE_OFFSET = 10
BOOKS = {
    "science": "Poribesh O Bigyan Class VIII.pdf",
    "math": "Ganitprabha Class VIII.pdf",
    "english": "Blossome Class VIII.pdf",
}


def main() -> int:
    parser = argparse.ArgumentParser(description="Render textbook pages to WebP (book page = PDF page - 10).")
    parser.add_argument("book", choices=BOOKS.keys())
    parser.add_argument("start", type=int, help="first book page")
    parser.add_argument("end", type=int, help="last book page (inclusive)")
    parser.add_argument("--dpi", type=int, default=140)
    parser.add_argument("--quality", type=int, default=78)
    parser.add_argument("--png-dir", type=Path, help="also write full-quality PNGs here for authoring")
    args = parser.parse_args()

    pdf_path = ROOT / "actual-books" / BOOKS[args.book]
    out_dir = ROOT / "public" / "book-pages" / args.book
    out_dir.mkdir(parents=True, exist_ok=True)
    if args.png_dir:
        args.png_dir.mkdir(parents=True, exist_ok=True)

    doc = pymupdf.open(pdf_path)
    total = 0
    for book_page in range(args.start, args.end + 1):
        pdf_index = book_page + PAGE_OFFSET - 1
        if not 0 <= pdf_index < doc.page_count:
            raise SystemExit(f"Book page {book_page} is outside the PDF ({doc.page_count} pages)")
        pix = doc[pdf_index].get_pixmap(dpi=args.dpi)
        image = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
        target = out_dir / f"p{book_page:03d}.webp"
        image.save(target, "WEBP", quality=args.quality, method=6)
        total += target.stat().st_size
        if args.png_dir:
            doc[pdf_index].get_pixmap(dpi=200).save(args.png_dir / f"p{book_page:03d}.png")
        print(f"{target.relative_to(ROOT)}  {target.stat().st_size // 1024} KB")
    print(f"{args.end - args.start + 1} pages, {total // 1024} KB total")
    return 0


if __name__ == "__main__":
    sys.exit(main())
