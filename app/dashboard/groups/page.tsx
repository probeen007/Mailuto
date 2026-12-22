"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import EmptyState from "@/components/ui/empty-state";
import LoadError from "@/components/ui/load-error";
import MailLoader from "@/components/ui/mail-loader";
import Toast from "@/components/ui/toast";
import GroupModal, { type Group } from "@/components/groups/group-modal";
import { api, messageOf, useApi } from "@/lib/use-api";
import { repeatLabel } from "@/lib/intervals";

export default function GroupsPage() {
  const { data: groups, error, reload } = useApi<Group[]>("/api/groups");
  const [editing, setEditing] = useState<Group | "new" | null>(null);
  const [toast, setToast] = useState("");

  const remove = async (group: Group) => {
    if (!confirm(`Delete the group "${group.name}"?`)) return;
    try {
      await api(`/api/groups/${group._id}`, "DELETE");
      reload();
    } catch (e) {
      setToast(messageOf(e));
    }
  };
  const add = <button className="btn-primary" onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden="true" /> New group</button>;

  return (
    <>
      <PageHeader title="Groups" description="A group sets which email people get and how often.">{!!groups?.length && add}</PageHeader>
      {!groups ? (error ? <LoadError message={error} onRetry={reload} /> : <MailLoader />) : groups.length === 0 ? (
        <EmptyState title="Create your first group" description="Put everyone who gets the same email in one group, such as tenants who pay rent monthly.">{add}</EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => (
            <li key={g._id} className="card flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 break-words text-xl font-semibold"><Link href={`/dashboard/groups/${g._id}`} className="hover:text-primary-700">{g.name}</Link></h2>
                <span className={`chip shrink-0 text-sm ${g.isActive ? "bg-primary-100 text-primary-800" : "bg-line text-ink"}`}>{g.isActive ? "Sending" : "Paused"}</span>
              </div>
              <p className="mt-1">{repeatLabel(g)}, {g.subscriberCount ?? 0} {g.subscriberCount === 1 ? "person" : "people"}</p>
              <p className={`break-words text-sm ${g.templateId ? "text-ink-soft" : "font-medium text-red-700"}`}>{g.templateId ? `Sends "${g.templateId.name}"` : "Its email was deleted. Edit the group to pick another."}</p>
              <div className="mt-auto flex items-center gap-1 pt-5">
                <Link href={`/dashboard/groups/${g._id}`} className="btn-secondary flex-1 sm:flex-none">See people</Link>
                <button className="btn-icon ml-auto" onClick={() => setEditing(g)} aria-label={`Edit ${g.name}`}><Pencil className="h-4 w-4" /></button>
                <button className="btn-icon" onClick={() => remove(g)} aria-label={`Delete ${g.name}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <GroupModal group={editing === "new" ? null : editing} onClose={(saved) => { setEditing(null); if (saved) reload(); }} />}
      {toast && <Toast message={toast} type="error" onClose={() => setToast("")} />}
    </>
  );
}
