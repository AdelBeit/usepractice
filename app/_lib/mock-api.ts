type Config = { delayMs: number; failNext: number; failAlways: boolean };

const DEFAULTS: Config = { delayMs: 600, failNext: 0, failAlways: false };
let config: Config = { ...DEFAULTS };

export const mockApi = {
  configure(partial: Partial<Config>) {
    config = { ...config, ...partial };
  },
  reset() {
    config = { ...DEFAULTS };
  },
  get config(): Readonly<Config> {
    return config;
  },
};

async function respond<T>(produce: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, config.delayMs));
  if (config.failAlways || config.failNext > 0) {
    if (config.failNext > 0) config.failNext -= 1;
    throw new Error("Request failed. Please try again.");
  }
  return produce();
}

const CITIES = [
  "Amsterdam", "Athens", "Austin", "Barcelona", "Berlin", "Boston", "Brussels", "Budapest",
  "Cairo", "Cape Town", "Chicago", "Copenhagen", "Dallas", "Denver", "Dublin", "Edinburgh",
  "Florence", "Geneva", "Hamburg", "Helsinki", "Istanbul", "Lisbon", "London", "Madrid",
  "Melbourne", "Milan", "Montreal", "Munich", "Nairobi", "Oslo", "Paris", "Prague", "Rome",
  "Seattle", "Seoul", "Stockholm", "Sydney", "Tokyo", "Toronto", "Vienna", "Warsaw", "Zurich",
];

export function fetchCities(query: string): Promise<string[]> {
  return respond(() => {
    const q = query.trim().toLowerCase();
    return CITIES.filter((city) => city.toLowerCase().includes(q));
  });
}

export type Weather = { date: string; tempC: number; condition: string; humidity: number; windKph: number };

export function fetchWeather(date: Date): Promise<Weather> {
  return respond(() => {
    const day = Math.floor(date.getTime() / 86_400_000);
    const conditions = ["Sunny", "Cloudy", "Rainy", "Windy", "Foggy"];
    return {
      date: date.toDateString(),
      tempC: 8 + (day % 17),
      condition: conditions[day % conditions.length],
      humidity: 30 + ((day * 7) % 60),
      windKph: 5 + ((day * 3) % 35),
    };
  });
}

export type User = { id: string; name: string; email: string };

const NAMES = [
  "Ada Lovelace", "Alan Turing", "Grace Hopper", "Linus Torvalds", "Margaret Hamilton",
  "Dennis Ritchie", "Barbara Liskov", "Ken Thompson", "Radia Perlman", "Tim Berners-Lee",
  "Katherine Johnson", "Edsger Dijkstra", "Frances Allen", "Donald Knuth", "Hedy Lamarr",
  "Guido van Rossum", "Anita Borg", "Brendan Eich", "Sophie Wilson", "Yukihiro Matsumoto",
  "Evelyn Boyd Granville", "John McCarthy", "Mary Allen Wilkes",
];
const USERS: User[] = NAMES.map((name, i) => ({
  id: `u${i + 1}`,
  name,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
}));

export function fetchUser(id: string): Promise<User> {
  return respond(() => {
    const user = USERS.find((u) => u.id === id);
    if (!user) throw new Error(`User ${id} not found`);
    return user;
  });
}

export function fetchUsersPage(page: number, pageSize = 5): Promise<{ users: User[]; page: number; totalPages: number }> {
  return respond(() => ({
    users: USERS.slice((page - 1) * pageSize, page * pageSize),
    page,
    totalPages: Math.ceil(USERS.length / pageSize),
  }));
}

export type Post = { id: string; userId: string; title: string; body: string };

export function fetchPostsByUser(userId: string): Promise<Post[]> {
  return respond(() => {
    const seed = Number(userId.replace(/\D/g, "")) || 1;
    return Array.from({ length: 2 + (seed % 3) }, (_, i) => ({
      id: `${userId}-p${i + 1}`,
      userId,
      title: `Post ${i + 1} by ${userId}`,
      body: `Body of post ${i + 1} written by ${userId}.`,
    }));
  });
}

export type Item = { id: number; title: string; description: string };
const ITEMS: Item[] = Array.from({ length: 37 }, (_, i) => ({
  id: i + 1,
  title: `Item ${i + 1}`,
  description: `Description for item ${i + 1}`,
}));

