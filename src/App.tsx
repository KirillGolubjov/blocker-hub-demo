import { useEffect, useState } from "react"
import {
  ageTone,
  blockingCards,
  groupByProject,
  openLinks,
  projectAnchor,
  readFilters,
  waitingCards,
  type BlockingCard,
  type Filters,
  type WaitingCard,
} from "./board"
import { dayLabel, text, type BlockerType } from "./copy"
import { VIEWER_ID, WAITING } from "./sample"

const TYPES: BlockerType[] = [
  "WAITING_FRONTEND",
  "WAITING_BACKEND",
  "WAITING_QA",
  "WAITING_DESIGN",
  "WAITING_DEVOPS",
  "WAITING_PRODUCT_DECISION",
  "OTHER",
]

function Description({ value, more, less }: { value: string; more: string; less: string }) {
  const [open, setOpen] = useState(false)
  const long = value.length > 120
  return (
    <div className="description">
      <p className={open || !long ? "" : "clamp"}>{value}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? less : more}
        </button>
      )}
    </div>
  )
}

export function App() {
  const [filters, setFilters] = useState<Filters>(() => readFilters(window.location.search))
  const [guide, setGuide] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.side === "blocks") params.set("side", "blocks")
    if (filters.mine) params.set("mine", "1")
    if (filters.side === "blocked" && filters.askedMe) params.set("asked", "1")
    const next = params.size ? `?${params}` : ""
    if (next !== window.location.search) {
      window.history.replaceState(null, "", `${window.location.pathname}${next}`)
    }
  }, [filters.side, filters.mine, filters.askedMe])

  useEffect(() => {
    if (!guide) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGuide(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [guide])

  const waiting = waitingCards(WAITING, filters)
  const blocking = blockingCards(WAITING, filters)
  const waitingGroups = groupByProject(waiting)
  const blockingGroups = groupByProject(blocking)
  const count = filters.side === "blocks" ? blocking.length : waiting.length
  const empty = filters.askedMe
    ? text.emptyAsked
    : filters.mine
      ? (filters.side === "blocks" ? text.emptyMineBlocking : text.emptyMine)
      : (filters.side === "blocks" ? text.emptyBlocking : text.empty)

  function patch(next: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...next }))
  }

  return (
    <div className="app">
      <header className="bar">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true" />
          {text.appName}
        </a>
        <div className="bar-actions">
          <span className="role">{text.role}</span>
          <button type="button" className="ghost">{text.signOut}</button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <h1>{text.heroTitle}</h1>
          <div className="hero-side">
            <p>{text.heroBody}</p>
            <button type="button" className="primary" onClick={() => setGuide(true)}>{text.guide}</button>
          </div>
        </section>

        <section className="list">
          <div className="list-title">
            <h2>{filters.side === "blocks" ? text.blocking : text.inBlock}</h2>
            <span>{count}</span>
          </div>
          <p className="hint">{filters.side === "blocks" ? text.hintBlocking : text.hintBlock}</p>

          {(filters.side === "blocks" ? blockingGroups : waitingGroups).length > 0 && (
            <nav className="jumps" aria-label={text.projects}>
              {(filters.side === "blocks" ? blockingGroups : waitingGroups).map((group) => (
                <a key={group.projectName} href={`#${projectAnchor(group.projectName)}`}>
                  <span>{group.projectName}</span>
                  <strong>{group.items.length}</strong>
                </a>
              ))}
            </nav>
          )}

          <div className="controls">
            <div className="sides" role="group" aria-label={text.inBlock}>
              <button
                type="button"
                aria-pressed={filters.side === "blocked"}
                onClick={() => patch({ side: "blocked" })}
              >
                {text.inBlock}
              </button>
              <button
                type="button"
                aria-pressed={filters.side === "blocks"}
                onClick={() => patch({ side: "blocks", askedMe: false })}
              >
                {text.blocking}
              </button>
            </div>

            <div className="filters">
              <label className="search">
                <span>#</span>
                <input
                  type="search"
                  value={filters.q}
                  placeholder={text.search}
                  aria-label={text.search}
                  onChange={(event) => patch({ q: event.target.value })}
                />
                {filters.q && (
                  <button type="button" aria-label={text.clearSearch} onClick={() => patch({ q: "" })}>×</button>
                )}
              </label>
              <button type="button" className="toggle" aria-pressed={filters.mine} onClick={() => patch({ mine: !filters.mine })}>
                {text.onlyMine}
              </button>
              {filters.side === "blocked" && (
                <button type="button" className="toggle" aria-pressed={filters.askedMe} onClick={() => patch({ askedMe: !filters.askedMe })}>
                  {text.askedMe}
                </button>
              )}
              <select aria-label={text.type} value={filters.type ?? ""} onChange={(event) => patch({ type: (event.target.value || undefined) as BlockerType | undefined })}>
                <option value="">{text.allTypes}</option>
                {TYPES.map((type) => (
                  <option key={type} value={type}>{text.types[type]}</option>
                ))}
              </select>
              <select aria-label={text.sort} value={filters.sort} onChange={(event) => patch({ sort: event.target.value as Filters["sort"] })}>
                <option value="longest">{text.longest}</option>
                <option value="newest">{text.newest}</option>
              </select>
            </div>
          </div>

          {(filters.side === "blocks" ? blockingGroups : waitingGroups).length === 0 ? (
            <p className="empty" role="status">{empty}</p>
          ) : filters.side === "blocks" ? (
            <div className="columns">
              {blockingGroups.map((group) => (
                <section key={group.projectName} id={projectAnchor(group.projectName)} className="project" aria-label={`${group.projectName} (${group.items.length})`}>
                  <h3>
                    <span>{group.projectName}</span>
                    <strong>{group.items.length}</strong>
                  </h3>
                  {group.items.map((item) => (
                    <BlockingArticle key={item.redmineIssueId} card={item} />
                  ))}
                </section>
              ))}
            </div>
          ) : (
            <div className="columns">
              {waitingGroups.map((group) => (
                <section key={group.projectName} id={projectAnchor(group.projectName)} className="project" aria-label={`${group.projectName} (${group.items.length})`}>
                  <h3>
                    <span>{group.projectName}</span>
                    <strong>{group.items.length}</strong>
                  </h3>
                  {group.items.map((item) => (
                    <WaitingArticle key={item.id} card={item} />
                  ))}
                </section>
              ))}
            </div>
          )}
        </section>
      </main>

      {guide && (
        <div className="overlay" onClick={() => setGuide(false)}>
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dialog-head">
              <h2 id="guide-title">{text.guideTitle}</h2>
              <button type="button" className="icon" aria-label={text.close} onClick={() => setGuide(false)}>×</button>
            </div>
            <p className="required">{text.required}</p>
            <ol>
              {text.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <h3>{text.nextTitle}</h3>
            <ul>
              {text.next.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

function WaitingArticle({ card }: { card: WaitingCard }) {
  const asked = card.askUsers.some((person) => person.id === VIEWER_ID) && card.assigneeId !== VIEWER_ID
  const links = openLinks(card)
  return (
    <article className="card" aria-label={`#${card.redmineIssueId}`}>
      <div className="tags">
        <span className={`type ${card.blockerType}`}>{text.types[card.blockerType]}</span>
        <span className={`age ${ageTone(card.blockedDays)}`}>{dayLabel(card.blockedDays)}</span>
        {asked && <span className="asked">{text.askedChip}</span>}
        <a className="number" href={`#${card.redmineIssueId}`}>#{card.redmineIssueId}</a>
      </div>
      <h4><a href={`#${card.redmineIssueId}`}>{card.title}</a></h4>
      <dl>
        <div>
          <dt>{text.assignee}</dt>
          <dd>{card.assigneeName ?? text.unassigned}</dd>
        </div>
        {card.askUsers.length > 0 && (
          <div>
            <dt>{text.ask}</dt>
            <dd>{card.askUsers.map((person) => person.name).join(", ")}</dd>
          </div>
        )}
        {links.length > 0 && (
          <div>
            <dt>{text.blockedBy}</dt>
            <dd className="chips">
              {links.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  title={link.title}
                  className={link.assigneeId === VIEWER_ID ? "chip mine" : "chip"}
                >
                  #{link.id} {link.statusName}
                </a>
              ))}
            </dd>
          </div>
        )}
      </dl>
      {card.description && <Description value={card.description} more={text.more} less={text.less} />}
    </article>
  )
}

function BlockingArticle({ card }: { card: BlockingCard }) {
  return (
    <article className="card" aria-label={`#${card.redmineIssueId}`}>
      <div className="tags">
        <span className="type OTHER">{card.statusName}</span>
        <span className={`age ${ageTone(card.blockedDays)}`}>{dayLabel(card.blockedDays)}</span>
        <a className="number" href={`#${card.redmineIssueId}`}>#{card.redmineIssueId}</a>
      </div>
      <h4><a href={`#${card.redmineIssueId}`}>{card.title}</a></h4>
      <dl>
        <div>
          <dt>{text.assignee}</dt>
          <dd>{card.assigneeName ?? text.unassigned}</dd>
        </div>
        <div>
          <dt>{text.waiting}</dt>
          <dd className="chips">
            {card.blocks.map((block) => (
              <a key={block.redmineIssueId} href={`#${block.redmineIssueId}`} title={block.title} className="chip">
                #{block.redmineIssueId}
              </a>
            ))}
          </dd>
        </div>
      </dl>
    </article>
  )
}
