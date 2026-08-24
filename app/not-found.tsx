import Link from 'next/link';
import { Link2 } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
        <Link2 size={28} className="text-white/30" />
      </div>
      <h1 className="text-4xl font-bold mb-3">Link not found</h1>
      <p className="text-white/40 mb-8 max-w-sm">
        This short link doesn&apos;t exist or has been deactivated.
      </p>
      <Link href="/" className="btn-primary">
        Go back home
      </Link>
    </div>
  );
}
