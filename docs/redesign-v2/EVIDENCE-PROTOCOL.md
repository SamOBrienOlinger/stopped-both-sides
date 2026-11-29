# Redesign comparison evidence protocol

This protocol produces reviewable screenshots and measured browser observations for the recorded production baseline and one redesign commit. It does not claim that a redesign improves learning outcomes or passes a production performance assessment. Those conclusions require the relevant review or research.

## Revisions and provenance

The baseline is the complete repository at **`5dfeffa5df776659e8eb8c4584d99a93258d5adc`**. The candidate is the current checkout selected by the **Redesign comparison evidence** workflow.

On a branch push, the candidate must equal the pushed commit. On a manual run, the workflow resolves `candidate_ref` once, records its full commit SHA and checks out that exact SHA for all four viewport jobs. A moving branch cannot silently select a different candidate for each width.

Both revisions run from local checkouts using their own `tests/browser/server.mjs`. The candidate uses port 4173; the baseline uses port 4174. Both serve `/stopped-both-sides/`. The harness does not depend on GitHub Pages, a CDN or a public preview being available.

Before capture, the harness checks the baseline SHA, the expected candidate SHA when supplied, and clean Git status in CI. It also verifies that the bytes served for both public and Garda entry documents match the corresponding checkout. Each paired JSON record contains the commit and tree hashes, working-tree status, SHA-256 fingerprints of key source files, browser version, runner context and capture timestamp. A local run with uncommitted files is explicitly marked dirty; it must not be described as evidence for the commit alone.

## Matched views

All routes explicitly request English with `?lang=en`. The generated scenario states are decoded using the baseline's engine and must reproduce exactly the same state before either page is captured. This guards against accidentally comparing different choices, stages or people.

| View | Baseline route and state | Redesign route and state | Focused capture |
| --- | --- | --- | --- |
| Home | Public entry, `#play`, no progress | Same | Landing introduction and scene |
| Decision | Public entry, encoded opening of `public-street`, active public perspective, no answers | Identical encoded state | Beginning of the decision composition |
| Feedback | Same opening, public answer index 0, Garda unanswered | Identical encoded state | Feedback explanation |
| Comparison | Same opening, answer index 0 for each role, active public perspective; comparison disclosure opened | Identical encoded state and disclosure state | Both-perspective comparison |
| Recap | Completed `public-street` route; answer index 0 for both roles at each stage; continue each stage as public | Identical encoded state | Recap heading and learning points |
| About | Public entry, `#about`, no progress | Same destination and empty progress | About introduction |
| Research | Garda entry, `#evidence` | Public entry, `#research` | Each page's introduction |

**The research pair is deliberately not an identical-state comparison.** The redesign adds an interactive research experience; the baseline has an evidence library. The JSON and this table identify that difference. Use the images to assess the new experience in relation to the previous source destination, without claiming that identical content became faster or shorter.

Encoded encounter states use **`public-1` and `garda-9`** throughout. The only seeded browser record is the matching character preference. No progress, scores or reading preferences are imported. The homepage retains its approved Alex/Garda Aisling GPO illustration; that existing editorial scene is not replaced with the scenario's selected cast.

### Viewport conditions

| CSS width | CSS height | Purpose |
| --- | --- | --- |
| 360 | 800 | Narrow phone-sized layout |
| 390 | 844 | Wider phone-sized layout |
| 768 | 1024 | Tablet-sized layout |
| 1440 | 900 | Desktop layout |

Every capture uses Chromium, device pixel ratio 1, light colour scheme, reduced motion, `en-IE` browser locale and `Europe/Dublin` time zone. These are resized desktop browser viewports, with touch and mobile device emulation disabled. They are useful layout comparisons, not observations from four physical devices. The existing compatibility workflows continue to cover Chromium, Firefox and WebKit separately.

## Capture readiness and image handling

Each revision and screen gets a fresh browser context. The harness waits for the initial `#loading` element to be removed, the intended page marker to be visible, the requested language to be applied, fonts to finish loading and every image intersecting the current viewport to finish successfully. For scenario pages, it also checks the decoded route against the intended state.

