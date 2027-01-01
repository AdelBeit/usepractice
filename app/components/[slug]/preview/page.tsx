import type { Metadata } from "next";
import { problemPreviewMetadata, ProblemPreviewPage } from "../../../_lib/ProblemPreviewPage";
import { getProblems } from "../../../_lib/problems";

export function generateStaticParams() {
  return getProblems("components").map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return problemPreviewMetadata("components", (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ProblemPreviewPage set="components" slug={(await params).slug} />;
}
