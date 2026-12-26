import { ReactNode } from 'react';

interface DashboardTemplateProps {
  sidebar: ReactNode;
  topActions?: ReactNode;
  children: ReactNode;
}

/**
 * Template: Locked-viewport two-column dashboard shell with static sidebar and scrollable center area.
 */
export function DashboardTemplate({
  sidebar,
  topActions,
  children,
}: DashboardTemplateProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#17212B] md:h-screen md:flex-row md:overflow-hidden">
      {sidebar}

      <div className="flex min-w-0 flex-1 flex-col md:h-full md:overflow-hidden">
        {/* Desktop Top Content Bar */}
        <div className="hidden h-16 shrink-0 items-center justify-end border-b border-[#E5E7EB] bg-white px-6 lg:px-8 md:flex">
          {topActions}
        </div>

        <div className="flex-1 scroll-smooth md:overflow-y-auto">
          <div className="flex min-h-full flex-col">
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </main>

            <footer className="mt-12 border-t border-[#E5E7EB] bg-[#F8FAF9] pb-20 md:pb-0">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[#64748B] sm:flex-row sm:px-6 lg:px-8">
                <p className="font-medium text-[#17212B]">
                  GetMy<span className="text-[#046D31]">Quote</span> — B2B
                  Request a Quote Platform
                </p>
                <p>Serving businesses across all seven Emirates in the UAE</p>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
