# Blocker Hub

Portfolio demo of an internal queue I designed and built while working as a frontend lead.

The job was to answer four questions that otherwise lived in private messages: what is stuck, why, for how long, and who we are waiting on. A blocked task stayed on one board. When every task it was blocked by reached a finished status, the assignee got a post in the team channel. In review, testing, and ready to ship did not count. Clearing the flag by hand removed the card and sent no message.

People stopped refreshing the tracker to find out whether they could start.

This repository is a separate demo for the portfolio. It uses sample tasks and a short version of the rule. It does not contain the company's code, data, or infrastructure, and it does not publish internal productivity numbers.

## Run

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## What is in the demo

The screen follows the internal tool: a hero, a guide for how a block is set, and a board with two sides.

- In block: tasks that are waiting, grouped by project, with type, age, assignee, who was asked, and the issues they are blocked by.
- Blocking: the issues that hold other people. A finished link (resolved, released, closed, rejected) drops off. Review, testing, and ready to ship stay.
- Filters: search by number, only mine, asked me, type, and longest or newest. Digest-style links work: `?side=blocks&mine=1` and `?asked=1`.

The names and issue numbers are sample data.
