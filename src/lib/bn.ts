const DIGITS = '০১২৩৪৫৬৭৮৯';

export function toBnDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => DIGITS[Number(d)]);
}

export function fromBnDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => String(DIGITS.indexOf(d)));
}

export function bnPercent(ratio: number): string {
  return `${toBnDigits(Math.round(ratio * 100))}%`;
}

export function bnMinutes(totalSec: number): string {
  const min = Math.round(totalSec / 60);
  if (min < 60) return `${toBnDigits(min)} মিনিট`;
  return `${toBnDigits(Math.floor(min / 60))} ঘণ্টা ${toBnDigits(min % 60)} মিনিট`;
}

const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

export function bnDate(iso: string): string {
  const d = new Date(iso);
  return `${toBnDigits(d.getDate())} ${MONTHS[d.getMonth()]}`;
}
