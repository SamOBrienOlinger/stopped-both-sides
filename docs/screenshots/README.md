# Live-site screenshots

Captured directly from the public website on **19 December 2026 (UTC)**, between 09:50:43 and 09:50:53. The images document the live interface observed at capture time. They are not local previews or an assertion that the deployment matches a particular Git commit.

| Image | Live page and action | Viewport |
| --- | --- | --- |
| [Homepage](home-desktop.png) | [Public home](https://stopped-both-sides.socialfabricsoftware.com/?lang=en#play), top of page | 1440 × 1000 |
| [Choose a starting point](setup-desktop.png) | [Explore, public perspective](https://stopped-both-sides.socialfabricsoftware.com/?lang=en#encounters/public), first-situation setup with role, character and learning-mode actions | 1440 × 1000 |
| [Make a decision](encounter-desktop.png) | Public home → **Start as a member of the public**; first decision in **Stopped on the street**, before answering | 1440 × 1000 |
| [Read the feedback](feedback-desktop.png) | Select response B, **Ask why you are being stopped and whether you are free to leave**; scroll to the learning point and next-step actions | 1440 × 1000 |
| [Compare both answers](comparison-desktop.png) | **Try the Garda perspective** → first Garda response → **Compare this decision**; scroll to the expanded comparison | 1440 × 1000 |
| [Follow a pathway](pathways-desktop.png) | [Garda Guided pathways](https://stopped-both-sides.socialfabricsoftware.com/garda/?lang=en#pathways), top of page | 1440 × 1000 |
| [Adjust reading settings](reading-desktop.png) | Public home → **Language & reading**; default settings, no changes applied | 1440 × 1000 |
| [Phone homepage](home-mobile.png) | [Public home](https://stopped-both-sides.socialfabricsoftware.com/?lang=en#play), fresh phone-width browser context | 390 × 844 |

[The capture manifest](captures.json) records the exact live URL, page title, viewport, state and UTC timestamp for each image, including the exercise's generated encounter links. The fictional cast in the captured encounter is Alex and Garda Sergeant Kai; the counterpart is chosen by the site's normal starting action and may differ on a later capture.

## Capture method

[The script](capture.mjs) uses Playwright and Chromium with device scale factor 1, English (`en-IE`) and reduced motion. Fonts and visible artwork finish loading before each image. The images preserve the rendered viewport, with no browser chrome, visual edits or restyled components. Feedback and comparison views are reached using the website's controls and scrolled into view. No page errors were reported during this capture.

To refresh after installing the project's development dependency:

```sh
npm ci
npx playwright install chromium
node docs/screenshots/capture.mjs
```

To use a compatible system Chromium, set `CHROMIUM_EXECUTABLE_PATH`. A managed workspace can set `PLAYWRIGHT_MODULE_PATH` to an installed Playwright module. The script always uses the canonical live domain. Review the images and generated manifest, then update the capture date and descriptions here and in the root README.

Screenshot dates do not advance the separate source-review dates recorded in the learning content. Third-party media shown within the screenshots retains its existing credits and rights.
