import { ProblemPage } from "../../_lib/ProblemPage";
import { getProblems } from "../../_lib/problems";

// Reads a cookie, so this route may block instead of showing a fallback.
export const instant = false;

export function generateStaticParams() {
  return getProblems("projects").map(({ slug }) => ({ slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ProblemPage set="projects" slug={(await params).slug} />;
}