For screenshots only, the harness scrolls down the actual page in overlapping viewport steps. At each step it waits for the images now in view. It then returns to the top and captures the full page. A second image captures the relevant component at the specified viewport size. It does not replace content, force every image to eager-load, remove page sections or create a synthetic comparison layout. Closed disclosures stay closed except for the comparison view, whose two-person panel is intentionally opened in both revisions.

The full-page context records headings, rendered image URLs and intrinsic dimensions, document dimensions, scroll position and storage key names. The focused screenshot gets its own scroll and viewport context. A horizontal overflow assertion prevents an accidentally clipped document from being reported as a successful capture. Separate browser contexts ensure that capture preparation does not contaminate the lab loads described below.

## Lab measurements

Each screen and viewport receives **three fresh loads per revision by default**. A manual workflow can request one or five. The pair order alternates across repetitions, so the baseline is not always measured first. Results retain every repetition; the summary reports the observed sample count, values, median, minimum and maximum. These small repeated samples do not establish a statistically significant improvement.

The lab uses the same local HTTP servers, with `Cache-Control: no-store`, and creates a new browser context for every repetition. There is no network or CPU throttling. Operating-system caches and shared runner load are not controlled. The JSON records the browser's available environment information, including user agent, hardware concurrency, device memory when exposed, viewport, pixel ratio and scroll position. These conditions must accompany any quoted measurements.

Observers are installed at document start. The page loads directly at its fixed route; there is no multi-screen tour or screenshot scrolling in a measurement context. After page readiness, the harness waits 500 ms and records the navigation observation window. It then exercises one existing internal control, waits 350 ms after the action and records interaction entries separately. Actual observation times appear in the JSON; waiting for readiness means the total window is not a fixed duration from navigation start.

### Largest Contentful Paint

The reported navigation LCP is the latest observed `largest-contentful-paint` candidate's `startTime` at the end of that navigation window. The candidate's element, resource URL, size and available render/load times are retained. A supported API with no candidate produces `null`, not an invented value.

This is a **lab LCP observation for a fresh local route load**, including the app's normal initial focus and scroll behaviour. It is not a production field percentile or a claim about all devices, connections or later content. The finite observation window is recorded explicitly.

### Cumulative Layout Shift

The navigation CLS calculation uses the largest session-window sum of observed layout shifts that do not have `hadRecentInput`. A session continues while successive shifts are less than one second apart and less than five seconds from the session's first shift. The JSON retains the raw shift values and timings, source element labels and the resulting maximum.

When the API is supported and there are no qualifying shifts, zero is a measured result for this window. An unsupported observer produces `null`. The report also records layout shifts after the scripted interaction, separately from the navigation snapshot. This finite window does not cover every possible later action or page lifetime.

### Scripted interaction Event Timing

The harness requests Event Timing entries with a 16 ms duration threshold when the browser supports that API. It records event names, duration, processing timestamps, input delay, processing duration, target and interaction ID when available. Entries with a positive interaction ID are grouped and their maximum reported duration retained.

The scripted probes are deliberately simple and internal:

| Screen | Probe |
| --- | --- |
| Home | Open the public-perspective situation picker |
| Decision | Select answer index 0 |
| Feedback | Choose “Try another answer” |
| Comparison | Open the comparison disclosure |
| Recap | Open the first answer-and-sources recap disclosure |
| About | Open the information and privacy disclosure |
| Baseline research | Open the first evidence-library topic |
| Redesign research | Move the first searches slider one step with the keyboard |

The browser may scroll an offscreen control into view as part of performing the probe. That happens after the navigation snapshot. The script records the control and input used. If no matching visible control exists, it records that no probe was performed instead of inventing a response time.

**These observations are not field INP.** A single scripted action cannot represent a user's page visit or a population of visits. Duration reporting may be quantized, and an interaction below the reporting threshold may produce no entry. The harness therefore reports an empty sample list and `null` maximum when no qualifying entry appears. It does not convert missing entries to zero, infer a good/bad score or compare the research probes as if they were the same action.

