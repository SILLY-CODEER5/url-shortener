'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShortenForm } from '@/components/ShortenForm';
import { LinkCard } from '@/components/LinkCard';
import { Link2, Loader2 } from 'lucide-react';

interface LinkItem {
  id:         number;
  shortCode:  string;
  shortUrl:   string;
  longUrl:    string;
  clickCount: number;
  createdAt:  string;
  expiresAt:  string | null;
  isActive:   boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const [links, setLinks]     = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchLinks() {
    const res = await fetch('/api/links');
    if (res.status === 401) {
      router.push('/login');
      return;
    }
    const data = await res.json();
    setLinks(data.links ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchLinks(); }, []);

  function handleNewLink(link: LinkItem) {
    setLinks((prev) => [link as LinkItem, ...prev]);
  }

  function handleDelete(code: string) {
    setLinks((prev) => prev.filter((l) => l.shortCode !== code));
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">My Links</h1>
        <p className="text-white/40">Create and manage your shortened URLs.</p>
      </div>

      {/* Shorten form */}
      <div className="mb-10">
        <ShortenForm onSuccess={handleNewLink} />
      </div>

      {/* Links list */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-white/30">
          <Loader2 size={24} className="animate-spin mr-3" />
          Loading your links…
        </div>
      ) : links.length === 0 ? (
        <div className="text-center py-20 text-white/20">
          <Link2 size={40} className="mx-auto mb-4 opacity-40" />
          <p className="text-lg font-medium">No links yet</p>
          <p className="text-sm mt-1">Shorten your first URL above!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {links.map((link) => (
            <LinkCard key={link.shortCode} link={link} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
