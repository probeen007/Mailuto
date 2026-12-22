"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { FolderKanban, History, LayoutDashboard, LogOut, Mail, Users } from "lucide-react";
import { signOut } from "next-auth/react";
import Logo from "@/components/art/logo";

const ITEMS = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/dashboard/groups", label: "Groups", Icon: FolderKanban },
  { href: "/dashboard/subscribers", label: "Subscribers", Icon: Users },
  { href: "/dashboard/templates", label: "Templates", Icon: Mail },
  { href: "/dashboard/history", label: "History", Icon: History },
];

interface Props {
  user: { name?: string | null; email?: string | null; image?: string | null };
}

export default function DashboardNav({ user }: Props) {
  const pathname = usePathname();
  const current = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href)) ? ("page" as const) : undefined;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">
          <Link href="/dashboard" aria-label="Mailuto dashboard"><Logo /></Link>
          <nav aria-label="Main" className="hidden flex-1 gap-1 lg:flex">
            {ITEMS.map(({ href, label, Icon }) => (
              <Link key={href} href={href} aria-current={current(href)}
                className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-primary-50 hover:text-ink aria-[current]:bg-primary-100 aria-[current]:text-primary-800">
                <Icon className="h-4 w-4" aria-hidden="true" /> {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex min-w-0 items-center gap-2">
            {user.image && <Image src={user.image} alt="" width={32} height={32} className="h-8 w-8 rounded-full" />}
            <span className="hidden max-w-[180px] truncate text-sm font-medium md:block" title={user.email ?? undefined}>{user.name ?? user.email}</span>
            <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="btn-icon" aria-label="Sign out" title="Sign out"><LogOut className="h-5 w-5" /></button>
          </div>
        </div>
      </header>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {ITEMS.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={current(href)}
            className="group flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-ink-soft aria-[current]:text-primary-700">
            <span className="rounded-full px-3.5 py-1 group-aria-[current]:bg-primary-100"><Icon className="h-5 w-5" aria-hidden="true" /></span>{label}
          </Link>
        ))}
      </nav>
    </>
  );
}
