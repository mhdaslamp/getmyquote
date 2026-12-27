'use client';

import Link from 'next/link';
import {
  ArrowRightCircle,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  FileCheck2,
  Laptop,
  MapPin,
  MessageCircle,
  Scale,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Button } from '@/components/atoms';

interface LandingHeroProps {
  isLoggedIn?: boolean;
}

const TRUST_SECTORS = [
  { icon: Building2, label: 'PRO & Licensing' },
  { icon: FileCheck2, label: 'Tax & Compliance' },
  { icon: Laptop, label: 'Software & IT' },
  { icon: Scale, label: 'Legal Counsel' },
  { icon: ShieldCheck, label: 'Corporate Insurance' },
];

/**
 * Organism: Split hero section showcasing GetMyQuote's UAE B2B quotation workflow.
 */
export function LandingHero({ isLoggedIn = false }: LandingHeroProps) {
  return (
    <section className="overflow-hidden border-b border-[#E5E7EB] bg-gradient-to-b from-[#EEF9F0] via-[#F6FCF8] to-white">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Hero Copy */}
          <div className="space-y-6 lg:col-span-6">
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#17212B] sm:text-5xl lg:text-[3.4rem]">
              <span className="bg-gradient-to-r from-[#046D31] via-[#0F8A43] to-[#2BB673] bg-clip-text text-transparent">
                Smart B2B quotes
              </span>
              <br />
              for UAE business
              <br />
              requirements
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-[#64748B] sm:text-base">
              GetMyQuote connects UAE companies seeking professional services
              with vetted providers. Post requirements in AED, compare
              transparent quotations, and chat directly once accepted.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-[#046D31] to-[#128A47] px-6 shadow-md hover:from-[#035927] hover:to-[#0F6D3E]"
              >
                <Link href={isLoggedIn ? '/dashboard' : '/login'}>
                  <ArrowRightCircle className="h-4 w-4" />
                  <span>{isLoggedIn ? 'Open Dashboard' : 'Start for free'}</span>
                </Link>
              </Button>

              <Button asChild variant="secondary" size="lg">
                <a href="#how-it-works">How it works</a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#046D31]" />
                10+ B2B categories
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#046D31]" />
                All 7 UAE Emirates
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#046D31]" />
                Direct deal chat
              </span>
            </div>
          </div>

          {/* Right Product Showcase Visual */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none">
            <div className="relative mx-auto flex items-center justify-center py-4">
              {/* Surrounding Mini Requirement Badges (Desktop/Tablet) */}
              <div className="absolute -left-2 top-6 z-10 hidden rounded-md border border-[#BFE7CA] bg-white px-3 py-2 shadow-md sm:block">
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#046D31]">
                  <MapPin className="h-3 w-3" />
                  Dubai
                </p>
                <p className="text-xs font-bold text-[#17212B]">PRO Setup</p>
                <p className="text-[11px] text-[#64748B]">AED 14,500</p>
              </div>

              <div className="absolute -right-2 top-16 z-10 hidden rounded-md border border-[#BFE7CA] bg-white px-3 py-2 shadow-md sm:block">
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#046D31]">
                  <MapPin className="h-3 w-3" />
                  Abu Dhabi
                </p>
                <p className="text-xs font-bold text-[#17212B]">Tax Filing</p>
                <p className="text-[11px] text-[#64748B]">AED 6,500</p>
              </div>

              <div className="absolute -left-2 bottom-10 z-10 hidden rounded-md border border-[#BFE7CA] bg-white px-3 py-2 shadow-md sm:block">
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#046D31]">
                  <MapPin className="h-3 w-3" />
                  Sharjah
                </p>
                <p className="text-xs font-bold text-[#17212B]">Bookkeeping</p>
                <p className="text-[11px] text-[#64748B]">AED 3,800</p>
              </div>

              <div className="absolute -right-2 bottom-6 z-10 hidden rounded-md border border-[#BFE7CA] bg-white px-3 py-2 shadow-md sm:block">
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#046D31]">
                  <MapPin className="h-3 w-3" />
                  Ajman
                </p>
                <p className="text-xs font-bold text-[#17212B]">Insurance</p>
                <p className="text-[11px] text-[#64748B]">AED 42,000</p>
              </div>

              {/* Central Quote & Chat Preview Card */}
              <div className="relative z-20 w-full max-w-[330px] rounded-xl border border-[#E5E7EB] bg-white p-2.5 shadow-xl">
                {/* Floating Rating Pill */}
                <div className="absolute -right-3 -top-4 z-30 flex items-center gap-1.5 rounded-full border border-[#BFE7CA] bg-white px-3 py-1 shadow-md">
                  <div className="flex items-center gap-0.5 text-[#046D31]">
                    <Star className="h-3 w-3 fill-[#046D31]" />
                    <Star className="h-3 w-3 fill-[#046D31]" />
                    <Star className="h-3 w-3 fill-[#046D31]" />
                    <Star className="h-3 w-3 fill-[#046D31]" />
                    <Star className="h-3 w-3 fill-[#046D31]" />
                  </div>
                  <span className="text-[11px] font-bold text-[#17212B]">
                    4.9 / 5.0
                  </span>
                </div>

                {/* Dark Green Request Header */}
                <div className="rounded-lg bg-[#082415] p-4 text-white">
                  <div className="flex items-center justify-between text-[11px] text-[#BFE7CA]">
                    <span>Active Request</span>
                    <span>Dubai, UAE</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold">
                    Mainland LLC Company Setup
                  </p>
                  <div className="mt-3 flex items-end gap-1">
                    {[32, 58, 44, 72, 90, 64, 80, 50, 70, 42, 62, 48].map(
                      (height, idx) => (
                        <span
                          key={idx}
                          style={{ height: `${Math.round(height * 0.28)}px` }}
                          className="w-1.5 rounded-full bg-[#2BB673]/80"
                        />
                      ),
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-white/80">
                    <span>Budget: AED 14,500</span>
                    <span className="text-[#6BD095]">3 Quotes</span>
                  </div>
                </div>

                {/* Overlapping Accepted Quote Card */}
                <div className="-mt-2 mx-1 rounded-lg border border-[#BFE7CA] bg-[#EEF9F0] p-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#17212B]">
                      <BriefcaseBusiness className="h-3.5 w-3.5 text-[#046D31]" />
                      Emirates Pro LLC
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#046D31] px-2 py-0.5 text-[10px] font-semibold text-white">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      AED 13,200
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#17212B]">
                    Full DED mainland setup including MOA typing and trade
                    license renewal.
                  </p>
                </div>

                {/* Chat Snippet */}
                <div className="mt-2.5 space-y-2 px-1 pb-1">
                  <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAF9] px-3 py-2">
                    <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#046D31]">
                      <MessageCircle className="h-3 w-3" />
                      Buyer • Deal Chat
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Thanks! Ready to start this week. Please send onboarding
                      details.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* UAE Trust Strip */}
      <div className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {TRUST_SECTORS.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center justify-center gap-2 rounded-md border border-[#E5E7EB]/80 bg-[#F8FAF9] px-3 py-2.5 text-xs font-semibold text-[#17212B]"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#046D31]" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
