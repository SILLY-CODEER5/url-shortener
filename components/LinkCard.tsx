'use client';

import { useState } from 'react';
import { Copy, Check, Trash2, ExternalLink, MousePointerClick } from 'lucide-react';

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

interface Props {
  link:     LinkItem;
  onDelete: (code: string) => void;
}

export function LinkCard({ link, onDelete }: Props) {
  const [copied,   setCopied]   = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function copyToClipboard() {
    await navigator.clipboard.writeText(link.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDelete() {
    if (!confirm(`Delete /${link.shortCode}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/links/${link.shortCode}`, { method: 'DELETE' });
      if (res.ok) onDelete(link.shortCode);
    } finally {
      setDeleting(false);
    }
  }

  const formattedDate = new Date(link.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <div className="card hover:border-white/20 transition-all duration-150 animate-fade-in">
      <div className="flex items-start gap-4">
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-brand-400 font-semibold text-sm">
              {link.shortUrl}
            </span>
            <span className="flex items-center gap-1 text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">
              <MousePointerClick size={10} />
              {link.clickCount.toLocaleString()}
            </span>
          </div>

          <p className="text-white/30 text-xs truncate max-w-sm" title={link.longUrl}>
            {link.longUrl}
          </p>

          <p className="text-white/20 text-xs mt-2">{formattedDate}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Open */}
          <a
            href={link.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg text-white/30 hover:text-white hover:bg-white/5 transition-colors"
            title="Open link"
          >
            <ExternalLink size={15} />
          </a>

          {/* Copy */}
          <button
            onClick={copyToClipboard}
            className="p-2 rounded-lg text-white/30 hover:text-white hover:bg-white/5 transition-colors"
            title="Copy link"
          >
            {copied ? <Check size={15} className="text-green-400" /> : <Copy size={15} />}
          </button>

          {/* Delete */}
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="p-2 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-40"
            title="Delete link"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
