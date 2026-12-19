import { Link } from 'react-router';
import Character from '../components/play/Character';

export default function NotFoundPage() {
  return (
    <div className="paper mx-auto mt-6 max-w-sm space-y-4 px-6 pb-8 pt-8 text-center text-ink">
      <Character who="didi" act="search" className="mx-auto h-[200px]" />
      <h1 className="text-[24px]">এই পাতাটা খুঁজে পাওয়া গেল না</h1>
      <Link to="/" className="btn-primary inline-flex items-center">
        হোমে ফিরে যাও
      </Link>
    </div>
  );
}