## Failures and interpretation

Uncaught JavaScript errors, failed same-origin document/script/stylesheet/image/font requests, and HTTP errors for those resources fail the affected observation. Cancelled requests are excluded because ordinary app navigation can abort obsolete requests. Unvisited external source links and unrelated request types are not treated as page failures.

The paired record retains the failure and available diagnostics. Where possible, the harness also saves a failure viewport screenshot and continues recording the other revision before failing the test. Setup failures, such as a wrong baseline checkout, remain visible in the browser test report. Do not treat a partial run as a complete comparison.

The harness does not calculate a visual improvement score, silently accept broken assets, set performance budgets from invented results or certify accessibility. Review the full and focused images side by side for reading order, active perspective, response spacing, artwork framing, character continuity, feedback and comparison. Use the existing functional and accessibility checks alongside this evidence. Any claimed learning benefit still needs the participant evaluation described in [EVALUATION-PROTOCOL.md](EVALUATION-PROTOCOL.md).

## Running the workflow

The workflow file is `.github/workflows/redesign-evidence.yml`. It runs on pushes to `redesign` that change the harness or the named interface paths. This also permits its first branch run before GitHub makes a newly added manual workflow available from the default branch. It supports manual dispatch once available there.

| Manual input | Default | Meaning |
| --- | --- | --- |
| `candidate_ref` | `redesign` | Branch, tag or commit, resolved once to an exact SHA |
| `lab_runs` | `3` | Choose `1`, `3` or `5` fresh lab loads for each revision, screen and width |

Four independent jobs each capture all seven views at one width. They upload artifacts named **`redesign-evidence-<width>px-<candidate-SHA>`**, retained for 14 days. Each artifact contains `test-results/redesign-evidence/` and the corresponding HTML report in `playwright-report/redesign-evidence/`.

A complete four-width run produces **28 paired evidence JSON files and 112 screenshot PNGs**, plus the standard JSON/HTML test reports. For each view and width, the four screenshots are the baseline full page, baseline focused viewport, redesign full page and redesign focused viewport. Failure screenshots are additional. With the default repetitions, the measurements come from 168 separate lab contexts; the 56 screenshot contexts are separate again.

Open the HTML report to inspect the attached image pair and context file together. The paired JSON is the source for all quoted timings and provenance. Preserve any evidence selected for a lasting design case study before the CI artifact expires; the workflow does not commit generated images to the repository automatically.

### Local reproduction

The dedicated config is `tests/browser/redesign-evidence.config.mjs`. The ordinary compatibility config excludes this spec. The evidence config opts in explicitly, starts both servers and refuses to reuse a running server of unknown provenance. Ports 4173 and 4174 must be available.

With dependencies installed in the candidate and a sibling baseline checkout at the recorded SHA, run from the candidate directory:

```sh
npm ci
npx playwright install chromium
EVIDENCE_BASELINE_ROOT=/absolute/path/to/baseline \
EVIDENCE_LAB_RUNS=3 \
npx playwright test --config=tests/browser/redesign-evidence.config.mjs
```

`EVIDENCE_WIDTH=390` limits a local run to that width; omitting it includes all four. `EVIDENCE_CANDIDATE_SHA=<full-SHA>` additionally requires the checked-out candidate commit to match. CI supplies that value automatically and also requires clean sources. These instructions describe how to run the harness; they are not a statement that any particular candidate has already passed.

## Measurement references

The implementation and terminology follow these primary API and metric references:

- [Largest Contentful Paint](https://web.dev/articles/lcp): candidate timing and the meaning of the metric.
- [Cumulative Layout Shift](https://web.dev/articles/cls): unexpected shifts and session-window calculation.
- [Event Timing API](https://www.w3.org/TR/event-timing/): event durations and interaction identifiers.
- [PerformanceObserver.observe](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceObserver/observe): observer support and the configurable event-duration threshold.
- [Playwright page screenshots](https://playwright.dev/docs/api/class-page#page-screenshot): full-page capture and screenshot options.
