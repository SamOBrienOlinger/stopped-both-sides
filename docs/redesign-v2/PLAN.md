# Substantial redesign: candidate-development record

Prepared 29 November 2026. This document records implemented scope, the first candidate's evidence and the verification work identified during development. **It is not a declaration that the repaired candidate has passed its release gates or been published.** The final candidate SHA, requirement dispositions, exact-revision verification results, merge and production checks are recorded in the [PR #54 release ledger](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54), so later release results do not require a documentation-only candidate and another CI cycle.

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
| 1 | Shared design system and complete landing–decision–feedback–comparison–recap journey | Implemented; initial route evidence captured; repaired candidate verification pending |
| 2 | Site-wide consistency, five pathways, contextual terms, evidence interaction, About, facilitation/evaluation materials | Implemented; final integrated verification and external reviews pending |
| 3 | Browser, language, responsive, scene, accessibility and performance verification; repair observed defects | In progress: initial core and four-width evidence runs passed; compatibility checks exposed defects; local repairs require a new exact-candidate run |
| 4 | Exact candidate, PR, preview, release, publication verification and rollback record | PR #54 and release procedure prepared; final verification, merge and publication pending in the PR ledger |

Priority sets order, not permission to omit the wider deliverables. Existing artwork, authored casting, content, routes, scores and browser records remain valid. No accounts, analytics, new scenarios, framework migration or external outreach are included.

## Requirement checklist

“Implemented” describes code or materials present in the candidate. It does not mean that final browser verification, independent review or release has passed. The following is the development snapshot; the PR #54 ledger holds final dispositions for every requirement.

