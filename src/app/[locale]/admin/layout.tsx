import type { Metadata } from "next";
import { AdminMobileBar, AdminSidebar } from "@/components/admin/admin-nav";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Both at once: each database round trip adds to how long the page takes.
  const [user, newEnquiries] = await Promise.all([requireUser(), db.enquiry.count({ where: { status: "NEW" } })]);

  return (
    <div className="min-h-dvh bg-[#f7f5f0] lg:flex">
      <AdminSidebar user={user} newEnquiries={newEnquiries} />
      <AdminMobileBar user={user} newEnquiries={newEnquiries} />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
