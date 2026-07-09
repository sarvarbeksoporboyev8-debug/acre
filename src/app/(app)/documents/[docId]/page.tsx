import type { Metadata } from "next";
import DocumentClient from "./document-client";

export function generateStaticParams() {
  return [{ docId: "demo" }, { docId: "f-01" }, { docId: "f-02" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ docId: string }>;
}): Promise<Metadata> {
  const { docId } = await params;
  return {
    title: `Документ ${docId} — ACRE`,
  };
}

export default function DocumentPage({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  return <DocumentClient />;
}