| Requirement | Phase | Implementation and evidence location | Verification or external status |
| --- | --- | --- | --- |
| Preserve approved characters, Irish backgrounds and scene casting | All | Preserved authored assets, `encounters/story-cast.mjs`, scene layouts and [inventory](scene-inventory.json) | Initial grounding checks exposed a landing figure-position defect; local repair awaits exact-candidate recheck and complete contact-sheet inspection |
| Shared typography, spacing, colour, navigation, buttons, cards and dialogs | 1–2 | Implemented shared design system and both entrypoints | Initial captures available; header, navigation and enlarged-text repairs await browser recheck |
| Clear first-time entry, role choice and returning-user progress | 1 | Implemented landing and shared encounter UI with existing progress | Initial captures available; integrated return/resume checks must pass on the final candidate |
| Intentional mobile and desktop decision composition | 1 | Implemented shared encounter UI and responsive scene/context composition | Four-width evidence generated; subsequent mobile composition changes require updated evidence |
| Concise feedback and visible authored reasoning | 1 | Implemented shared and original practice UI using existing authored explanations | Initial feedback captures inspected at 360 and 768 px; final candidate recheck pending |
| Prominent comparison with actual characters, answers, reasoning and sources | 1 | Implemented `learning/play.mjs` and `learning/comparison.css`; mobile role index preserves saved answers and active role | Initial comparison captures available; local 280 px/enlarged-text repair and index require browser recheck; focused comparison tests pass |
| Educational recap, reflection and continuation | 1 | Implemented shared and original recaps, learning goals and pathway continuation | Initial recap captures available; caption/info-control repair requires browser recheck; educational outcomes not measured |
| Five pathways using existing situations | 2 | Implemented `learning/pathways-data.mjs` and `learning/pathways.mjs`: five sequences of four existing situations with objectives and progress | Initial core checks pass; final route, continuation and persistence verification pending |
| Contextual terminology | 2 | Implemented shared `#terms` route and contextual access to existing authored terms | Initial core checks pass; final keyboard, language and route verification pending |
| Layered research and accessible counts/rates interaction | 2 | Implemented `learning/evidence-explorer.mjs`: fictional counts, bounded controls, rates, table, announcements and retained bibliography | Four-width captures generated; final keyboard/language checks pending; no research or educational outcome inferred from the demonstration |
| About page, verified catalogue facts and collaboration routes | 2 | Implemented `learning/about-redesign.mjs` for both roles; derived 34 situations, 99 stages, 19 selectable characters and nine languages; existing contact route retained | Initial captures inspected at 360 and 768 px; external endorsement or partnership is not claimed |
| Facilitator guidance, evaluation protocol, review requests, factual case study | 2–3 | Implemented [facilitator guide](FACILITATOR-GUIDE.md), [evaluation protocol](EVALUATION-PROTOCOL.md), [specialist review materials](SPECIALIST-REVIEW.md) and [design case study](DESIGN-CASE-STUDY.md) | Materials complete; sessions, independent reviews and evaluation results remain pending |
| Existing nine languages and correct Arabic direction | All | Existing languages retained; new copy supplied through `locales/redesign-copy.mjs`; locale and browser coverage implemented | Initial locale checks pass; enlarged Arabic layout repairs await recheck; native-speaker and specialist translation review pending |
| Progress, privacy and shared-search import alignment | All | Existing scoring/storage contracts retained; public, Garda and privacy search entrypoints use aligned imports | Initial core checks pass; final persistence, import and release checks pending |
| Preview origin and dedicated storage namespace | 0–4 | Existing `storage-scope.js` separates supported preview keys while retaining production keys; preview and rollback procedure recorded | Initial core checks pass; final preview-origin and publication checks pending |
| Complete scene/casting inventory and visual inspection | 0–3 | Implemented [scene audit](SCENE-AUDIT.md), 10,996-painting matrix and planned 37 rendered contact sheets | Initial desktop run produced 11 stage sheets before a harness failure; phone run passed with eight sheets; harness repaired locally; full rerun and all-sheet inspection pending |
| Matched desktop/phone before-and-after evidence | 0–3 | Implemented exact-reference evidence workflow; initial 360, 390, 768 and 1440 px artifacts contain 28 paired screen records and 112 PNGs | Initial evidence run passed; 56 route captures at 360/768 px inspected; repaired candidate requires fresh evidence |
| Keyboard, focus, scaling, reduced motion and contrast review | 3 | Implemented semantics, focus handling, responsive rules, browser checks and token-contrast calculation | Initial checks exposed focus, header and comparison issues; local repairs await new checks; independent assistive-technology review pending |
| Performance measurements with stated conditions | 3 | Implemented repeated matched laboratory capture and measurement protocol; first four-width run produced three repetitions per version/screen/width | Initial lab evidence available; final candidate comparison pending; field Core Web Vitals and physical-device performance not established |
| Release candidate, PR, production and rollback verification | 4 | [Release procedure](RELEASE.md), preserved baseline and [PR #54](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54) prepared | Final exact-candidate results, merge, production byte/route checks and release disposition pending in PR ledger |
| Recover from initial module-load failure | 3 | Implemented bounded startup recovery and its browser checks | Initial three recovery cases passed in each browser engine; final candidate recheck pending |

## Initial candidate evidence and repairs

The first v2 candidate was `2144001fce9750611f94b62e8f585cc20a1d6326`. Its [core verification run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204933188) passed: 193 JavaScript files checked, 278 public and 59 Garda test cases passed, none failed. These results apply to that revision, not later uncommitted repairs.

The [matched evidence run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204906043) passed at 360, 390, 768 and 1440 px. Each width captured home, decision, feedback, comparison, recap, About and research for baseline and candidate, as full-page and viewport PNGs. There are 28 paired records and 112 screenshots, with three laboratory repetitions per version/screen/width. The research comparison pairs the new experience with the earlier Garda evidence library; it is not an identical-content benchmark. Conditions were Chromium 153.0.8010.12, DPR 1, local loopback servers, fresh contexts, reduced motion, no-store responses and no CPU/network throttling. These are laboratory observations, not field Core Web Vitals or user testing.

Agent visual inspection covered all 56 route images at 360 and 768 px. It identified the landing Garda ground contact, a phone comparison that hid the second perspective too far down the page, the tablet heading wrap, and an inherited recap name/info-control collision. Current local changes address these findings. This route inspection is separate from the scene contact-sheet review; it does not imply that the 37 expected contact sheets have been inspected.

The initial [browser compatibility run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204933190) also exposed narrow/enlarged comparison-name clipping, Back-to-Race focus placement, desktop navigation/header sizing, enlarged Arabic header height, outdated layout expectations and a contact-sheet setup failure. Repairs and necessary expectation updates are present in the working tree. The contact harness now reloads the real entrypoint when a repeated URL leaves its previously mounted fixture in place; it preserves the artwork and existing assertions. **A new exact-candidate run and review are required before any of these repairs can be recorded as verified.**

## External evaluation

The following remain external work, with preparation supplied in the linked materials:

- Participant usability sessions and educational understanding, transfer and retention evaluation.
- Independent Irish legal and Garda operational/professional review of the retained learning content and its presentation.
- Community and representation review of the situations, characters and framing.
- Native-speaker and specialist translation review of the eight non-English working translations, including Arabic direction and mixed-script content.
- Independent accessibility and assistive-technology/screen-reader review, and physical iOS/Android device evaluation.
- Production field-performance observation, if the project later establishes an appropriate measurement method; no analytics have been added.

No named reviewer, partner, approval, endorsement, certification, award or measured learning effect is invented. Automated checks and screenshot inspection do not establish WCAG conformance, field Core Web Vitals or educational effectiveness. New UI copy remains a working translation until reviewed. Existing legal learning content is retained.

## Candidate asset revision

The initial candidate and its development repairs use `civic-redesign-20261129-1` for changed client files and their transitive import parents. Both applications and the privacy search bootstrap import the same site-search revision. All three HTML entrypoints identify the revision in `meta[name="sbs-release"]`. This marker identifies the asset generation, not a substitute for the exact Git revision. Production remains on the recorded baseline at this development checkpoint; later publication status belongs in the PR #54 ledger.

## Design contrast checks

Calculated sRGB contrast for the shared tokens: ink/white 13.63:1; public/white 7.30:1; Garda/white 6.64:1; muted/canvas 5.93:1; accent/white 4.89:1; focus/white 6.70:1. These token checks supplement, rather than replace, rendered and manual evaluation.
