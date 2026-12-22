import { redirect } from "next/navigation";
import { auth } from "@/auth";
import DashboardNav from "@/components/dashboard/nav";

export const metadata = { title: "Dashboard", robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/");

  return (
    <div className="days days-top min-h-[100dvh] pb-24 lg:pb-8">
      <a href="#content" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50">Skip to content</a>
      <DashboardNav user={session.user} />
      <main id="content" tabIndex={-1} className="outline-none mx-auto max-w-5xl px-4 py-6 md:py-8">{children}</main>
    </div>
  );
}
