# Scrum · Week 9

**Date:** Friday 27 November 2026

**Sprint:** Sprint 2 · Recipes and profile (26 Nov – 2 Dec, review + retro Thu 3 Dec)

---

## Updates

| Person | Done | Next | Blocked by |
|:---|:---|:---|:---|
| **Nathan** | #72 .gitattributes, #73 Next.js upgrade (npm audit 0 now), #80 database updates after merge, #22 photo upload. All merged | Username required, then API integration tests and logging | Username required needs #70 sign up extras first |
| **Chidumaga** | #66 recipe name in tab merged. Set up the GitHub environments + Cloudinary keys in Vercel. Started #21 create recipe | Create recipe, then private/public and edit/delete | #21 needs #70 first |
| **Frank** | #68 header and footer merged (app badges, download our app column). Tribe pages #52 PR up | #27 search/filter/sort, then home page | Tribe pages needs reviewing |
| **Vic** | Started #25 edit profile | Login redirect, #70 sign up extras, app download banner | Banner was waiting on #68, unblocked now |

> Use card numbers so updates link to the board, e.g. *Finished #7, starting #8*.

---

## Decisions

- Start cards whenever, but merge in the order in the Sprint 2 overview
- Migrations run from CI after a merge now (develop → staging, main → production). Nobody migrates the shared databases from a laptop
- Photos go to Cloudinary on Vercel, `uploads/` folder locally
- PRs that change the database get tested locally, the preview link breaks until they're merged
- Windows: npm ci not npm install, only prettier your own files, don't commit package-lock unless your card adds a package
- Squash and merge into develop (#84 and #85 were merge commits)

## Actions

| Action | Who | By |
|:---|:---|:---|
| Review Tribe pages | Vic | Mon |
| Get login redirect + sign up extras PRs up | Vic | Mon |
| Merge develop into your branch every day | Everyone | |
| Fix line endings once (commit first, then `git rm --cached -r .` and `git reset --hard`) | Frank, Chidumaga | Before next card |
| Required reviewer on the production environment? | Chidumaga | |
| Week 9 notes into the repo, close Sprint 1 milestone, Vercel screenshot | Nathan | |

## Notes

- Sprint 1 review + retro was Weds, released as v0.1.0. Change for this sprint: merge develop daily, PRs up early
- 6 Sprint 2 PRs merged in the first 2 days
- Frank's header/footer PR had a few problems (line endings, a missing app-badges file, broken node_modules), sorted now
- Preview links might ask for a Vercel login, check Deployment Protection before sending them round
