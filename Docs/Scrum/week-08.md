# Scrum · Week 8

**Date:** Friday 20 November 2026

**Sprint:** Sprint 1 · Browse and accounts (overrunning)

---

## Updates

| Person | Done | Next | Blocked by |
|:---|:---|:---|:---|
| **Nathan** | #18 unit tests + coverage merged, CI now fails under 70%. User table fix merged (first/last name, username) | #19 first deploy, Vercel + Neon for staging and live | Vercel can't see the repo from my account |
| **Chidumaga** | App shell merged (header, footer, theme, dark mode) | Recipe detail page | Was waiting on Browse and Login, both in now |
| **Frank** | Seed recipes and Browse recipes page merged | Reviews | Line endings on Windows, format check flags files I haven't touched |
| **Vic** | Sign up and Login/logout merged | Reviews, help with testing | |

> Use card numbers so updates link to the board, e.g. *Finished #7, starting #8*.

---

## Decisions

- Sprint 1 carries on past the 12th until Recipe detail and First deploy are in, then we do review + retro
- No hex colours in class names, use the theme classes (text-brand, bg-footer etc)
- Keeping Vic's Sign up button change in the login PR, just mention it in the PR description
- Headings: one rule for all of them (bold Bitter) rather than fixing each page
- Don't run npm audit fix on our branches, it changes the lockfile for everyone. Next.js upgrade goes in its own card next sprint
- Everyone's .env uses their own Neon branch, never production or staging

## Actions

| Action | Who | By |
|:---|:---|:---|
| Recipe detail PR | Chidumaga | |
| First deploy | Nathan | |
| Heading font PR | Nathan | |
| Only prettier your own files, git restore the rest | Frank | |
| Review PRs same day | Everyone | |

## Notes

- 6/8 Sprint 1 cards done (+ User table fix). Left: Recipe detail, First deploy
- CI caught `name` vs `username` on the Browse PR, it passed locally because of an old Prisma client
- Reviews piling up at the end again
