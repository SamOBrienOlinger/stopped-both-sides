# Startup dependency failure and recovery

## Observed baseline defect

The production browser workflow for commit `5dfeffa5df776659e8eb8c4584d99a93258d5adc` finished with 17 successful jobs and one failed job:

- [Live browser workflow 46181307249](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46181307249).
- [Chromium general shard 2, job 141091253101](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46181307249/job/141091253101): 135 tests passed and one failed.
- [Failure artifact `browser-report-chromium-2`, ID 15277349976](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46181307249/artifacts/15277349976). The relevant files are `test-results/languages-Cancel-before-in-ce7b5-d-language-fallback-dialog--chromium/trace.zip` and `error-context.md`.

The failing test was “Cancel before initial loading retains the requested language (fallback dialog)”. It stopped in `holdInitialArabic()` while waiting for the Arabic content request to be intercepted, before opening or cancelling the reading dialog.

The retained network trace records an HTTP **503** for:

```text
https://samobrienolinger.github.io/stopped-both-sides/encounters/scene-layout.mjs?v=scene-grounding-20261127
```

The request started at **2026-11-28 19:30:57.928 UTC** and returned its error in approximately 18 milliseconds. This is a static dependency of the application module graph. Its failed load prevented application startup and therefore prevented the later Arabic request. The page snapshot still showed “Loading the scenarios…” and the original, unsynchronised shell links. Increasing the language-test timeout would not repair that failed module graph.

The observed failure is not evidence of a Cancel/language-retention regression. All runtime active-language consumers and the test's in-page language-load wait use `about-link-20261128`. The test's separate `translate.mjs` import runs in Node to prepare expected text; it does not populate the browser's module state. Each test uses a fresh browser context. The local test server uses loopback URLs and `Cache-Control: no-store`, whereas the failed run exercised the published Pages endpoint.

This change **does not claim to fix the hosting service or prevent HTTP 503 responses**. It gives the reader a usable recovery path when a required startup module cannot load.

## Implementation and HTML wiring

`accessibility/startup-recovery.js` is a small classic script with no module dependencies. Load it before the application module and mark that module with `data-app-entrypoint`:

```html
<!-- Public entrypoint -->
<script src="./accessibility/startup-recovery.js?v=redesign-v2-20261128"></script>
<script type="module" data-app-entrypoint src="./app.mjs?v=RELEASE_REVISION"></script>

<!-- Garda entrypoint -->
<script src="../accessibility/startup-recovery.js?v=redesign-v2-20261128"></script>
<script type="module" data-app-entrypoint src="./app.mjs?v=RELEASE_REVISION"></script>
```

Retain each entrypoint's actual release revision. No inline `onerror` handler is required: the classic script captures native load errors from the marked application script, including a failed dependency in its module graph.

On such an error, it replaces only the unfinished startup view, identified by `#main #loading`. It does not replace an already-rendered situation or respond to unrelated image failures. If parsing has not reached the body, it waits for `DOMContentLoaded` before finding that view. There is no timeout that guesses whether startup has failed.

The recovery panel has an English language tag, left-to-right direction, a heading, an alert message and a native “Reload page” button. It uses existing page and button styles and remains readable without them. Initial focus moves to the heading only when focus was on the document or inside the replaced loading area; a reader already using another part of the shell keeps their focus.

Reloading is an explicit reader action. It keeps the URL and browser storage, starts a fresh document/module graph, and can show the same error again if delivery is still unavailable. There is no automatic retry, retry loop, progress reset, suppression of the native error, or conversion of a failed browser check into a pass.

### Fallback copy

- Heading: “This page could not finish loading.”
- Alert: “A file needed to open the site could not be loaded. Check your connection, then reload this page.”
- Explanation: “Reloading keeps this link and does not clear progress already saved in this browser.”
- Button: “Reload page”.

The panel is explicitly `lang="en-IE" dir="ltr" data-no-translate`, because the translation module graph may itself be unavailable.

## Verification

`tests/browser/startup-recovery.spec.mjs` injects HTTP 503 into the observed `scene-layout.mjs` dependency for both public and Garda entrypoints. It checks the accessible failure state, mobile reflow with enlarged text, unchanged saved preferences/progress, and absence of an automatic document reload. It then removes the injected failure and activates the retry by keyboard, checking that the same answered situation, Arabic direction, reading size and saved records survive.

A separate boundary case injects an illustration failure and verifies that a working homepage remains usable without showing startup recovery.

The browser tests run in the existing three-browser workflow. All three cases passed in Chromium, Firefox and WebKit on candidate `2144001fce9750611f94b62e8f585cc20a1d6326` in [the first candidate's browser run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204933190). Final-candidate and production results are recorded in [PR #54's delivery ledger](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54); writing these cases alone would not establish that they passed. The original language-retention test remains unchanged and continues to fail if startup or language loading is broken.

## Scope and remaining limitations

The recovery script covers native load errors reported by the marked application module while the startup placeholder is present. It does not claim to handle arbitrary runtime exceptions after startup, indefinitely pending network requests, every auxiliary script, or a failure to download the recovery script itself. It introduces no new source content or legal guidance.
