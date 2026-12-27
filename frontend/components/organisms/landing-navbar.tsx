'use client';

import Link from 'next/link';
import { ArrowRight, LogIn } from 'lucide-react';
import { BrandLogo, Button } from '@/components/atoms';

interface LandingNavbarProps {
  isLoggedIn?: boolean;
}

/**
 * Organism: Top navigation bar for the public GetMyQuote landing page.
 */
export function LandingNavbar({ isLoggedIn = false }: LandingNavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E7EB]/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus:outline-none">
          <BrandLogo showUaeBadge size="md" />
        </Link>

        <nav
          aria-label="Landing Navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#64748B] md:flex"
        >
          <a
            href="#how-it-works"
            className="transition-colors hover:text-[#046D31]"
          >
            How it works
          </a>
          <a href="#faq" className="transition-colors hover:text-[#046D31]">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href="/login">
              <LogIn className="h-3.5 w-3.5 text-[#046D31]" />
              <span>{isLoggedIn ? 'Switch Account' : 'Login'}</span>
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href={isLoggedIn ? '/dashboard' : '/login'}>
              <span>{isLoggedIn ? 'Dashboard' : 'Get Started'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
