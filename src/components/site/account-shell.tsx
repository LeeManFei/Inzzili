import { SectionHeading } from "./brand-rule";

/** Shared layout for the customer login and register pages. */
export function AccountShell({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-5 pt-12 pb-24 sm:px-8 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-20 lg:pt-20">
      <div>
        <SectionHeading as="h1">{title}</SectionHeading>
        <p className="mt-4 max-w-md text-lg text-stone">{intro}</p>
      </div>
      <div>
        <div className="rounded-md border border-line bg-white p-6 sm:p-8">{children}</div>
        <div className="mt-6 space-y-3 text-sm text-stone">{footer}</div>
      </div>
    </div>
  );
}
