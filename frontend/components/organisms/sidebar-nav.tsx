'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { BrandLogo } from '@/components/atoms';
import { SearchInput } from '@/components/molecules';
import { AUTH_STORAGE_KEY } from '@/lib/constants';
import { cn } from '@/lib/utils';

export type NavSection = 'dashboard' | 'requests' | 'accepted-quotes';

interface SidebarNavProps {
  onAddRequestClick: () => void;
  onRefreshClick: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeSection: NavSection;
  onSectionChange: (section: NavSection) => void;
  isProviderMode: boolean;
  onProviderModeChange: (enabled: boolean) => void;
  isLoading?: boolean;
}

/**
 * Organism: Responsive navigation (desktop left sidebar, mobile top bar, and mobile bottom pill dock).
 */
export function SidebarNav({
  onAddRequestClick,
  onRefreshClick,
  searchQuery,
  onSearchChange,
  activeSection,
  onSectionChange,
  isProviderMode,
  onProviderModeChange,
  isLoading = false,
}: SidebarNavProps) {
  const router = useRouter();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw =
        window.localStorage.getItem(AUTH_STORAGE_KEY) ||
        window.sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          email?: string;
          user?: { email?: string };
        };
        const resolvedEmail = parsed.user?.email || parsed.email;
        if (resolvedEmail) {
          setUserEmail(resolvedEmail);
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }, []);

  const handleLogout = () => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setUserEmail(null);
    router.push('/login');
  };

  const handleNavClick = (section: NavSection) => {
    onSectionChange(section);
  };

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden h-full w-64 shrink-0 flex-col overflow-y-auto border-r border-[#E5E7EB] bg-white px-4 py-5 md:flex">
        <div className="flex h-full flex-col">
          {/* Brand */}
          <div className="flex items-center justify-between px-1">
            <a
              href="#dashboard"
              onClick={() => handleNavClick('dashboard')}
              className="focus:outline-none"
            >
              <BrandLogo showUaeBadge size="md" />
            </a>
          </div>

          {/* Search Bar */}
          <div className="mt-5">
            <SearchInput
              id="sidebar-search"
              value={searchQuery}
              onChange={onSearchChange}
            />
          </div>

          {/* Primary Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="mt-6 flex flex-col gap-1.5"
          >
            <a
              href="#dashboard"
              onClick={() => handleNavClick('dashboard')}
              className={cn(
                'flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium transition-colors',
                activeSection === 'dashboard'
                  ? 'bg-[#046D31] text-white shadow-sm'
                  : 'text-[#64748B] hover:bg-[#EEF9F0] hover:text-[#046D31]',
              )}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              <span>Dashboard</span>
            </a>

            <a
              href="#requests"
              onClick={() => handleNavClick('requests')}
              className={cn(
                'flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium transition-colors',
                activeSection === 'requests'
                  ? 'bg-[#046D31] text-white shadow-sm'
                  : 'text-[#64748B] hover:bg-[#EEF9F0] hover:text-[#046D31]',
              )}
            >
              <ClipboardList className="h-4 w-4 shrink-0" />
              <span>{isProviderMode ? 'Needer Requests' : 'Service Requests'}</span>
            </a>

            <a
              href="#accepted-quotes"
              onClick={() => handleNavClick('accepted-quotes')}
              className={cn(
                'flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium transition-colors',
                activeSection === 'accepted-quotes'
                  ? 'bg-[#046D31] text-white shadow-sm'
                  : 'text-[#64748B] hover:bg-[#EEF9F0] hover:text-[#046D31]',
              )}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Accepted Quotes</span>
            </a>
          </nav>

          {/* Bottom Actions */}
          <div className="mt-auto flex flex-col gap-2 border-t border-[#E5E7EB] pt-4">
            <div className="flex items-center justify-between gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAF9] px-3 py-2.5">
              <span className="text-xs font-medium text-[#17212B]">
                Service Provider
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isProviderMode}
                aria-label="Toggle Service Provider mode"
                onClick={() => onProviderModeChange(!isProviderMode)}
                className={cn(
                  'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#046D31]/30',
                  isProviderMode ? 'bg-[#046D31]' : 'bg-[#CBD5E1]',
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
                    isProviderMode ? 'translate-x-4' : 'translate-x-0.5',
                  )}
                />
              </button>
            </div>

            {userEmail ? (
              <>
                <div
                  className="truncate px-3 pt-1 text-xs text-[#64748B]"
                  title={userEmail}
                >
                  {userEmail}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-md px-4 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex w-full items-center gap-3 rounded-md px-4 py-2.5 text-left text-sm font-medium text-[#046D31] transition-colors hover:bg-[#EEF9F0]"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Brand & Quick Search Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm md:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <a
            href="#dashboard"
            onClick={() => handleNavClick('dashboard')}
            className="focus:outline-none"
          >
            <BrandLogo showUaeBadge size="sm" />
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={isProviderMode}
              aria-label="Toggle Service Provider mode"
              onClick={() => onProviderModeChange(!isProviderMode)}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors',
                isProviderMode
                  ? 'border-[#046D31] bg-[#046D31] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#64748B] hover:bg-[#EEF9F0] hover:text-[#046D31]',
              )}
            >
              <span>Provider</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              aria-expanded={mobileSearchOpen}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors',
                mobileSearchOpen || searchQuery
                  ? 'border-[#046D31] bg-[#EEF9F0] text-[#046D31]'
                  : 'border-[#E5E7EB] bg-white text-[#17212B] hover:bg-[#EEF9F0] hover:text-[#046D31]',
              )}
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onRefreshClick}
              disabled={isLoading}
              aria-label="Refresh service requests"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#17212B] transition-colors hover:bg-[#EEF9F0] hover:text-[#046D31] disabled:opacity-60"
            >
              <RefreshCw
                className={cn('h-4 w-4', isLoading && 'animate-spin')}
              />
            </button>

            {userEmail ? (
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title={`Log out (${userEmail})`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/login"
                aria-label="Sign in"
                title="Sign In"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#046D31] transition-colors hover:bg-[#EEF9F0]"
              >
                <LogIn className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>

        {(mobileSearchOpen || searchQuery) && (
          <div className="border-t border-[#E5E7EB] bg-white px-4 py-2.5">
            <SearchInput
              id="mobile-search"
              value={searchQuery}
              onChange={onSearchChange}
              className="bg-[#F8FAF9] py-1.5"
            />
          </div>
        )}
      </header>

      {/* Mobile Floating Bottom Pill Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 md:hidden"
      >
        <div className="flex items-center gap-1.5 rounded-full border border-white/50 bg-[#17212B]/20 p-1.5 shadow-lg backdrop-blur-md">
          <a
            href="#dashboard"
            onClick={() => handleNavClick('dashboard')}
            aria-label="Dashboard"
            className={cn(
              'flex h-11 items-center justify-center rounded-full text-sm font-medium transition-all duration-200',
              activeSection === 'dashboard'
                ? 'gap-2 bg-[#046D31] px-4 text-white shadow-sm'
                : 'w-11 bg-white text-[#17212B] shadow-sm hover:bg-[#EEF9F0] hover:text-[#046D31]',
            )}
          >
            <LayoutDashboard className="h-5 w-5 shrink-0" />
            {activeSection === 'dashboard' && <span>Dashboard</span>}
          </a>

          <a
            href="#requests"
            onClick={() => handleNavClick('requests')}
            aria-label="Service Requests"
            className={cn(
              'flex h-11 items-center justify-center rounded-full text-sm font-medium transition-all duration-200',
              activeSection === 'requests'
                ? 'gap-2 bg-[#046D31] px-4 text-white shadow-sm'
                : 'w-11 bg-white text-[#17212B] shadow-sm hover:bg-[#EEF9F0] hover:text-[#046D31]',
            )}
          >
            <ClipboardList className="h-5 w-5 shrink-0" />
            {activeSection === 'requests' && <span>Requests</span>}
          </a>

          <a
            href="#accepted-quotes"
            onClick={() => handleNavClick('accepted-quotes')}
            aria-label="Accepted Quotes"
            className={cn(
              'flex h-11 items-center justify-center rounded-full text-sm font-medium transition-all duration-200',
              activeSection === 'accepted-quotes'
                ? 'gap-2 bg-[#046D31] px-4 text-white shadow-sm'
                : 'w-11 bg-white text-[#17212B] shadow-sm hover:bg-[#EEF9F0] hover:text-[#046D31]',
            )}
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            {activeSection === 'accepted-quotes' && <span>Accepted</span>}
          </a>

          <button
            type="button"
            onClick={onAddRequestClick}
            aria-label="Add Request"
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#046D31] shadow-sm transition-colors hover:bg-[#EEF9F0]',
              isProviderMode && 'hidden',
            )}
          >
            <Plus className="h-5 w-5 shrink-0" />
          </button>
        </div>
      </nav>
    </>
  );
}
