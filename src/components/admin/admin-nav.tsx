"use client";

import {
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Tags,
  UserRoundCheck,
  UserRound,
  Users,
} from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { logout } from "@/app/actions/auth";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import type { CurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", key: "dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/admin/products", key: "products", icon: Package, adminOnly: false },
  { href: "/admin/enquiries", key: "enquiries", icon: Inbox, adminOnly: false },
  { href: "/admin/categories", key: "categories", icon: Tags, adminOnly: true },
  { href: "/admin/customers", key: "customers", icon: UserRoundCheck, adminOnly: true },
  { href: "/admin/users", key: "users", icon: Users, adminOnly: true },
  { href: "/admin/settings", key: "settings", icon: Settings, adminOnly: true },
  { href: "/admin/account", key: "account", icon: UserRound, adminOnly: false },
] as const;

function NavContent({ user, newEnquiries, onNavigate }: { user: CurrentUser; newEnquiries: number; onNavigate?: () => void }) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  const items = ITEMS.filter((item) => !item.adminOnly || user.role === "ADMIN");

  return (
    <div className="flex h-full flex-col bg-black text-white">
      <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3 px-5 py-6">
        <Image src="/logo.png" alt="" width={40} height={40} className="rounded-full" />
        <span className="font-display text-xl">Inzzili</span>
      </Link>
      <nav className="flex-1 space-y-1 px-3">
        {items.map(({ href, key, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md border-l-[3px] px-3 py-2.5 text-[0.95rem] transition-colors",
                active ? "border-brass bg-white/10 text-white" : "border-transparent text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
              <span className="flex-1">{t(`nav.${key}`)}</span>
              {key === "enquiries" && newEnquiries > 0 && (
                <span className="rounded-full bg-brass px-2 py-0.5 text-xs font-semibold text-black">{newEnquiries}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-4 border-t border-white/15 px-5 py-5">
        <div>
          <p className="truncate font-medium">{user.name}</p>
          <p className="text-sm text-white/60">{t(`roles.${user.role}`)}</p>
        </div>
        <LanguageSwitcher inverted align="start" className="-ml-2" />
        <div className="flex flex-col gap-1 text-sm">
          <Link href="/" target="_blank" className="flex items-center gap-2 py-1 text-white/70 hover:text-white">
            <ExternalLink className="size-4" aria-hidden="true" /> {t("nav.viewSite")}
          </Link>
          <form action={logout}>
            <button type="submit" className="flex items-center gap-2 py-1 text-white/70 hover:text-white">
              <LogOut className="size-4" aria-hidden="true" /> {t("nav.logout")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminSidebar(props: { user: CurrentUser; newEnquiries: number }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 lg:block">
      <NavContent {...props} />
    </aside>
  );
}

export function AdminMobileBar(props: { user: CurrentUser; newEnquiries: number }) {
  const t = useTranslations("admin.nav");
  const [open, setOpen] = useState(false);
  return (
    <div className="sticky top-0 z-30 flex items-center justify-between bg-black px-4 py-3 text-white lg:hidden">
      <Link href="/admin" className="flex items-center gap-2">
        <Image src="/logo.png" alt="" width={32} height={32} className="rounded-full" />
        <span className="font-display text-lg">Inzzili</span>
      </Link>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button type="button" aria-label={t("openMenu")} className="inline-flex size-10 items-center justify-center">
            <Menu className="size-6" />
          </button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 border-none p-0">
          <SheetTitle className="sr-only">{t("openMenu")}</SheetTitle>
          <NavContent {...props} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
