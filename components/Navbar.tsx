'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';
import { Zap, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';

export function Navbar() {
  const router   = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  const isAuth = pathname === '/login' || pathname === '/register';

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0d0d14]/80 backdrop-blur-lg">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
            <Zap size={14} className="fill-white text-white" />
          </div>
          Snip
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-2">
          {!isAuth && (
            <>
              <Link href="/dashboard" className="btn-ghost flex items-center gap-1.5 text-sm">
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-ghost flex items-center gap-1.5 text-sm">
                <LogOut size={15} />
                Logout
              </button>
            </>
          )}
          {isAuth && (
            <>
              <Link href="/login"    className="btn-ghost text-sm">Sign in</Link>
              <Link href="/register" className="btn-primary text-sm py-1.5">Sign up</Link>
            </>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden btn-ghost p-2"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden border-t border-white/5 px-4 py-3 space-y-1 bg-[#0d0d14]">
          <Link href="/dashboard" onClick={() => setOpen(false)} className="block btn-ghost text-sm">
            Dashboard
          </Link>
          <button onClick={() => { setOpen(false); handleLogout(); }} className="block w-full text-left btn-ghost text-sm">
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
