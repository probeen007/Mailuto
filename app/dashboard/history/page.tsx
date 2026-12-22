"use client";

import { History } from "lucide-react";
import PageHeader from "@/components/ui/page-header";
import EmptyState from "@/components/ui/empty-state";
import LoadError from "@/components/ui/load-error";
import MailLoader from "@/components/ui/mail-loader";
import HistoryList, { type LogEntry } from "@/components/subscribers/history-list";
import { useApi } from "@/lib/use-api";

export default function HistoryPage() {
  const { data, error, reload } = useApi<LogEntry[]>("/api/activity");
  return (
    <>
      <PageHeader title="History" description="Every reminder sent, skipped or marked as paid. The newest 100 are shown." />
      {!data ? (error ? <LoadError message={error} onRetry={reload} /> : <MailLoader />) : data.length ? <HistoryList entries={data} /> : (
        <EmptyState icon={History} title="Nothing sent yet" description="Each sent email is listed here with its time and a copy of the message." />
      )}
    </>
  );
}
