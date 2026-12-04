import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/admin/page-header";
import { AddUserDialog, ResetPasswordDialog, ToggleActiveButton, UserRoleSelect } from "@/components/admin/user-controls";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.users" });
  return { title: t("title") };
}

export default async function UsersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const me = await requireAdmin();

  const [t, users] = await Promise.all([
    getTranslations("admin"),
    db.user.findMany({
      orderBy: [{ active: "desc" }, { role: "asc" }, { name: "asc" }],
      select: { id: true, name: true, email: true, role: true, active: true },
    }),
  ]);

  return (
    <>
      <PageHeader title={t("users.title")} description={`${t("users.intro")} ${t("users.roleHint")}`} actions={<AddUserDialog />} />
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("users.name")}</TableHead>
              <TableHead>{t("users.role")}</TableHead>
              <TableHead className="hidden sm:table-cell">{t("users.status")}</TableHead>
              <TableHead className="text-right"><span className="sr-only">{t("common.actions")}</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => {
              const self = u.id === me.id;
              return (
                <TableRow key={u.id} className={u.active ? undefined : "opacity-60"}>
                  <TableCell className="whitespace-normal">
                    <p className="font-medium text-black">
                      {u.name}
                      {self && <Badge variant="outline" className="ml-2">{t("users.you")}</Badge>}
                    </p>
                    <p className="text-sm break-all text-stone">{u.email}</p>
                  </TableCell>
                  <TableCell>
                    {self ? t(`roles.${u.role}`) : <UserRoleSelect id={u.id} role={u.role} label={`${t("users.role")}: ${u.name}`} />}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={u.active ? "secondary" : "outline"}>{u.active ? t("users.active") : t("users.inactive")}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <ResetPasswordDialog id={u.id} name={u.name} />
                      {!self && <ToggleActiveButton id={u.id} active={u.active} />}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
