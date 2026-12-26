import { ReactNode } from 'react';

interface AuthTemplateProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Template: Split-screen authentication shell with green visual panel and centered form slot.
 */
export function AuthTemplate({ title, subtitle, children }: AuthTemplateProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-white text-[#17212B] lg:grid-cols-12">
      {/* Left Visual Panel */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#023C1B] via-[#046D31] to-[#3B9A5D] p-12 text-white lg:col-span-7 lg:flex lg:rounded-r-[2rem]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#7BE0A3]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-8 h-[28rem] w-[28rem] rounded-full bg-[#012611]/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 30%, rgba(255,255,255,0.28) 0%, transparent 45%), radial-gradient(circle at 75% 75%, rgba(2,38,17,0.55) 0%, transparent 50%)',
          }}
        />

        <div className="relative z-10 max-w-md text-center">
          <h2 className="text-3xl font-bold tracking-tight xl:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col items-center justify-center bg-white px-6 py-10 sm:px-10 lg:col-span-5">
        {children}
      </div>
    </div>
  );
}
