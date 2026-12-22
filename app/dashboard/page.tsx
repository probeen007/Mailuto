"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import LoadError from "@/components/ui/load-error";
import MailLoader from "@/components/ui/mail-loader";
import Uto from "@/components/art/uto";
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
    return error ? <LoadError message={error} onRetry={() => all.forEach((a) => a.reload())} /> : <MailLoader label="Opening your mailroom" />;
  }

  const steps = [
    { done: templates.data.length > 0, title: "Write the email", text: "One message with placeholders for names and dates.", href: "/dashboard/templates" },
    { done: groups.data.length > 0, title: "Make a group", text: "Choose which email it sends, and how often.", href: "/dashboard/groups" },
    { done: people.data.length > 0, title: "Add your people", text: "One by one, or import a list.", href: "/dashboard/subscribers" },
  ];
  const next = steps.findIndex((s) => !s.done);

  if (next !== -1) {
    return (
      <>
        <PageHeader title="Let's set up your first reminder" description="Three short jobs, then it runs by itself." />
        <div className="grid items-center gap-6 lg:grid-cols-[3fr_2fr]">
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={s.title} className={`flex flex-col gap-4 rounded-[20px] p-5 sm:flex-row sm:items-center ${i === next ? "bg-white ring-2 ring-primary-600" : "bg-white ring-1 ring-line"}`}>
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold ${s.done ? "bg-primary-600 text-white" : "bg-primary-100 text-primary-800"}`}>{s.done ? <Check className="h-5 w-5" aria-label="Done" /> : i + 1}</span>
                  <div><h2 className="text-lg font-bold">{s.title}</h2><p className="text-ink-soft">{s.text}</p></div>
                </div>
                {i === next && <Link href={s.href} className="btn-primary">Start <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
              </li>
            ))}
          </ol>
          <Uto pose="wave" className="mx-auto hidden w-64 lg:block" />
        </div>
      </>
    );
  }

  const paused = new Set(groups.data.filter((g) => !g.isActive).map((g) => g._id));
  const status = (p: Person) => statusOf(p, !paused.has(groupIdOf(p)));
  const problems = people.data.filter((p) => status(p).tone === "problem");
  const upcoming = people.data.filter((p) => status(p).tone === "good").sort((a, b) => a.nextSendDate!.localeCompare(b.nextSendDate!));

  return (
    <>
      <PageHeader title={problems.length ? `${problems.length} ${problems.length === 1 ? "person needs" : "people need"} your attention` : "Everything is on track"}
        description={`${upcoming.length} ${upcoming.length === 1 ? "reminder" : "reminders"} scheduled.`} />
      {problems.length > 0 && (
        <section className="mb-10">
          <PeopleList people={problems.slice(0, 5)} pausedGroups={paused} onChange={people.reload} />
          {problems.length > 5 && <Link href="/dashboard/subscribers" className="btn-secondary mt-4">See all {problems.length}</Link>}
        </section>
      )}
      <section>
        <h2 className="mb-4 text-xl font-bold">Going out next</h2>
        {upcoming.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.slice(0, 6).map((p) => (
              <li key={p._id} className="rounded-[20px] bg-white p-5 ring-1 ring-line">
                <p className="font-display text-lg font-bold text-primary-700">{status(p).label.replace("Sends ", "").replace(/^./, (c) => c.toUpperCase())}</p>
                <p className="mt-1 truncate font-semibold">{p.name}</p>
                <p className="truncate text-sm text-ink-soft">{p.service}, {shortDay(p.nextSendDate!)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="card flex items-center gap-5"><Uto pose="sleep" className="w-24 shrink-0" /><p className="text-ink-soft">No reminders are scheduled. Resume someone, or add a new subscriber.</p></div>
        )}
      </section>
    </>
  );
}
