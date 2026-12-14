export type BlockerType =
  | "WAITING_FRONTEND"
  | "WAITING_BACKEND"
  | "WAITING_QA"
  | "WAITING_DESIGN"
  | "WAITING_DEVOPS"
  | "WAITING_PRODUCT_DECISION"
  | "OTHER"

export const text = {
  appName: "Blocker Hub",
  role: "Lead",
  signOut: "Sign out",
  heroTitle: "Cross-team blockers, on one board",
  heroBody: "The tracker stays the place where work happens. The hub shows what is stuck, why, for how long, and which issue has to finish first.",
  guide: "How to set a blocker",
  inBlock: "In block",
  blocking: "Blocking",
  hintBlock: "Issues that are waiting.",
  hintBlocking: "Issues that hold other people.",
  search: "Search by #",
  clearSearch: "Clear search",
  onlyMine: "Only mine",
  askedMe: "Asked me",
  allTypes: "All types",
  type: "Blocker type",
  sort: "Sort",
  longest: "Longest first",
  newest: "Newest first",
  assignee: "Assignee",
  ask: "Ask",
  blockedBy: "Blocked by",
  waiting: "Waiting",
  unassigned: "Unassigned",
  askedChip: "You were asked",
  more: "Show more",
  less: "Show less",
  projects: "Projects",
  empty: "Nothing is waiting for these filters.",
  emptyMine: "No blockers where you are the assignee.",
  emptyAsked: "Nobody has asked you on an active blocker.",
  emptyBlocking: "Nobody is held up by these filters.",
  emptyMineBlocking: "None of your issues are holding someone else right now.",
  close: "Close",
  guideTitle: "How to set a blocker",
  required: "The card exists only when the task is marked blocked. The rest depends on the case.",
  steps: [
    "Mark the task blocked. Without that flag the hub has nothing to show.",
    "Set the type: frontend, backend, QA, design, DevOps, a product decision, or other.",
    "Name a person if you need them now. That sends a personal note in the team channel, even when the task is not blocked.",
    "Write one or two sentences about why the work is standing.",
    "Link the issues you are waiting for. Several are allowed. A plain related link does not count.",
  ],
  nextTitle: "What happens next",
  next: [
    "The board keeps the card until every linked issue is resolved, released, closed, or rejected. In review, testing, ready for testing, and ready to ship still count as waiting.",
    "When the last one finishes, the assignee gets a channel post. The hub does not write back to the tracker, so the flag stays until a person clears it.",
    "Clearing the flag by hand removes the card and sends no post. Closing the waiting task itself does not send one either.",
    "If the person you asked writes a comment, the assignee is pinged once and that person drops off the field.",
    "On weekday mornings the channel gets a digest. An empty queue sends nothing.",
  ],
  types: {
    WAITING_FRONTEND: "Waiting Frontend",
    WAITING_BACKEND: "Waiting Backend",
    WAITING_QA: "Waiting QA",
    WAITING_DESIGN: "Waiting Design",
    WAITING_DEVOPS: "Waiting DevOps",
    WAITING_PRODUCT_DECISION: "Waiting Product Decision",
    OTHER: "Other",
  },
} as const

export function dayLabel(days: number): string {
  return `${days} ${days === 1 ? "day" : "days"}`
}
