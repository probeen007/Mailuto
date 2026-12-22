"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil, Plus, Upload } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import EmptyState from "@/components/ui/empty-state";
import LoadError from "@/components/ui/load-error";
import MailLoader from "@/components/ui/mail-loader";
import GroupModal, { type Group } from "@/components/groups/group-modal";
import SubscriberModal from "@/components/subscribers/subscriber-modal";
import BulkImport from "@/components/subscribers/bulk-import";
import PeopleList from "@/components/subscribers/people-list";
import { useApi } from "@/lib/use-api";
import { repeatLabel } from "@/lib/intervals";
import type { Person } from "@/lib/people";

export default function GroupPage() {
  const { id } = useParams<{ id: string }>();
  const { data: group, error, reload } = useApi<Group & { subscribers: Person[] }>(`/api/groups/${id}`);
  const [modal, setModal] = useState<"" | "add" | "import" | "edit">("");
  const close = (saved?: boolean) => { setModal(""); if (saved) reload(); };

  if (!group) return error ? <LoadError message={error} onRetry={reload} /> : <MailLoader />;

  const buttons = (
    <>
      <button className="btn-secondary" onClick={() => setModal("import")}><Upload className="h-4 w-4" aria-hidden="true" /> Import a list</button>
      <button className="btn-primary" onClick={() => setModal("add")}><Plus className="h-4 w-4" aria-hidden="true" /> Add subscriber</button>
    </>
  );
  return (
    <>
      <Link href="/dashboard/groups" className="mb-3 inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-primary-700"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All groups</Link>
      <PageHeader title={group.name} description={`${repeatLabel(group)}. ${group.templateId ? `Sends "${group.templateId.name}".` : "Its email was deleted, so nothing can be sent."}`}>
        <button className="btn-secondary" onClick={() => setModal("edit")}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit</button>
        {group.subscribers.length > 0 && buttons}
      </PageHeader>
      {!group.isActive && <p className="mb-5 rounded-lg bg-accent-100 p-4 font-medium text-accent-900">This group is paused, so nobody in it gets email. Edit the group to turn sending back on.</p>}
      {group.subscribers.length ? <PeopleList people={group.subscribers} pausedGroups={group.isActive ? undefined : new Set([group._id])} onChange={reload} /> : (
        <EmptyState title="This group is empty" description="Add the people who should get this email.">{buttons}</EmptyState>
      )}
      {modal === "add" && <SubscriberModal defaultGroupId={id} onClose={close} />}
      {modal === "import" && <BulkImport defaultGroupId={id} onClose={close} />}
      {modal === "edit" && <GroupModal group={group} onClose={close} />}
    </>
  );
}
