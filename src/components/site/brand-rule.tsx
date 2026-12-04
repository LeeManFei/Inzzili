import { cn } from "@/lib/utils";

/** The three stripes from the logo. Marks the start of a section. */
export function BrandRule({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("brand-rule text-brass", className)}>
      <span />
      <span />
      <span />
    </span>
  );
}

export function SectionHeading({
  children,
  className,
  as: Tag = "h2",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2";
  id?: string;
}) {
  return (
    <div className={cn("space-y-4", className)}>
      <BrandRule />
      <Tag
        id={id}
        className={cn(
          "font-display text-balance text-black",
          Tag === "h1" ? "text-4xl leading-[1.1] sm:text-5xl" : "text-3xl leading-tight sm:text-[2.5rem]",
        )}
      >
        {children}
      </Tag>
    </div>
  );
}
