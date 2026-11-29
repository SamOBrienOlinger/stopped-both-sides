# Responsive acceptance audit — 29 November 2026

## Production reference and scope

Production was anchored at `ddb0b31d0340841190449f648267b9fcb960cab5` when this repair was prepared. The previously released [18-job browser run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46211947752) passed. That baseline does not certify the repair or physical devices.

[PR #55](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/55) now includes a focused repair for [issue #56](https://github.com/SamOBrienOlinger/stopped-both-sides/issues/56), ten acceptance tests, and a dedicated Chromium/Firefox/WebKit acceptance workflow. Release remains a separate gate; the PR does not itself publish the fix.

## Confirmed defect and diagnosis

The initial audit reproduced a switch-perspective button that was shorter than its wrapped label under enlarged text and repeated viewport changes, in both public and Garda journeys. [Original WebKit failure](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46264033458) and [focused geometry](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46266396033) record the initial finding.

The failure was reproduced again with Playwright 1.63.0 / WebKit 26.6 on Windows: at 390×844 CSS px, 200% root text and reading size, and spacious reading, the button was **91px** high while its label was **171px** high. Platform font metrics differ from the earlier Linux measurements (~89.5px / ~151.5px).

Clean-load experiments isolated the containing `.flow-role-controls` grid. Its automatic row retained a one-line button contribution after enlargement and resizing. Changing the button's display or width alone did not reliably fix the original test. Applying styles after layout could temporarily repair it, which is why a clean page load and layout measurements between rotations matter.

The repair changes this single-column container to a **column flex layout**, preserving its existing gap, role-bar width, content-sized switch, logical alignment and native button semantics. The button can then grow naturally with its label. There is no fixed height, JavaScript measurement, text shrinking, truncation or hidden overflow. Both HTML entrypoints request a new stylesheet version.

With that parent-only repair, both original extreme WebKit tests pass unchanged. The button grows to **205px**, contains the **171px** label, and has equal scroll/client heights of **203px**. Document-wide overflow remains zero in those measured cases.

## Coverage and evidence at preparation

The original six acceptance tests remain intact. They cover both roles, English and Arabic, homepage and decision layouts, expanded comparison, saved answers, control geometry and these 19 CSS viewports:

`320×568`, `360×780`, `390×844`, `430×932`, `540×720`, `600×900`, `673×841`, `768×1024`, `820×1180`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`, `3440×1440`, `568×320`, `844×390`, `932×430`, `1024×600`.

Four additional tests check both roles across all nine supported languages, actual label text-range containment after enlargement and rotation, Enter/Space switching and focus, complete saved-state retention, and live reading preferences changing from 100% to 150% spacious and back to 100%.

| Check | Evidence at repair preparation |
| --- | --- |
| JavaScript syntax and repository core tests | Pass locally: 194 JavaScript files, 279 public/shared tests and 59 Garda tests. |
| Ten acceptance tests in Chromium and WebKit | Pass locally: 20 browser cases, including the original failures and new language/settings cases. |
| Local Firefox | Not evaluated: Firefox crashes during Windows sandbox startup with a registry-access error, before site navigation. Linux CI supplies this browser's evidence. |
| Dedicated acceptance in all three engines | Runs automatically on PR updates; inspect the current commit's [Actions checks](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/55/checks). |
| Full existing 18-job browser matrix | Required on the repair commit; previous production results are not a substitute. |
| Corrected visual samples | Captured locally for both roles at 390×844 with enlarged, spacious text; browser emulation only. |

## Release gate and remaining limits

Before release, require the repair commit's dedicated acceptance, core checks and full 18-job browser matrix to pass. After an authorized merge/publication, verify served client bytes and repeat the acceptance tests against the live public and Garda entrypoints. A passing branch test is not a published-site result.

Physical iOS Safari, Android Chrome, hardware rotation, foldable hinges, keyboard insets, native 400% browser zoom, VoiceOver and TalkBack remain **unverified**. A 320px viewport approximates a reflow width; it does not perform browser-native zoom. Field LCP/INP/CLS and independent WCAG 2.2 AA conformance are not established by this audit. No universal screen/device certification is claimed.
