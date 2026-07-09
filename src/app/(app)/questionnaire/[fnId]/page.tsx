import type { Metadata } from "next";
import QuestionnaireClient from "./questionnaire-client";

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
    title: `Опросник ${fnId} — ACRE`,
  };
}

export default function QuestionnairePage({
  params,
}: {
  params: Promise<{ fnId: string }>;
}) {
  return <QuestionnaireClient />;
}
