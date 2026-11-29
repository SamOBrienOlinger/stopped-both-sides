# Responsive acceptance audit — 29 November 2026

## Scope and production reference

The live production tree is anchored at merge commit `ddb0b31d0340841190449f648267b9fcb960cab5`. The established public and Garda GitHub Pages entrypoints remained **unchanged** during this audit.

The already released [18-job cross-browser run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46211947752) passed. That is baseline regression evidence, *not* evidence that every newly introduced acceptance check passes.

Added six acceptance tests in `tests/browser/responsive-acceptance.spec.mjs` and a focused WebKit workflow on draft [PR #55](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/55).

## Viewport and behaviour coverage

The new tests cover 19 CSS viewport dimensions:
`320×568`, `360×780`, `390×844`, `430×932`, `540×720`, `600×900`, `673×841`, `768×1024`, `820×1180`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`, `3440×1440`, `568×320`, `844×390`, `932×430`, `1024×600`.

The tests exercise public/Garda home, feedback decision, expanded comparison, English and Arabic text direction, horizontal overflow, clipped headings/paragraphs, usable answer controls, persisted answer after viewport changes, and enlarged/rotated layouts. The existing suite additionally checks 280px, other intermediate sizes, dialogs, compact navigation and text expansion.

| Check | Evidence and disposition |
| --- | --- |
| Baseline Chromium/Firefox/WebKit behaviour on published site | **Pass:** the prior production browser matrix is green. |
| New phone/tablet/foldable-like/landscape/ultrawide CSS viewport regression | **Tested in Playwright:** the new audit is incorporated into draft PR #55; overall acceptance **not signed off**, due to the WebKit control issue below. |
| English/Arabic RTL page-level horizontal overflow | **No page-wide overflow reported** by newly added cases in the initial run, including the failed extreme WebKit cases. |
| Saving answers across repeated viewport resizing | **Pass in the cases executed:** the failed WebKit test passed all preserved-state and page overflow assertions before its last control-size assertion. |
| Extreme enlarged text after repeated orientation in WebKit | **Fail:** switch-perspective button does not grow vertically to fit three wrapped text lines in public and Garda views. [Issue #56](https://github.com/SamOBrienOlinger/stopped-both-sides/issues/56). |
| 200% reading size and 320px reflow equivalent | **Browser-emulated checks:** included in the new tests. |
| Native 400% browser zoom | **Not verified.** A 320px viewport is a useful reflow approximation, not browser-native zoom. |
| Physical iOS Safari and Android Chrome | **Not verified:** no physical device session was connected. Browser emulation is not an adequate substitute for this claim. |
| Foldable hinge, keyboard insets and hardware rotation | **Not verified on hardware:** simulated only by CSS viewport dimensions. |
| VoiceOver and TalkBack | **Not verified:** no connected screen-reader device or human assistive-technology evaluation. |
| Field LCP/INP/CLS and independently established WCAG 2.2 AA conformance | **Not established** by the audit. |

## Reproducible issue

The original CSS for the role-switch button in `assets/brand/play-flow.css` is unchanged on the branch as of this audit. A WebKit layout problem is reproduced at 390×844 CSS px after repeated resizing and 200% root text/reading settings:

- Button rect: ~**300×89.5px**
- Wrapped label rect: ~**216×151.5px**
- Three visible text lines extend below the painted button.
- The same issue affects both `Switch to the Garda perspective` and `Switch to the public perspective`.
- This is a **software emulation finding**; its frequency on physical Safari is not known.

Sources: [Initial audit run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46264033458), [focused WebKit geometry run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46266396033), [tracking issue](https://github.com/SamOBrienOlinger/stopped-both-sides/issues/56).

Several candidate CSS-only approaches were tested in subsequent draft commits and did not resolve this reproducibly: increasing label spacing, grid layout, bounded width, `block-size:max-content`, inline formatting and native `appearance:none`. These experimental CSS changes were **reverted to the released bytes**, and none was merged into production.

## Release and next gate

The audit PR remains **draft** and must not be merged while its new WebKit acceptance test fails. Production remains at the previously passing release commit. A repair must preserve full text growth for all translations and focus/keyboard behaviour, pass the focused WebKit reproduction, all 18 browser jobs, and a live-site retest.

A genuine universal device sign-off additionally requires physical iOS/Android checks, native zoom/reflow and independent VoiceOver/TalkBack evaluation. These cannot be honestly marked passed from the currently connected environment.
