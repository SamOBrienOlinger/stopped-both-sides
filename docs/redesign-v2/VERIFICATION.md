# Civic redesign verification record

Prepared on 29 November 2026 during candidate development. This record separates observations from the implementation workspace, checks still required for the exact candidate, and evaluations that need external participants or reviewers. The first candidate was published and checked; its failures led to the corrections described below. **The final candidate, release identifiers and completed verification results are recorded in the delivery ledger in [pull request #54](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54).** This dated development record does not turn a pending check into a pass. Release and recovery instructions are in [RELEASE.md](RELEASE.md).

## Observed implementation checks

| Check | Observed result | Scope and limit |
| --- | --- | --- |
| JavaScript syntax | `npm run check` reported **193 checked JavaScript files**, passing | Working-tree scan across app, tests and maintenance scripts; repeat on the recorded candidate in CI |
| Full Node suite | **279 public cases passed; 59 Garda cases passed; 0 failed** after the first candidate's corrections | The captured `npm test` output contains 338 executed cases. The Garda run repeats a common integration subset, so these are not 338 distinct test definitions |
| Focused locale audit | **25/25 cases passed**; 123 unique redesign keys with eight non-English values each | Covers fixed new UI and accessible-label inventory, dictionary completeness and rendered lookup; does not certify translation quality |
| Desktop core journey | Home, situation, choice, feedback, comparison and recap inspected | Implementation-session browser observation, not the final candidate's full compatibility matrix |
| Learning pathways | Entry, resume and reload inspected | Recorded desktop flow; remaining responsive/browser coverage follows CI |
| Research figures | Keyboard operation inspected | Functional interaction observation; no claim of assistive-technology or learning-outcome validation |
| About | Updated content and structure inspected | Public-facing material and proposed review routes inspected; publication/download checks still pending |
| Heading colour | CSS colour conflict fixed and visually rechecked | Research heading renders white on the intended navy panel in the desktop browser |
| Preview isolation | Production progress text and reading-control values compared before and after preview activity; both unchanged | Preview answer and French/115% settings changes stayed in the isolated preview. Production records were not cleared |
| Arabic and enlarged reading | Research, About and privacy inspected at Arabic/150%; privacy search opened, returned translated results and restored trigger focus on Escape | Desktop browser observation; independent native-speaker and assistive-technology review remain pending |

## First candidate and corrective work

Candidate [`2144001fce9750611f94b62e8f585cc20a1d6326`](https://github.com/SamOBrienOlinger/stopped-both-sides/commit/2144001fce9750611f94b62e8f585cc20a1d6326) passed [core CI](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204933188): 193 syntax checks and 337 test executions. All four widths in its [matched evidence run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204906043) completed. Its [browser matrix](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204933190) found material edge cases; that candidate was not released.

Corrections address a Garda hero foot beyond the pavement boundary, comparison-name clipping at 280px/200%, fractional-pixel return-focus selection, doubled disclosure borders, desktop navigation target height, and the Arabic enlarged-text header. Screenshot review also led to clearer mobile decision orientation and a two-person comparison index. An inherited narrow-recap caption marker collision was corrected using the caption's own container width. The contact-sheet fixture now reloads between mounted collections. The footer test checks actual layout and readability instead of an obsolete single-stylesheet A/B delta; the separate matched baseline captures provide the before-and-after comparison.

The second candidate, [`a0aa62ecd2ac5979c88f124a1da297e8e2c75b13`](https://github.com/SamOBrienOlinger/stopped-both-sides/commit/a0aa62ecd2ac5979c88f124a1da297e8e2c75b13), passed [core CI](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46206654932) and its [four-width evidence run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46206651800). Its completed browser jobs still found a residual hero curb crossing and a scene heading below the opening viewport at 200% text. The next correction moves the Garda figure and its shadow farther inside the pavement and places the scene heading before the perspective/status block and variation explanation. A prediction from the recorded geometry is not substituted for the next candidate's browser check.

Two assertions also needed to follow the new composition. Transparent image rectangles overlap when a figure moves into its correct ground position; the poster test now measures decoded painted silhouettes, clipping and soles against the unchanged independent ground polygons at every original viewport and enlarged English/Arabic setting. A comparison answer assertion now targets the role's content section explicitly, since the new mobile shortcut also carries a role label. The state-preservation, focus, overflow and content assertions remain in place. These changes require the final exact-candidate run; an earlier failing run is not reclassified as passing.

The completed second-candidate matrix had eight successful and ten failed jobs. One further WebKit issue appeared during live resizing at Arabic/200%: a focused perspective switch remained behind the sticky header during settling scene-caption reflow, although the header variable already matched its measured height. The trace retained a fixed scroll offset while the upstream caption track shrank; no stale header value or late network/font failure was evidenced. Layout now observes the main content as well as the header and checks the actual focused-control overlap after either changes. A measured scroll correction keeps a partly visible interactive control clear, without refocusing it or pulling back route headings, feedback regions, inert content or controls wholly above the viewport. The expanded existing unit case verifies these guards and constant-header content reflow. Final browser acceptance must confirm the repair.

All 112 second-candidate before/after PNGs were inspected by the assistant, covering seven screens at four widths in both full-page and viewport captures. The complete desktop and phone contact sets were also generated for that revision: 29 desktop and eight phone sheets. Their inspection reports and the eventual final-candidate comparison belong in the PR delivery ledger. This is assistant inspection of rendered evidence, not participant research or independent human specialist review.

The initial evidence contains 28 paired records, 112 screenshots and 168 lab loads. All 56 screenshot views at 360px and 768px were inspected (baseline and candidate, viewport and full page); representative phone and desktop views at 390px and 1440px were also inspected. Initial candidate LCP observations ranged from 100–436ms and CLS from 0–0.020002 under unthrottled local-runner conditions. These are development observations, not final-candidate results or field Core Web Vitals. The complete corrected candidate must be captured and checked again; its results belong in the PR delivery ledger.

The full Node counts above were read from the implementation run captured in `/tmp/sbs-tests.txt`. That temporary log is provenance for this working record, not a durable release artifact. Replace or supplement it with the exact candidate's linked CI run when available. The script runs the complete Node suite once and then reruns the common accessibility, encounter-route and language integration suites for the Garda entrypoint; see [scripts/test.mjs](../../scripts/test.mjs).

The locale audit covers new landing, decision, comparison, recap, About, pathway, term and research copy while retaining existing authored legal and source material. The translations remain working translations awaiting independent review; see [LOCALE-REVIEW.md](LOCALE-REVIEW.md).

## Exact-candidate evidence still to record

| Evidence | Expected coverage | Current status |
| --- | --- | --- |
| Core workflow | Syntax and Node checks, with checkout asserted against the candidate SHA | First candidate passed; corrected candidate result in the PR delivery ledger |
| General browser jobs | Chromium, Firefox and WebKit, three shards each: nine jobs | **Pending** |
| Mobile rendering jobs | Layout, refresh and first paint in three engines: three jobs | **Pending** |
| Scene composition jobs | Character and prop grounding in three engines: three jobs | **Pending** |
| Landing image recovery | Chromium and Firefox: two jobs | **Pending** |
| Repeated landing interactions | WebKit: one job | **Pending** |
| Comparison evidence workflow | One candidate-resolution job and four capture jobs at 360, 390, 768 and 1440 CSS pixels | **Pending**: resolved SHA, artifact links and review |
| Final manual recheck | Heading colour, responsive reading order, focus, expanded text, Arabic direction and relevant primary journeys | **Pending** for the recorded candidate |
| Production publication | Exact Pages release, served-byte gate, live smoke and supporting downloads | **Pending** |

The compatibility matrix contains **18 jobs**. The separate comparison workflow contributes four viewport capture jobs plus its candidate-resolution job; it is not an additional compatibility shard. A cancelled superseded run is not a pass or a failure of a newer candidate. Record the completed run for the exact source revision. The workflow definitions are [core checks](../../.github/workflows/checks.yml), [browser compatibility](../../.github/workflows/browsers.yml) and [comparison evidence](../../.github/workflows/redesign-evidence.yml).

The comparison baseline is [`5dfeffa5df776659e8eb8c4584d99a93258d5adc`](https://github.com/SamOBrienOlinger/stopped-both-sides/commit/5dfeffa5df776659e8eb8c4584d99a93258d5adc). Existing desktop reference captures are retained in [evidence/](evidence/); their recorded viewport is 1363 × 936 CSS pixels. They are initial visual references, not a matched four-width performance study.

The new [evidence protocol](EVIDENCE-PROTOCOL.md) specifies seven views per width: home, decision, feedback, comparison, recap, About and research. A complete run produces 28 paired JSON records and 112 screenshots. The scenario pairs use identical encoded states and cast. The research pair compares the previous evidence library with the new research experience and is labelled accordingly. Inspect both full-page and focused images, retain the raw measurements and preserve selected artifacts before their 14-day retention expires. No before/after performance improvement is claimed until those results exist and have been reviewed.

## Startup failure and recovery

The previous production [live browser run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46181307249) completed with 17 of 18 jobs successful. The failed [Chromium job](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46181307249/job/141091253101) retained a trace showing an HTTP 503 for a static scene-layout dependency before application startup. The initial Arabic request never began, so the test's route wait timed out. That evidence does not support treating the problem as a language-selection defect or simply extending the test timeout.

The new startup handler provides an accessible error state and explicit reload action when the marked app module fails while the loading view remains. It keeps existing progress and the requested URL, without an automatic retry loop. The [startup recovery spec](../../tests/browser/startup-recovery.spec.mjs) injects a dependency 503 and exercises a user retry for both perspectives, with saved progress and reading preferences. Its three cases passed in Chromium, Firefox and WebKit on the first candidate; the exact final-candidate results belong in the PR delivery ledger. This handles a failure visibly; it does not claim to repair the hosting service or prevent future 503 responses. The trace and implementation boundaries are documented in [STARTUP-RECOVERY.md](STARTUP-RECOVERY.md).

## Accessibility and performance benchmarks

**WCAG 2.2 Level AA is the design and review target, not a conformance claim.** Verification should cover complete journeys, including keyboard access, focus order and visibility, names and status announcements, contrast, reflow, text enlargement, spacing, motion preferences and language direction. Automated and manual checks are useful evidence, but the current record does not establish that every applicable Level A and AA criterion is satisfied across complete pages and processes. The authoritative scope and requirements are the [W3C WCAG 2.2 recommendation](https://www.w3.org/TR/WCAG22/) and its [conformance requirements](https://www.w3.org/TR/WCAG22/#conformance-reqs).

| Metric | Reference target | Evidence available for this candidate |
| --- | --- | --- |
| Largest Contentful Paint | At most **2.5 seconds** | Lab observations pending; no production field assessment |
| Interaction to Next Paint | At most **200 milliseconds** | No field INP assessment; a scripted Event Timing sample is not INP |
| Cumulative Layout Shift | At most **0.1** | Lab observations pending; no production field assessment |

These [Core Web Vitals targets](https://web.dev/articles/vitals) apply to the **75th percentile** of field page loads, with mobile and desktop considered separately. A small local lab sample cannot establish those field results.

The comparison harness uses separate local servers and fresh browser contexts, the same Chromium settings, fixed routes and three repetitions per revision by default. It records viewport, browser, commits and trees, cache conditions and observation windows. Network and CPU are not throttled; shared runner load and operating-system caches remain uncontrolled. Its JSON preserves each result with median, minimum and maximum. Compare like-for-like views under those recorded conditions and report exceptions or missing observations, rather than presenting the fastest load as representative.

Lab LCP and CLS are finite-window observations. Scripted interaction timings describe only the recorded action and may be absent below the API's reporting threshold. They are not field INP, and missing samples are not zero. No production analytics or field dataset has been added for this redesign. A future field assessment needs an appropriate evidence source and its own documented collection method.

## Review and evaluation beyond this implementation

Independent accessibility and assistive-technology review, physical-device evaluation, native-speaker review and specialist review of legal content and representation remain **pending**. Browser-engine automation does not substitute for observing a person using a screen reader or a physical phone. The [specialist review brief](SPECIALIST-REVIEW.md) identifies bounded review tasks without claiming that reviewers have already completed them.

No participant study, learning improvement, transfer result or retention result is reported. The [facilitator guide](FACILITATOR-GUIDE.md) and [evaluation protocol](EVALUATION-PROTOCOL.md) support a proposed pilot that separates usability, understanding, transfer and later retention. The [design case study](DESIGN-CASE-STUDY.md) distinguishes implemented changes from evidence still needed. Update this record when actual findings are available, with the method, source revision, sample and limitations attached to each claim.
