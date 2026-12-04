import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function LogoLockup({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  const t = useTranslations("brand");
  return (
    <Link href="/" className={cn("flex shrink-0 items-center gap-3", className)}>
      <Image src="/logo.png" alt="" width={52} height={52} priority className="size-11 rounded-full sm:size-[52px]" />
      <span className="leading-none">
        <span className={cn("block font-display text-[1.6rem]", inverted ? "text-white" : "text-black")}>{t("name")}</span>
        <span className={cn("mt-0.5 block text-[0.8rem] font-semibold", inverted ? "text-brass" : "text-brass-deep")}>
          {t("suffix")}
        </span>
      </span>
    </Link>
  );
}
