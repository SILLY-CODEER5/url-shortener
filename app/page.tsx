'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ShortenForm } from '@/components/ShortenForm';
import { Zap, ShieldCheck, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Edge-fast redirects',
    desc: 'Runs on Vercel Edge — sub-10ms redirects from 300+ global PoPs.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    desc: 'httpOnly JWT cookies, bcrypt-hashed passwords, soft-delete support.',
  },
  {
    icon: BarChart3,
    title: 'Click analytics',
    desc: 'Track every click with async counters — never slows down the redirect.',
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative w-full flex flex-col items-center text-center px-4 pt-24 pb-20 overflow-hidden">
        {/* Background glow */}
        <div
          className="absolute inset-0 -z-10 opacity-30"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% -10%, #4f6ef7, transparent)',
          }}
        />

        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-brand-500/10 text-brand-400 border border-brand-500/20 mb-6">
          <Zap size={12} className="fill-brand-400" />
          Powered by Vercel Edge
        </span>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-5 bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
          Short links.<br />Long impact.
        </h1>

        <p className="text-white/40 text-lg md:text-xl max-w-xl mb-12">
          Turn any URL into a clean, fast, shareable link in one click.
          No sign-up required to start.
        </p>

        {/* Shorten form */}
        <div className="w-full max-w-2xl animate-slide-up">
          <ShortenForm />
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <section className="w-full max-w-5xl px-4 pb-24 grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card hover:border-white/20 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
              <Icon size={20} className="text-brand-400" />
            </div>
            <h3 className="font-semibold text-white mb-2">{title}</h3>
            <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="w-full text-center pb-24 px-4">
        <div className="card max-w-lg mx-auto">
          <h2 className="text-2xl font-bold mb-3">Ready to manage your links?</h2>
          <p className="text-white/40 text-sm mb-6">
            Create an account to get a dashboard, custom aliases, and click tracking.
          </p>
          <Link href="/register" className="btn-primary inline-block">
            Get started free →
          </Link>
        </div>
      </section>
    </div>
  );
}
