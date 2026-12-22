"use client";

import { useState } from "react";
import { Plus, Upload, Search } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import EmptyState from "@/components/ui/empty-state";
import LoadError from "@/components/ui/load-error";
import MailLoader from "@/components/ui/mail-loader";
import SubscriberModal from "@/components/subscribers/subscriber-modal";
import BulkImport from "@/components/subscribers/bulk-import";
import PeopleList from "@/components/subscribers/people-list";
import type { Group } from "@/components/groups/group-modal";
import { useApi } from "@/lib/use-api";
import { groupIdOf, statusOf, type Person } from "@/lib/people";

const FILTERS = [["all", "Everyone"], ["problem", "Needs attention"], ["quiet", "Paused or stopped"]] as const;

export default function SubscribersPage() {
  const { data: people, error, reload } = useApi<Person[]>("/api/subscribers");
  const { data: groups } = useApi<Group[]>("/api/groups");
  const [modal, setModal] = useState<"" | "add" | "import">("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");

  const paused = new Set(groups?.filter((g) => !g.isActive).map((g) => g._id));
  const query = search.trim().toLowerCase();
  const shown = (people ?? []).filter((p) =>
    (filter === "all" || statusOf(p, !paused.has(groupIdOf(p))).tone === filter) &&
    (!query || `${p.name} ${p.email} ${p.service}`.toLowerCase().includes(query)));

  const close = (saved?: boolean) => { setModal(""); if (saved) reload(); };
  const buttons = (
    <>
      <button className="btn-secondary" onClick={() => setModal("import")}><Upload className="h-4 w-4" aria-hidden="true" /> Import a list</button>
      <button className="btn-primary" onClick={() => setModal("add")}><Plus className="h-4 w-4" aria-hidden="true" /> Add subscriber</button>
    </>
  );

  return (
    <>
      <PageHeader title="Subscribers" description="The people who get your reminders.">{!!people?.length && buttons}</PageHeader>
      {!people ? (error ? <LoadError message={error} onRetry={reload} /> : <MailLoader />) : people.length === 0 ? (
        <EmptyState title="No subscribers yet" description="Add one person, or import a list from Excel or Google Sheets.">{buttons}</EmptyState>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 md:flex-row">
            <input type="search" aria-label="Search subscribers" placeholder="Search name, email or service" className="input md:max-w-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
            <div className="flex flex-wrap gap-2">
              {FILTERS.map(([key, label]) => <button key={key} type="button" className="choice" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
            </div>
          </div>
          {shown.length ? <PeopleList people={shown} pausedGroups={paused} onChange={reload} /> : (
            <EmptyState icon={Search} title={filter === "problem" && !query ? "No problems to fix" : "No matches"} description={filter === "problem" && !query ? "Every active reminder has a group and a send date." : "Try another word or filter."} />
          )}
        </>
      )}
      {modal === "add" && <SubscriberModal onClose={close} />}
      {modal === "import" && <BulkImport onClose={close} />}
    </>
  );
}
