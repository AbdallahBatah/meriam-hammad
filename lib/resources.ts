/** Generic CMS resources edited through /admin/r/[resource] */
export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "markdown" | "number" | "select" | "image" | "bool" | "date" | "slug";
  bi?: boolean; // creates name_en + name_ar
  options?: [string, string][];
  required?: boolean;
  help?: string;
  half?: boolean;
};
export type Resource = {
  table: string;
  title: string;
  singular: string;
  area: string;
  fields: Field[];
  list: { col: string; label: string; kind?: "bool" | "money" | "date" | "ref" }[];
  order: string;
  parent?: { field: string; resource: string; label: string };
  publicPath?: (row: Record<string, any>) => string | null;
};

export const CATEGORIES: [string, string][] = [
  ["training", "BeeSchool — training course"], ["tasting", "BeeSchool — honey tasting & sensory course"], ["school", "BeeSchool — school education"], ["workshop", "Workshop"], ["event", "Workshop — private event / birthday"],
];

export const RESOURCES: Record<string, Resource> = {
  programs: {
    table: "programs", title: "Courses & programmes", singular: "programme", area: "programs", order: "sort, id",
    publicPath: (r) => "/programs/" + r.slug,
    fields: [
      { name: "title", label: "Title", type: "text", bi: true, required: true },
      { name: "slug", label: "URL slug", type: "slug", required: true, help: "Used in the page address: /programs/<slug>", half: true },
      { name: "category", label: "Category", type: "select", options: CATEGORIES, half: true },
      { name: "booking_mode", label: "How people sign up", type: "select", half: true, options: [["book", "Bookable — dates, seats & fee"], ["request", "Booking request — preferred date (no fixed fee)"], ["enquire", "Enquiry only — contact form"]] },
      { name: "image", label: "Main image", type: "image", half: true },
      { name: "tagline", label: "Short tagline", type: "text", bi: true },
      { name: "summary", label: "Summary", type: "textarea", bi: true },
      { name: "body", label: "Page content", type: "markdown", bi: true, help: "Markdown: ## heading, - list, **bold**" },
      { name: "includes", label: "What's included (one per line)", type: "textarea", bi: true },
      { name: "duration", label: "Duration / format", type: "text", bi: true },
      { name: "audience", label: "Audience", type: "text", bi: true },
      { name: "price", label: "Price (default)", type: "number", half: true },
      { name: "discount_price", label: "Discounted price (default)", type: "number", half: true },
      { name: "currency", label: "Currency", type: "text", half: true },
      { name: "discount_label", label: "Discount label", type: "text", bi: true },
      { name: "featured", label: "Featured", type: "bool", half: true },
      { name: "published", label: "Published", type: "bool", half: true },
      { name: "sort", label: "Order", type: "number", half: true },
    ],
    list: [{ col: "title_en", label: "Programme" }, { col: "category", label: "Category" }, { col: "booking_mode", label: "Mode" }, { col: "price", label: "Price", kind: "money" }, { col: "published", label: "Live", kind: "bool" }],
  },
  sessions: {
    table: "sessions", title: "Dates & seats", singular: "date", area: "sessions", order: "start_date DESC",
    parent: { field: "program_id", resource: "programs", label: "Programme" },
    fields: [
      { name: "program_id", label: "Programme", type: "select", required: true },
      { name: "label", label: "Label (e.g. January 2027 cohort)", type: "text", bi: true },
      { name: "start_date", label: "Start date", type: "date", half: true, required: true },
      { name: "end_date", label: "End date", type: "date", half: true },
      { name: "schedule", label: "Schedule text", type: "text", bi: true },
      { name: "seats", label: "Seats", type: "number", half: true },
      { name: "status", label: "Status", type: "select", half: true, options: [["open", "Open"], ["full", "Full"], ["closed", "Closed"]] },
      { name: "price", label: "Price for this date (empty = programme price)", type: "number", half: true },
      { name: "discount_price", label: "Discounted price for this date", type: "number", half: true },
    ],
    list: [{ col: "program_title", label: "Programme" }, { col: "label_en", label: "Label" }, { col: "start_date", label: "Start", kind: "date" }, { col: "end_date", label: "End", kind: "date" }, { col: "seats", label: "Seats" }, { col: "booked", label: "Booked" }, { col: "status", label: "Status" }],
  },
  posts: {
    table: "posts", title: "Journal (blog)", singular: "article", area: "posts", order: "published_at DESC, id DESC",
    publicPath: (r) => "/blog/" + r.slug,
    fields: [
      { name: "title", label: "Title", type: "text", bi: true, required: true },
      { name: "slug", label: "URL slug", type: "slug", required: true, half: true },
      { name: "published_at", label: "Publish date", type: "date", half: true, help: "Future dates are fine — the article shows when published is on." },
      { name: "cover", label: "Cover image", type: "image" },
      { name: "excerpt", label: "Excerpt (also used as meta description)", type: "textarea", bi: true },
      { name: "body", label: "Article", type: "markdown", bi: true },
      { name: "tags", label: "Tags (comma separated)", type: "text", half: true },
      { name: "published", label: "Published", type: "bool", half: true },
    ],
    list: [{ col: "title_en", label: "Title" }, { col: "published_at", label: "Date", kind: "date" }, { col: "published", label: "Live", kind: "bool" }],
  },
  projects: {
    table: "projects", title: "Research & projects", singular: "item", area: "projects", order: "sort, id",
    fields: [
      { name: "title", label: "Title", type: "text", bi: true, required: true },
      { name: "slug", label: "Slug", type: "slug", required: true, half: true },
      { name: "kind", label: "Type", type: "select", half: true, options: [["focus", "Focus area (card)"], ["project", "Project (full story)"]] },
      { name: "summary", label: "Summary", type: "textarea", bi: true },
      { name: "body", label: "Details", type: "markdown", bi: true },
      { name: "partners", label: "Partners", type: "text", bi: true },
      { name: "status", label: "Status label", type: "text", bi: true },
      { name: "image", label: "Image", type: "image" },
      { name: "sort", label: "Order", type: "number", half: true },
      { name: "published", label: "Published", type: "bool", half: true },
    ],
    list: [{ col: "title_en", label: "Title" }, { col: "kind", label: "Type" }, { col: "published", label: "Live", kind: "bool" }],
  },
  faqs: {
    table: "faqs", title: "FAQ", singular: "question", area: "faqs", order: "sort, id",
    fields: [
      { name: "q", label: "Question", type: "text", bi: true, required: true },
      { name: "a", label: "Answer", type: "textarea", bi: true, required: true },
      { name: "category", label: "Category", type: "select", half: true, options: [["general", "General"], ["training", "Training"], ["booking", "Booking & payment"], ["school", "Schools"], ["events", "Events"], ["relocation", "Swarm relocation"]] },
      { name: "sort", label: "Order", type: "number", half: true },
      { name: "published", label: "Published", type: "bool", half: true },
    ],
    list: [{ col: "q_en", label: "Question" }, { col: "category", label: "Category" }, { col: "published", label: "Live", kind: "bool" }],
  },
};

/** Expand fields into actual DB columns */
export function columnsOf(r: Resource) {
  const cols: { col: string; f: Field; lang?: "en" | "ar" }[] = [];
  for (const f of r.fields) {
    if (f.bi) { cols.push({ col: f.name + "_en", f, lang: "en" }); cols.push({ col: f.name + "_ar", f, lang: "ar" }); }
    else cols.push({ col: f.name, f });
  }
  return cols;
}
