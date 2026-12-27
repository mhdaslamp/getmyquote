'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  MessageCircle,
} from 'lucide-react';
import { Badge, BrandLogo, Button } from '@/components/atoms';
import { cn } from '@/lib/utils';

interface LandingSectionsProps {
  isLoggedIn?: boolean;
}

const STEPS = [
  {
    step: '01',
    title: 'Post your requirement',
    description:
      'Describe the B2B service you need, choose one of 10 UAE categories, set your target budget in AED, and pick your Emirate.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Compare provider quotes',
    description:
      'Service providers review your requirement and submit competitive AED quotations with clear proposal notes and timelines.',
    icon: CheckCircle2,
  },
  {
    step: '03',
    title: 'Accept & chat directly',
    description:
      'Accept the quotation that fits best and coordinate onboarding immediately through built-in buyer–provider deal chat.',
    icon: MessageCircle,
  },
];

const FAQS = [
  {
    q: 'What is GetMyQuote?',
    a: 'GetMyQuote is a B2B service request and quotation marketplace built for companies operating across all seven Emirates in the UAE.',
  },
  {
    q: 'Can one account both post requests and submit quotes?',
    a: 'Yes. You can post business requirements in Buyer mode and flip the Service Provider toggle in the sidebar to view other businesses’ requests and submit quotations.',
  },
  {
    q: 'Will I see my own requests when browsing as a Service Provider?',
    a: 'No. When Service Provider mode is active, the backend filters out your own requests so you only see requirements posted by other needers.',
  },
  {
    q: 'When does buyer–provider chat become available?',
    a: 'As soon as a business accepts a quotation on a request, that deal moves into the Accepted Quotes tab where both parties can chat directly.',
  },
];

/**
 * Organism: Lower landing sections covering How it works, FAQ, CTA, and Footer.
 */
export function LandingSections({ isLoggedIn = false }: LandingSectionsProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <>
      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl space-y-2">
          <Badge>How it works</Badge>
          <h2 className="text-2xl font-bold tracking-tight text-[#17212B] sm:text-3xl">
            From business requirement to accepted deal in three steps
          </h2>
          <p className="text-sm leading-relaxed text-[#64748B] sm:text-base">
            Designed for fast B2B procurement and straightforward vendor
            quoting across the UAE.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map(({ step, title, description, icon: Icon }) => (
            <div
              key={step}
              className="rounded-md border border-[#E5E7EB] bg-white p-6 shadow-sm transition-colors hover:border-[#046D31]/40"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#BFE7CA] bg-[#EEF9F0] text-[#046D31]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold tracking-widest text-[#046D31]">
                  STEP {step}
                </span>
              </div>
              <h3 className="mt-5 text-base font-bold text-[#17212B]">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ & CTA */}
      <section id="faq" className="border-t border-[#E5E7EB] bg-[#F8FAF9]">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge>FAQ</Badge>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#17212B] sm:text-3xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-md border border-[#E5E7EB] bg-white"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#17212B] hover:text-[#046D31]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-[#64748B] transition-transform',
                        isOpen && 'rotate-180 text-[#046D31]',
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E5E7EB] px-5 py-3.5 text-sm leading-relaxed text-[#64748B]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* CTA Banner */}
          <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-md border border-[#BFE7CA] bg-[#EEF9F0] p-6 text-center sm:flex-row sm:p-8 sm:text-left">
            <div>
              <h3 className="text-xl font-bold text-[#17212B]">
                Ready to start managing UAE B2B quotes?
              </h3>
              <p className="mt-1 text-sm text-[#64748B]">
                Sign in with the demo account or open your workspace now.
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link href={isLoggedIn ? '/dashboard' : '/login'}>
                <span>{isLoggedIn ? 'Open Dashboard' : 'Sign In Now'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#64748B] sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo showUaeBadge size="sm" />
          <p>Serving businesses across all seven Emirates in the UAE</p>
          <div className="flex items-center gap-4 font-medium">
            <Link href="/login" className="hover:text-[#046D31]">
              Login
            </Link>
            <Link href="/dashboard" className="hover:text-[#046D31]">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
