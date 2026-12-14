import type { BlockerType } from "./copy"
import { NOW, VIEWER_ID, type WaitingIssue } from "./sample"

export type Side = "blocked" | "blocks"
export type Sort = "longest" | "newest"

export type Filters = {
  side: Side
  type?: BlockerType
  sort: Sort
  mine: boolean
  askedMe: boolean
  q: string
}

export type WaitingCard = WaitingIssue & { blockedDays: number }

export type BlockingCard = {
  redmineIssueId: number
  title: string
  statusName: string
  assigneeId: number | null
  assigneeName: string | null
  projectName: string
  blockedDays: number
  blocks: Array<{
    redmineIssueId: number
    title: string
  }>
}

const DONE = new Set(["closed", "rejected", "deployed", "resolved", "resolved (deprecated)"])

export function isFinished(statusName: string): boolean {
  return DONE.has(statusName.trim().toLowerCase())
}

export function blockedDays(createdAt: string, now = NOW): number {
  const ms = now - Date.parse(createdAt)
  return Math.max(0, Math.floor(ms / 86_400_000))
}

export function ageTone(days: number): "calm" | "warn" | "hot" {
  if (days >= 8) return "hot"
  if (days >= 4) return "warn"
  return "calm"
}

export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search)
  const side = params.get("side") === "blocks" ? "blocks" : "blocked"
  return {
    side,
    sort: "longest",
    mine: params.get("mine") === "1",
    askedMe: side === "blocked" && params.get("asked") === "1",
    q: "",
  }
}

export function openLinks(issue: WaitingIssue) {
  return issue.waitingOn.filter((link) => !isFinished(link.statusName))
}

function digits(query: string): string {
  return query.trim().replace(/\D/g, "")
}

export function waitingCards(issues: WaitingIssue[], filters: Filters): WaitingCard[] {
  const query = digits(filters.q)
  const rows = issues
    .filter((issue) => !filters.type || issue.blockerType === filters.type)
    .filter((issue) => !filters.mine || issue.assigneeId === VIEWER_ID)
    .filter((issue) => !filters.askedMe || issue.askUsers.some((person) => person.id === VIEWER_ID))
    .filter((issue) => !query || String(issue.redmineIssueId).includes(query))
    .map((issue) => ({ ...issue, blockedDays: blockedDays(issue.createdAt) }))

  return rows.sort((a, b) => (
    filters.sort === "longest"
      ? a.createdAt.localeCompare(b.createdAt) || a.redmineIssueId - b.redmineIssueId
      : b.createdAt.localeCompare(a.createdAt) || b.redmineIssueId - a.redmineIssueId
  ))
}

export function blockingCards(issues: WaitingIssue[], filters: Filters): BlockingCard[] {
  const source = issues.filter((issue) => !filters.type || issue.blockerType === filters.type)
  const buckets = new Map<number, BlockingCard & { createdAt: string }>()

  for (const issue of source) {
    const days = blockedDays(issue.createdAt)
    for (const link of openLinks(issue)) {
      const current = buckets.get(link.id)
      const block = { redmineIssueId: issue.redmineIssueId, title: issue.title }
      if (!current) {
        buckets.set(link.id, {
          redmineIssueId: link.id,
          title: link.title,
          statusName: link.statusName,
          assigneeId: link.assigneeId,
          assigneeName: link.assigneeName,
          projectName: issue.projectName,
          blockedDays: days,
          blocks: [block],
          createdAt: issue.createdAt,
        })
        continue
      }
      current.blocks.push(block)
      if (issue.createdAt < current.createdAt) {
        current.projectName = issue.projectName
        current.createdAt = issue.createdAt
      }
      current.blockedDays = Math.max(current.blockedDays, days)
    }
  }

  const query = digits(filters.q)
  const rows = [...buckets.values()].filter((row) => {
    if (filters.mine && row.assigneeId !== VIEWER_ID) return false
    if (!query) return true
    if (String(row.redmineIssueId).includes(query)) return true
    return row.blocks.some((block) => String(block.redmineIssueId).includes(query))
  })

  return rows
    .sort((a, b) => (
      filters.sort === "longest"
        ? b.blockedDays - a.blockedDays || a.redmineIssueId - b.redmineIssueId
        : b.redmineIssueId - a.redmineIssueId
    ))
    .map(({ createdAt: _createdAt, ...card }) => card)
}

export function groupByProject<T extends { projectName: string }>(items: T[]) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const bucket = groups.get(item.projectName) ?? []
    bucket.push(item)
    groups.set(item.projectName, bucket)
  }
  return [...groups].map(([projectName, bucket]) => ({ projectName, items: bucket }))
}

export function projectAnchor(name: string): string {
  const slug = name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "")
  return `project-${slug || "untitled"}`
}
