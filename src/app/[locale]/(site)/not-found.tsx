import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/site/brand-rule";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
      <SectionHeading as="h1">{t("title")}</SectionHeading>
      <p className="mt-4 text-lg text-stone">{t("text")}</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-md bg-black px-6 font-semibold text-white">
        {t("home")}
      </Link>
    </div>
  );
}
