'use client';

import { useState, FormEvent } from 'react';
import { Link2, Loader2, Copy, Check, ChevronDown } from 'lucide-react';

interface ShortenResult {
  shortCode: string;
  shortUrl:  string;
  longUrl:   string;
  createdAt: string;
}

interface Props {
  onSuccess?: (link: ShortenResult & { id: number; clickCount: number; expiresAt: null; isActive: boolean }) => void;
}

export function ShortenForm({ onSuccess }: Props) {
  const [url, setUrl]             = useState('');
  const [alias, setAlias]         = useState('');
  const [showAlias, setShowAlias] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [result, setResult]       = useState<ShortenResult | null>(null);
  const [copied, setCopied]       = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch('/api/shorten', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ url, customAlias: alias || undefined }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong');
        return;
      }

      setResult(data);
      setUrl('');
      setAlias('');
      onSuccess?.({ ...data, id: 0, clickCount: 0, expiresAt: null, isActive: true });
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard() {
    if (!result) return;
    await navigator.clipboard.writeText(result.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="w-full space-y-4">
      {/* Main input row */}
      <form onSubmit={handleSubmit} className="card flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Link2
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
          />
          <input
            type="url"
            placeholder="Paste your long URL here…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="input pl-11"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary flex items-center justify-center gap-2 shrink-0"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
          {loading ? 'Shortening…' : 'Shorten'}
        </button>
      </form>

      {/* Custom alias toggle */}
      <button
        type="button"
        onClick={() => setShowAlias(!showAlias)}
        className="flex items-center gap-1 text-white/30 hover:text-white/60 text-xs transition-colors"
      >
        <ChevronDown
          size={14}
          className={`transition-transform ${showAlias ? 'rotate-180' : ''}`}
        />
        Custom alias
      </button>

      {showAlias && (
        <div className="card animate-slide-up">
          <label className="block text-xs text-white/40 mb-2">
            Custom alias (optional, 4–10 chars, letters/numbers/- /_)
          </label>
          <input
            type="text"
            placeholder="e.g. my-link"
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            className="input"
            minLength={4}
            maxLength={10}
            pattern="[a-zA-Z0-9_-]+"
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3">
          {error}
        </p>
      )}

      {/* Result */}
      {result && (
        <div className="card border-brand-500/30 bg-brand-500/5 animate-slide-up flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-brand-400 font-semibold truncate">{result.shortUrl}</p>
            <p className="text-white/30 text-xs truncate mt-0.5">{result.longUrl}</p>
          </div>
          <button
            onClick={copyToClipboard}
            className="shrink-0 flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg
                       bg-brand-500/20 hover:bg-brand-500/30 text-brand-400 transition-colors"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      )}
    </div>
  );
}
