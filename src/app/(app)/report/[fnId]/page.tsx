import type { Metadata } from "next";
import ReportClient from "./report-client";

export function generateStaticParams() {
  return [{ fnId: "demo" }, { fnId: "f-01" }, { fnId: "f-02" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ fnId: string }>;
}): Promise<Metadata> {
  const { fnId } = await params;
  return {
    title: `Отчёт ${fnId} — ACRE`,
  };
}

export default function ReportPage({
  params,
}: {
  params: Promise<{ fnId: string }>;
}) {
  return <ReportClient />;
}
