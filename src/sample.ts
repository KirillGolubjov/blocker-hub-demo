import type { BlockerType } from "./copy"

export const VIEWER_ID = 42
export const NOW = Date.parse("2026-12-14T09:00:00.000Z")

export type Person = { id: number; name: string }

export type LinkedIssue = {
  id: number
  title: string
  statusName: string
  assigneeId: number | null
  assigneeName: string | null
}

export type WaitingIssue = {
  id: string
  redmineIssueId: number
  title: string
  projectName: string
  blockerType: BlockerType
  assigneeId: number | null
  assigneeName: string | null
  askUsers: Person[]
  waitingOn: LinkedIssue[]
  description: string | null
  createdAt: string
}

const day = 86_400_000

function atDays(days: number): string {
  return new Date(NOW - days * day).toISOString()
}

export const WAITING: WaitingIssue[] = [
  {
    id: "w-1840",
    redmineIssueId: 1840,
    title: "Save a card without leaving checkout",
    projectName: "Billing",
    blockerType: "WAITING_BACKEND",
    assigneeId: 18,
    assigneeName: "Mira Adel",
    askUsers: [
      { id: 42, name: "Kirill Golubjov" },
      { id: 7, name: "Lena Ortega" },
    ],
    waitingOn: [
      { id: 1901, title: "Validate the card form on the server", statusName: "In Review", assigneeId: 3, assigneeName: "Noah Berg" },
      { id: 1902, title: "Store the payment token", statusName: "Deployed", assigneeId: 3, assigneeName: "Noah Berg" },
      { id: 1904, title: "Return a decline the screen can explain", statusName: "Ready for Deploy", assigneeId: 42, assigneeName: "Kirill Golubjov" },
    ],
    description: "Checkout stops on the last step.\nThe server has to accept the card, keep the token, and send back a decline the screen can show.\nUntil 1904 is out, the button stays disabled.",
    createdAt: atDays(18),
  },
  {
    id: "w-1844",
    redmineIssueId: 1844,
    title: "Receipt after a partial refund",
    projectName: "Billing",
    blockerType: "WAITING_QA",
    assigneeId: 42,
    assigneeName: "Kirill Golubjov",
    askUsers: [],
    waitingOn: [
      { id: 1910, title: "Cases for a refund smaller than the charge", statusName: "Testing", assigneeId: 11, assigneeName: "Lea Novak" },
    ],
    description: "The letter still shows the original total. QA is on the refund cases.",
    createdAt: atDays(5),
  },
  {
    id: "w-772",
    redmineIssueId: 772,
    title: "Filters on the small screen",
    projectName: "Cabinet",
    blockerType: "WAITING_DESIGN",
    assigneeId: null,
    assigneeName: null,
    askUsers: [{ id: 9, name: "Owen Park" }],
    waitingOn: [
      { id: 780, title: "Icon set for the filter sheet", statusName: "In Progress", assigneeId: 9, assigneeName: "Owen Park" },
    ],
    description: null,
    createdAt: atDays(2),
  },
  {
    id: "w-550",
    redmineIssueId: 550,
    title: "Which plans we show to new teams",
    projectName: "Growth",
    blockerType: "WAITING_PRODUCT_DECISION",
    assigneeId: 15,
    assigneeName: "Ilya Moroz",
    askUsers: [{ id: 42, name: "Kirill Golubjov" }],
    waitingOn: [],
    description: "Three prices are ready on the screen. We are waiting on which two ship. No task owns the decision, so the ask is a person.",
    createdAt: atDays(11),
  },
  {
    id: "w-90",
    redmineIssueId: 90,
    title: "Empty state when a project has no boards",
    projectName: "Platform",
    blockerType: "WAITING_FRONTEND",
    assigneeId: 42,
    assigneeName: "Kirill Golubjov",
    askUsers: [],
    waitingOn: [
      { id: 99, title: "Copy for the empty project", statusName: "Ready for Testing", assigneeId: 15, assigneeName: "Ilya Moroz" },
    ],
    description: "The layout is in. The sentence it should show is still with product.",
    createdAt: atDays(1),
  },
  {
    id: "w-96",
    redmineIssueId: 96,
    title: "Preview builds for the public site",
    projectName: "Platform",
    blockerType: "WAITING_DEVOPS",
    assigneeId: 21,
    assigneeName: "Sara Quinn",
    askUsers: [],
    waitingOn: [
      { id: 102, title: "Preview hostname per branch", statusName: "In Review", assigneeId: 21, assigneeName: "Sara Quinn" },
      { id: 103, title: "Old preview cleanup", statusName: "Closed", assigneeId: 21, assigneeName: "Sara Quinn" },
    ],
    description: "A branch gets no link until the hostname rule lands. Cleanup of old previews is already closed and does not keep this card.",
    createdAt: atDays(9),
  },
]
