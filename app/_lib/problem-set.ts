export type ProblemItem = { slug: string; name: string; number: number; tags: string };

// What every problem search matches on: the number, name and topics, in any case. An empty search matches all.
export function matchProblems(items: ProblemItem[], query: string) {
  const needle = query.trim().toLowerCase();
  return needle ? items.filter((item) => `${item.number} ${item.name} ${item.tags}`.toLowerCase().includes(needle)) : items;
}

export type ProblemGroup = { title: string; topics: string[] };

export type SetConfig = {
  title: string;
  description: string;
  doneCookie: string;
  segments: string[];
  dir: string;
  groups?: Record<string, ProblemGroup>;
};

export const PROBLEM_SETS = {
  "component-practice": {
    title: "Component practice",
    description: "One component or hook per problem: state, forms, hooks, TanStack Query, build-your-own.",
    doneCookie: "component-practice-done",
    segments: ["component-practice"],
    dir: "app/_problems/component-practice",
    groups: {
      beginner: { title: "Beginner", topics: ["state", "forms", "rendering"] },
      intermediate: { title: "Intermediate", topics: ["hooks", "async", "patterns"] },
      advanced: { title: "Advanced", topics: ["data fetching", "state design", "TypeScript generics"] },
    },
  },
  drills: {
    title: "Drills",
    description: "Longer builds in stages, each with follow-up questions.",
    doneCookie: "drills-done",
    segments: ["drills"],
    dir: "app/_problems/drills",
  },
  projects: {
    title: "Projects",
    description: "One app per project, built up part by part.",
    doneCookie: "projects-done",
    segments: ["projects"],
    dir: "app/_problems/projects",
    // Part numbers count across the whole set, sorted by `order` in each README.
    // Before adding a second project, number parts per project, or the two projects' parts get mixed numbers.
    groups: {
      "restaurant-bill": { title: "Restaurant bill", topics: ["data fetching", "server state", "shared state"] },
    },
  },
} satisfies Record<string, SetConfig>;

export type SetId = keyof typeof PROBLEM_SETS;
export type ProblemSet = { id: SetId; segments: string[] };

export const SET_IDS = Object.keys(PROBLEM_SETS) as SetId[];

export function isSetId(value: unknown): value is SetId {
  return typeof value === "string" && Object.hasOwn(PROBLEM_SETS, value);
}

export const getSet = (id: SetId): ProblemSet => ({ id, segments: PROBLEM_SETS[id].segments });

// URL can't be created without a base; only the path and query are used.
const PLACEHOLDER_ORIGIN = "http://placeholder.invalid";

export function buildPath(segments: string[], query: Record<string, string> = {}) {
  const url = new URL(PLACEHOLDER_ORIGIN);
  url.pathname = segments.join("/");
  url.search = new URLSearchParams(query).toString();
  return url.pathname + url.search;
}

export const problemPath = (set: ProblemSet, item: Pick<ProblemItem, "slug">) => buildPath([...set.segments, item.slug]);

// Names one problem of one set in saved data, so two sets can use the same slug.
export const problemKey = (set: SetId, slug: string) => `${set}/${slug}`;

export const SOLUTION_SOURCE = "solution";

// `source` set to SOLUTION_SOURCE makes the preview run the problem's solution instead of the learner's files.
export const previewPath = (set: SetId, slug: string, source?: typeof SOLUTION_SOURCE) =>
  buildPath([...PROBLEM_SETS[set].segments, slug, "preview"], source ? { source } : {});

// Any other value is ignored, so the preview runs the learner's files.
export const isSolutionSource = (search: string) => new URLSearchParams(search).get("source") === SOLUTION_SOURCE;

export const listPath = (set: ProblemSet) => buildPath(set.segments);
