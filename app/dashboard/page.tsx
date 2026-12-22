"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import LoadError from "@/components/ui/load-error";
import MailLoader from "@/components/ui/mail-loader";
import PeopleList from "@/components/subscribers/people-list";
import type { Group } from "@/components/groups/group-modal";
import type { EmailTemplate } from "@/lib/render-template";
import { useApi } from "@/lib/use-api";
import { groupIdOf, statusOf, type Person } from "@/lib/people";
import { shortDay } from "@/lib/schedule";

export default function DashboardPage() {
  const people = useApi<Person[]>("/api/subscribers");
  const groups = useApi<Group[]>("/api/groups");
  const templates = useApi<EmailTemplate[]>("/api/templates");
  const all = [people, groups, templates];
  const error = all.find((a) => a.error)?.error;

  if (!people.data || !groups.data || !templates.data) {
    return error ? <LoadError message={error} onRetry={() => all.forEach((a) => a.reload())} /> : <MailLoader />;
  }

  const steps = [
    { done: templates.data.length > 0, title: "Write the email", text: "Mailuto fills in each person's name and due date.", href: "/dashboard/templates" },
    { done: groups.data.length > 0, title: "Create a group", text: "Choose the email and how often to send it.", href: "/dashboard/groups" },
    { done: people.data.length > 0, title: "Add subscribers", text: "Add one person at a time, or import a CSV file.", href: "/dashboard/subscribers" },
  ];
  const next = steps.findIndex((s) => !s.done);

  if (next !== -1) {
    return (
      <>
        <PageHeader title="Set up your first reminder" description="Finish these steps and Mailuto starts sending on your dates." />
        <ol className="max-w-3xl space-y-3">
            {steps.map((s, i) => (
              <li key={s.title} className={`flex flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center ${i === next ? "bg-white ring-2 ring-primary-600" : "bg-white ring-1 ring-line"}`}>
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-semibold ${s.done ? "bg-primary-600 text-white" : "bg-primary-100 text-primary-800"}`}>{s.done ? <Check className="h-5 w-5" aria-label="Done" /> : i + 1}</span>
                  <div><h2 className="text-lg font-semibold">{s.title}</h2><p className="text-ink-soft">{s.text}</p></div>
                </div>
                {i === next && <Link href={s.href} className="btn-primary">Start <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
              </li>
            ))}
          </ol>
      </>
    );
  }

  const paused = new Set(groups.data.filter((g) => !g.isActive).map((g) => g._id));
  const status = (p: Person) => statusOf(p, !paused.has(groupIdOf(p)));
  const problems = people.data.filter((p) => status(p).tone === "problem");
  const upcoming = people.data.filter((p) => status(p).tone === "good").sort((a, b) => a.nextSendDate!.localeCompare(b.nextSendDate!));

  return (
    <>
      <PageHeader title={problems.length ? `${problems.length} ${problems.length === 1 ? "person needs" : "people need"} your attention` : "No problems to fix"}
        description={`${upcoming.length} ${upcoming.length === 1 ? "reminder" : "reminders"} scheduled.`} />
      {problems.length > 0 && (
        <section className="mb-10">
          <PeopleList people={problems.slice(0, 5)} pausedGroups={paused} onChange={people.reload} />
          {problems.length > 5 && <Link href="/dashboard/subscribers" className="btn-secondary mt-4">See all {problems.length}</Link>}
        </section>
      )}
      <section>
        <h2 className="mb-4 text-xl font-semibold">Going out next</h2>
        {upcoming.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.slice(0, 6).map((p) => (
              <li key={p._id} className="rounded-xl bg-white p-5 ring-1 ring-line">
                <p className="text-lg font-semibold text-primary-700">{status(p).label.replace("Sends ", "").replace(/^./, (c) => c.toUpperCase())}</p>
                <p className="mt-1 truncate font-semibold">{p.name}</p>
                <p className="truncate text-sm text-ink-soft">{p.service}, {shortDay(p.nextSendDate!)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card"><p className="text-ink-soft">No reminders are scheduled. Resume someone, or add a new subscriber.</p></div>
        )}
      </section>
    </>
  );
}
