# Scrum · Week 10

**Date:** Friday 4 December 2026

**Sprint:** Sprint 2 · Recipes and profile (finished, released Thu 3 Dec) → Sprint 3 starts (3 Dec – 8 Dec)

---

## Updates

| Person | Done | Next | Blocked by |
|:---|:---|:---|:---|
| **Nathan** | #74 username required, #28 API integration tests (real database in CI now), #29 logging. Sprint 2 release PR #104 merged, tagged v0.2.0 | Sprint 3 board + guides. Monitoring (Checkly web checks, metrics) and end-to-end tests | |
| **Chidumaga** | #23 edit/delete, #24 private/public, #79 recipe page matching Figma. All merged | Sprint 3 cards | |
| **Frank** | #27 search/filter/sort, #67 home page. All his Sprint 2 cards done | Sprint 3 cards | |
| **Vic** | #71 login redirect, #70 sign up extras, #25 edit profile, #54 app banner, #26 preferences, #69 my kitchen. All merged | Sprint 3 cards | |

> Use card numbers so updates link to the board, e.g. *Finished #7, starting #8*.

---

## Decisions

- Sprint 2 done: 22/22 cards merged, released to main as v0.2.0 on Thu
- Sprint 3 is short (ends Tue 8th, report starts Mon 7th), so monitoring and end-to-end tests come first because the brief needs them. Likes, ratings, comments etc only if there's time
- Squash and merge only into develop, check the dropdown before clicking (6 PRs went in as merge commits last sprint)
- Reviewers leave at least one line on the PR saying what they checked, not just approve
- Keep merging develop into your branch every day. Don't start a card early unless it's a draft PR
- npm ci not npm install, and don't commit package-lock.json unless your card adds a package

## Actions

| Action | Who | By |
|:---|:---|:---|
| Approve release PR #104 | Chidumaga | Fri |
| Sprint 3 cards on the board + guides | Nathan | Fri |
| Pick Sprint 3 cards | Everyone | Fri |
| Close Sprint 2 milestone | Nathan | Fri |
| PR with week 8, 9 and 10 notes into Docs/Scrum | Nathan | Fri |
| Small PR adding missing licence headers | Nathan | Mon |
| Sprint 2 screenshots for the report (PR #88, #101, #104, v0.2.0 release, live site) | Nathan | Mon |
| Windows laptops: line ending reset once (commit first, then `git rm --cached -r .` and `git reset --hard`) | Frank, Chidumaga | Before next card |

## Notes

- Sprint 2 finished a day after the planned end, Sprint 1 was 2 weeks late
- 124 unit tests now (was 49) plus integration tests against a real database in CI
- Database changes now go to staging and live automatically after merging, worked for all 3 migrations at release
- Problems this sprint were mostly the same as Sprint 1 (line endings, lockfile noise, files missed from commits) but CI and reviews caught them before merging
- Two merge conflicts in kitchen.test.ts from building cards ahead of the order, both sorted
- Sign up extras (#88) had changes requested in review, good example for the report
