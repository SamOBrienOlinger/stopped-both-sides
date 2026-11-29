# Substantial redesign: implementation and evidence

## Baseline

- Production and rollback: `5dfeffa5df776659e8eb8c4584d99a93258d5adc`.
- Existing redesign head at the start: `806df0168a6b1ab8816bbe40ac1190bafbca56ae`.
- Both refs have tree `52ce5d77bb9e7333b7cf1aae00d4420c7d5e0931`; the branch was fast-forwarded to production without rewriting history.
- Existing production URL: <https://samobrienolinger.github.io/stopped-both-sides/?lang=en#play>.
- Production Pages run: [46181272782](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46181272782).
- Baseline core verification: 177 JavaScript files checked; 303 unit checks passed.
- Baseline live browser result: 17/18 jobs passed. The remaining job timed out waiting for the initial Arabic module request before its Cancel assertion. Investigation is recorded separately; this is not claimed as a demonstrated language-retention defect.

## Sequence and definition of done

| Phase | Deliverable | Status |
| --- | --- | --- |
| 0 | Baseline, preserved branch, isolated local and public preview arrangements, inventory | Recorded and verified; baseline screenshots retained; exact-reference comparisons in CI |
| 1 | Shared design system and complete landing–decision–feedback–comparison–recap journey | Implemented; candidate browser verification in progress |
| 2 | Site-wide consistency, five pathways, contextual terms, evidence interaction, About, facilitation/evaluation materials | Implemented; candidate browser verification in progress |
| 3 | Browser, language, responsive, scene, accessibility and performance verification; repair observed defects | Pending |
| 4 | Exact candidate, PR, preview, release, publication verification and rollback record | Pending |

Priority sets order, not permission to omit the wider deliverables. Existing artwork, authored casting, content, routes, scores and browser records remain valid. No accounts, analytics, new scenarios, framework migration or external outreach are included.

## Requirement checklist

| Requirement | Phase | Implementation / evidence | Status |
| --- | --- | --- | --- |
| Preserve approved characters, Irish backgrounds and scene casting | All | Existing `encounters/story-cast.mjs`, scene layouts and asset inventory | Preserved; final review pending |
| Shared typography, spacing, colour, navigation, buttons, cards and dialogs | 1–2 | Shared design system | Implemented; candidate browser verification in progress |
| Clear first-time entry, role choice and returning-user progress | 1 | Landing and shared encounter UI | Implemented; candidate browser verification in progress |
| Intentional mobile and desktop decision composition | 1 | Shared encounter UI | Implemented; candidate browser verification in progress |
| Concise feedback and visible authored reasoning | 1 | Shared and original practice UI | Implemented; candidate browser verification in progress |
| Prominent comparison with actual characters, answers, reasoning and sources | 1 | Comparison component | Implemented; candidate browser verification in progress |
| Educational recap, reflection and continuation | 1 | Shared and original recaps | Implemented; candidate browser verification in progress |
| Five pathways using existing situations | 2 | Pathways | Pending |
| Contextual terminology | 2 | Existing authored terms; broader entry points | Pending |
| Layered research and accessible counts/rates interaction | 2 | Evidence learning page | Pending |
| About page, verified catalogue facts and collaboration routes | 2 | About | Pending |
| Facilitator guidance, evaluation protocol, review requests, factual case study | 2–3 | Supporting documents | Pending |
| Existing nine languages and correct Arabic direction | All | Translation checks and browser journeys | Pending final changes |
| Progress, privacy and shared-search import alignment | All | Existing contracts and targeted checks | Baseline passed |
| Preview origin and dedicated storage namespace | 0–4 | Existing raw.githack namespace; local origin | Baseline passed |
| Complete scene/casting inventory and visual inspection | 0–3 | Inventory, scene checks and captures | Pending |
| Matched desktop/phone before-and-after evidence | 0–3 | Browser captures | Implemented; candidate browser verification in progress |
| Keyboard, focus, scaling, reduced motion and contrast review | 3 | Recorded manual checks and browser coverage | Pending |
| Performance measurements with stated conditions | 3 | Measurement record | Pending |
| Release candidate, PR, production and rollback verification | 4 | Release report | Pending |

## External evaluation

Participant usability and educational studies, independent legal/language review, and testing on physical iOS/Android devices require people or equipment not supplied in this development session. Prepare the protocols and review materials; do not invent observations, claim WCAG conformance, field Core Web Vitals or educational effectiveness. New UI copy is a working translation until independently reviewed. Existing legal learning content is retained.

## Candidate asset revision

The candidate uses `civic-redesign-20261129-1` for changed client files and their transitive import parents. Both applications and the privacy search bootstrap import the same site-search revision. All three HTML entrypoints identify the revision in `meta[name="sbs-release"]`. Production remains on the recorded baseline until verification and release.

## Design contrast checks

Calculated sRGB contrast for the shared tokens: ink/white 13.63:1; public/white 7.30:1; Garda/white 6.64:1; muted/canvas 5.93:1; accent/white 4.89:1; focus/white 6.70:1. These token checks supplement, rather than replace, rendered and manual evaluation.
