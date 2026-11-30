// ------------------------------------------------------------------
// Case studies ("case logs"). Each one becomes a page at /work/<slug>.
//
// HOW TO PUBLISH ONE
// 1. Replace every [placeholder in square brackets] with real details.
// 2. Add screenshots to /public/work/ (blur client names and data first)
//    and list them under `images`.
// 3. Change `draft: true` to `draft: false`.
//
// Drafts are only shown when running `npm run dev`. They never appear on the live site.
// ------------------------------------------------------------------

export interface CaseResult {
  /** Big number, e.g. "35%" or "3h → 30m" */
  value: string;
  label: string;
}

export interface CaseImage {
  /** Path inside /public, e.g. "/work/ticket-tracker.png" */
  src: string;
  alt: string;
  caption?: string;
}

export interface CaseStudy {
  slug: string;
  draft: boolean;
  /** Short category label shown on the case log, e.g. "Customer support" */
  category: string;
  title: string;
  /** One sentence shown on cards and in link previews */
  summary: string;
  /** Who it was for. Keep it anonymous if needed, e.g. "UK e-commerce client" */
  client: string;
  role: string;
  period: string;
  tools: string[];
  results: CaseResult[];
  situation: string[];
  approach: { title: string; detail: string }[];
  outcome: string[];
  images: CaseImage[];
  /** Optional short quote from a manager or client */
  quote?: { text: string; author: string };
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "support-ticket-tracker",
    draft: true,
    category: "Customer support",
    title: "A ticket tracker that cut first-response time",
    summary:
      "Turned a busy shared inbox into a tracked support queue, so no client query was missed and first replies got faster.",
    client: "[Client or team, e.g. EurosHub support team]",
    role: "Senior Project Executive",
    period: "[Month Year – Month Year]",
    tools: ["Microsoft Excel", "[Email / helpdesk tool]", "[Other tools]"],
    results: [
      { value: "[X]%", label: "faster first response" },
      { value: "[X]", label: "tickets handled per week" },
      { value: "[X]%", label: "resolved within 24 hours" },
    ],
    situation: [
      "[Describe the problem: e.g. client queries arrived in a shared inbox with no owner or status, so some waited days for a reply.]",
      "[Why it mattered: e.g. unhappy clients, repeated follow-ups, managers had no view of the backlog.]",
    ],
    approach: [
      {
        title: "Mapped the queue",
        detail: "[e.g. Listed every type of query and how long each usually took to resolve.]",
      },
      {
        title: "Built the tracker",
        detail: "[e.g. An Excel sheet with owner, status, priority and timestamps, with formulas that flag overdue tickets.]",
      },
      {
        title: "Set a routine",
        detail: "[e.g. A daily 10-minute check of the tracker and a weekly summary for the manager.]",
      },
    ],
    outcome: [
      "[What changed, with numbers: e.g. average first reply went from X hours to Y hours.]",
      "[What the team or clients said, or what it made possible.]",
    ],
    images: [],
  },
  {
    slug: "client-account-health",
    draft: true,
    category: "Account management",
    title: "Keeping client accounts healthy and renewing",
    summary:
      "A simple account-health routine that spotted unhappy clients early and kept communication clear and consistent.",
    client: "[Client portfolio, e.g. 25 small-business accounts]",
    role: "Senior Project Executive",
    period: "[Month Year – Present]",
    tools: ["Microsoft Excel", "[CRM or email tool]"],
    results: [
      { value: "[X]", label: "accounts managed" },
      { value: "[X]%", label: "client retention" },
      { value: "[X]", label: "issues caught before escalation" },
    ],
    situation: [
      "[Describe the starting point: e.g. updates to clients were irregular and problems were only noticed when a client complained.]",
    ],
    approach: [
      {
        title: "Account health scores",
        detail: "[e.g. A sheet scoring each account on responsiveness, open issues and last contact date.]",
      },
      {
        title: "Regular check-ins",
        detail: "[e.g. Fortnightly update emails with a short status summary for every client.]",
      },
      {
        title: "Early warnings",
        detail: "[e.g. Accounts that dropped below a score were flagged to the manager the same week.]",
      },
    ],
    outcome: ["[What changed, with numbers.]"],
    images: [],
  },
  {
    slug: "weekly-excel-reporting",
    draft: true,
    category: "Excel reporting",
    title: "From raw numbers to a weekly report in minutes",
    summary:
      "Rebuilt a slow manual weekly report as a reusable Excel workbook, so the team could act on the numbers the same day.",
    client: "[Team or manager it was for]",
    role: "Senior Project Executive",
    period: "[Month Year]",
    tools: ["Microsoft Excel", "Pivot tables", "[Formulas / charts used]"],
    results: [
      { value: "[Xh → Ym]", label: "time to build the report" },
      { value: "[X]", label: "people using it each week" },
      { value: "[X]", label: "manual errors per month, down from [Y]" },
    ],
    situation: [
      "[e.g. Every week the report was copied together by hand from several exports, took hours and often had mistakes.]",
    ],
    approach: [
      {
        title: "One clean data sheet",
        detail: "[e.g. Pasted exports into a single raw-data tab with consistent columns.]",
      },
      {
        title: "Pivot tables and charts",
        detail: "[e.g. Summary tabs and charts that update when new data is pasted in.]",
      },
      {
        title: "A one-page summary",
        detail: "[e.g. The key numbers on one printable page for the manager's Monday meeting.]",
      },
    ],
    outcome: ["[What changed, with numbers.]"],
    images: [],
  },
];
