'use client';

import { useEffect, useState } from 'react';
import {
  LandingHero,
  LandingNavbar,
  LandingSections,
} from '@/components/organisms';
import { getStoredAuthToken } from '@/lib/api';

/**
 * Page: Public GetMyQuote landing page explaining the UAE B2B quote platform.
 */
export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(getStoredAuthToken()));
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#17212B]">
      <LandingNavbar isLoggedIn={isLoggedIn} />
      <main>
        <LandingHero isLoggedIn={isLoggedIn} />
        <LandingSections isLoggedIn={isLoggedIn} />
      </main>
    </div>
  );
}