export function fetchItemsPage(cursor: number | null, limit = 10): Promise<{ items: Item[]; nextCursor: number | null }> {
  return respond(() => {
    const start = cursor ?? 0;
    const items = ITEMS.slice(start, start + limit);
    const next = start + limit;
    return { items, nextCursor: next < ITEMS.length ? next : null };
  });
}

export function fetchWelcomeMessage(): Promise<string> {
  return respond(() => "Welcome back! Your dashboard is ready.");
}

let visitors = 120;
export function fetchVisitors(): Promise<number> {
  return respond(() => {
    visitors += Math.floor(Math.random() * 7) - 2;
    return Math.max(visitors, 0);
  });
}

export type Bookmark = { id: number; title: string; url: string };
let bookmarks: Bookmark[] = [
  { id: 1, title: "React docs", url: "https://react.dev" },
  { id: 2, title: "TanStack Query", url: "https://tanstack.com/query" },
];
let nextBookmarkId = 3;

export const bookmarkApi = {
  list: () => respond(() => [...bookmarks]),
  add: (input: { title: string; url: string }) =>
    respond(() => {
      const bookmark = { id: nextBookmarkId++, ...input };
      bookmarks = [...bookmarks, bookmark];
      return bookmark;
    }),
  remove: (id: number) =>
    respond(() => {
      bookmarks = bookmarks.filter((b) => b.id !== id);
      return { id };
    }),
};

export type Todo = { id: number; text: string; done: boolean };
let todos: Todo[] = [
  { id: 1, text: "Read the prompt twice", done: true },
  { id: 2, text: "Write the happy path", done: false },
];
let nextTodoId = 3;

export const todoApi = {
  list: () => respond(() => [...todos]),
  add: (text: string) =>
    respond(() => {
      const todo = { id: nextTodoId++, text, done: false };
      todos = [...todos, todo];
      return todo;
    }),
  toggle: (id: number) =>
    respond(() => {
      todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      return todos.find((t) => t.id === id)!;
    }),
};

const likes = new Map<string, { liked: boolean; count: number }>();

export const likeApi = {
  get: (postId: string) =>
    respond(() => likes.get(postId) ?? { liked: false, count: 12 }),
  toggle: (postId: string) =>
    respond(() => {
      const current = likes.get(postId) ?? { liked: false, count: 12 };
      const next = { liked: !current.liked, count: current.count + (current.liked ? -1 : 1) };
      likes.set(postId, next);
      return next;
    }),
};

export type PollResults = { question: string; options: { id: string; label: string; votes: number }[] };
const poll: PollResults = {
  question: "Best way to share state between distant components?",
  options: [
    { id: "context", label: "Context", votes: 8 },
    { id: "store", label: "External store", votes: 5 },
    { id: "lift", label: "Lift state up", votes: 11 },
  ],
};

export const pollApi = {
  get: () => respond(() => structuredClone(poll)),
  vote: (optionId: string) =>
    respond(() => {
      const option = poll.options.find((o) => o.id === optionId);
      if (!option) throw new Error("Unknown option");
      option.votes += 1;
      return structuredClone(poll);
    }),
};

export type Profile = { firstName: string; lastName: string; email: string };
let profile: Profile = { firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" };

export const profileApi = {
  get: () => respond(() => ({ ...profile })),
  save: (next: Profile) =>
    respond(() => {
      profile = { ...next };
      return { ...profile };
    }),
};

export type Message = { id: string; text: string };

export function sendMessage(text: string): Promise<Message> {
  return respond(() => ({ id: crypto.randomUUID(), text }));
}

export function subscribe(email: string): Promise<{ ok: true }> {
  return respond(() => {
    if (email.toLowerCase().endsWith("@blocked.test")) throw new Error("This address is blocked");
    return { ok: true as const };
  });
}

const TAKEN_USERNAMES = ["admin", "root", "taken"];

export function checkUsername(username: string): Promise<{ available: boolean }> {
  return respond(() => ({ available: !TAKEN_USERNAMES.includes(username.toLowerCase()) }));
}

export function submitForm(path: string, body: unknown): Promise<{ ok: true }> {
  return respond(() => {
    void path;
    void body;
    return { ok: true as const };
  });
}
