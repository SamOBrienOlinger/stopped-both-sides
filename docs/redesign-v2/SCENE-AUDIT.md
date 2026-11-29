# Scene and casting audit for redesign v2

Prepared during candidate development. The corrected contact-sheet harness produced the complete desktop and phone sets for the second candidate. All 37 original sheets were inspected by the assistant; that inspection is separate from the final corrected-candidate browser gates and independent specialist review. This document is in English.

Initial candidate: `2144001fce9750611f94b62e8f585cc20a1d6326`. Complete contact-set candidate: `a0aa62ecd2ac5979c88f124a1da297e8e2c75b13`. Final candidate/release status, exact-revision results and the completed requirement/review ledger are recorded in [PR #54](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54). A later source revision requires its own capture/geometry results; identical-image checks can establish whether an earlier visual inspection applies to unchanged final pixels.

The purpose of this audit is to make every authored stage inspectable, including later changes of person, location, supporting cast and props. Numerical grounding assertions, assistant inspection of rendered screenshots and independent human review answer different questions. Their results are recorded separately below.

## Sources and scope

The source inventory is the current [shared catalogue](../../encounters/catalog.mjs), [story casting](../../encounters/story-cast.mjs), [situation participants](../../encounters/situation-cast.mjs) and [scene renderer](../../encounters/scenes.mjs). The [v2 scene inventory](scene-inventory.json) records the project inventory. The baseline and publication arrangement are in the [implementation plan](PLAN.md).

The new [contact-sheet test](../../tests/browser/scene-contact-sheets.spec.mjs) reuses `buildSceneGroundingMatrix()`, `representativeScenes()` and `measureSceneGrounding()` from the existing [grounding helper](../../tests/browser/scene-grounding.mjs). It does not change the [exhaustive grounding tests](../../tests/browser/scene-grounding.spec.mjs), their independently reviewed [ground-surface fixtures](../../tests/browser/fixtures/scene-ground-surfaces.mjs), production artwork or positioning.

There are **34 situations, 99 reachable authored stages, 10 selectable public characters and 9 selectable Garda characters**. The 90 public/Garda pairs are *requested* pairs before the existing situation-specific rules and fixed story casting are applied. They are not 90 permitted, visually distinct combinations in every individual scene. Dedicated story identities and supporting figures are additional to the selectable roster. The matrix preserves reservations of supporting portraits when deduplicating; a selected avatar that is not painted can still affect another person's appearance.

## Coverage layers

| Layer | Defined coverage | What it can establish | Candidate result |
| --- | --- | --- | --- |
| Existing exhaustive grounding suite | All 99 reachable stages × 90 requested pairs × 2 authored modes, on full and compact surfaces; 34 opening previews × 90 pairs × 2 modes | Decoded artwork, opaque silhouette/crop fit, ground contact, props and composition assertions for all deduplicated paintings | Initial grounding jobs exposed a landing Garda ground-contact defect; local repair requires exact-candidate rerun; no blanket pass claimed |
| Existing responsive grounding suite | Every structural and source/crop extreme representative across six device sizes, both entrypoints, and the existing enlarged Arabic recap contexts | Whether the same normalized composition survives those CSS, viewport and text contexts | Initial artifacts available within the compatibility run; complete repaired-candidate result pending |
| New desktop contact sheets | A labelled card for all 99 authored stage identities; additional saved-portrait paintings; every representative selected by the existing helper | Inspectable rendered evidence of each stage identity and the selected painting/layout extremes; cast, decoding, width and grounding assertions on those cards | Second candidate completed all 29 PNGs, 335 cards, 297 distinct paintings and final manifest/index; zero card errors |
| New phone contact sheets | A named sample of 23 complex cases at 390 px in both entrypoints | Inspectable examples of demanding group, split, private, comparison, supporting-character and prop scenes on a phone-width layout | Second candidate completed 46 cards, eight PNGs and manifest/index; zero card errors |
| Assistant visual inspection | The exact sheets/card IDs entered in the review register below | Judgement about coherent staging, intended identities, continuity, readable labels, layering and visual plausibility in the inspected sample | All 37 second-candidate original sheets inspected; no additional blocking scene defect observed; independent human specialist evaluation remains separate |

The existing exhaustive suite renders the full, compact and preview surfaces at 390 px and 1366 px in Chromium, Firefox and WebKit. Its responsive representatives use 390, 320, 568, 768, 1366 and 1920 px viewports and both entrypoints. Those are the suite's defined checks, not a statement that this candidate has passed them. The workflow result and revision must be recorded before making that claim.

## Initial execution and harness correction

The initial [browser compatibility run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204933190) generated contact evidence in `browser-report-chromium-3`, artifact ID `15287183426`. The desktop test attached 11 stage sheets, covering its 99 authored cards and 30 differing saved-portrait variants, before failing as it entered the additional representative collection. Because the test did not complete, its final desktop JSON manifest and HTML index were not written. The phone test passed and generated four public and four Garda PNGs, plus its complete manifest and index. These results are evidence for the initial revision only.

The desktop failure was in setup between collections: the fixture replaces `#main`, and navigation to the same entrypoint URL can leave that fixture mounted. The next landing-readiness check then times out. The current `ready()` helper reloads the real entrypoint when `.scene-contact-sheet` remains after navigation, before checking readiness and importing the production renderer. This is a harness lifecycle correction; it changes neither artwork nor casting and removes no measurement or coverage assertion. Its success must be established by a new exact-candidate run.

That correction passed in the second candidate's [Chromium shard 3](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46206654941/job/141172081958). Artifact `15288147049`, `browser-report-chromium-3`, contains all 37 original PNGs and both complete manifests/indexes. The downloaded archive matched SHA-256 `fc5179dd877acf3fe59c75adc273bb86179f3340527848bfdb6a3ccc1a781a66`. Desktop assertions covered 335 cards, 1,484 decoded images and 370 measured locations; phone assertions covered 46 cards and 196 decoded images. Both manifests report zero errors. Other tests in that same job failed, so a successful contact-sheet generation is not a successful compatibility-job result.

Separately, the initial [four-width route evidence run](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204906043) passed at 360, 390, 768 and 1440 px, producing 28 baseline/candidate screen records and 112 full-page/viewport PNGs. Agent visual inspection covered the 56 route images at 360 and 768 px. Those images concern home, decision, feedback, comparison, recap, About and research; they are **not** the contact sheets and do not count toward the all-stage visual-review register below. Repairs identified through that route inspection also require fresh candidate evidence.

## Calculated inventory and artifact budget

The following counts were calculated from the current modules without launching a browser. The generated manifest remains authoritative if the catalogue or artwork changes later.

| Item | Count |
| --- | ---: |
| Reachable stage identities | 99 |
| Requested selectable cast pairs | 90 |
| Authored casting modes | 2 |
| Logical stage/cast/mode inputs | 17,820 |
| Logical preview/cast/mode inputs | 6,120 |
| Logical render requests, including full and compact stages | 41,760 |
| Distinct matrix paintings across all three surfaces | 10,996 |
| Distinct full-stage paintings | 4,427 |
| Distinct compact paintings | 4,427 |
| Distinct preview paintings | 2,142 |
| Structural signatures defined by the existing helper | 187 |
| Actor source/crop combinations with minimum and maximum frame-width representatives | 65 |
| Cases chosen by `representativeScenes()` | 276 |

The contact sheets intentionally do not generate 10,996 PNGs. The desktop plan contains **335 labelled cards showing 297 distinct paintings**, in **29 images**: 11 sheets for the stage collection and 18 for additional representatives, with at most 12 cards on a sheet. The phone plan contains **23 selected cases per entrypoint**, in **4 images per entrypoint**, with at most 6 cards on a sheet. The expected total is **37 PNG contact sheets** and an HTML index plus JSON manifest for each of the two tests.

### Desktop selection

1. Use the first requested selectable pair (`public-1` / `garda-1`) consistently, then apply the production normalization and story-casting rules for each situation.
2. Render **every one of the 99 reachable stage identities with `authored: true`**, using its actual node ID rather than substituting an opening or a deduplicated case's earlier node. A stage with the same painting as another still receives its own labelled card. This makes narrative continuity review possible.
3. Add **30 `authored: false` cards** where the same requested pair produces a different painting. Where the painting is identical, the stage manifest explicitly maps both modes to the same card; it does not silently omit the second mode.
4. Add **206 further representative cases** whose signatures are not already painted in the stage collection. The union includes all 276 cases returned by `representativeScenes()`, all 187 structural signatures, and every minimum/maximum frame-width case for the 65 source/crop combinations.

Here, “minimum/maximum” means the actor-frame width percentage used by the existing representative algorithm for a particular source image and inline crop. It does not mean every possible physical pixel size in every browser. The separate responsive suite measures the device-size variation.

Desktop screenshots use a **1440 px viewport and a three-column CSS grid**. Each card contains the real production scene component and its captions inside the same stage, compact or preview wrapper used by the grounding suite. The audit styles arrange cards and review metadata; they do not rewrite character anchors, source crops or scene proportions. These are component contact sheets, not screenshots of every complete application route.

### Phone selection

The 390 px sheets use one column. The deterministic selection covers all nine mode/surface combinations represented by the helper and adds explicit examples of:

- Five people sharing a location, a later group-roster change, a different person in a later variation, and the young-person comparison artwork.
- Wheelchair, cane and dedicated Nia artwork, plus child and racialised-encounter supporting participants.
- Each of the six story-prop kinds in the matrix: travel bag, phone, red bicycle, toolbox, paper and ticket.
- The maximum actor-frame width, including a private advice scene.

Some cases satisfy more than one rule, producing 23 unique selections. The reason for each selection appears on the card and in the manifest. The same selections render under the public and Garda entrypoint styles. This is a deliberately bounded phone sample; it does not represent screenshots of all 99 stages or all 90 requested cast pairs on phones.

## What each captured card verifies

The test loads the actual application and imports the scene renderer that the page loaded. It mounts the selected components in the page, eagerly decodes every image, waits for fonts and two animation frames, and then captures the sheet directly through Chromium. There is no post-processing that pastes separate pictures into a composite.

Each card identifies the situation and node, surface, authored mode, saved cast, painted actor IDs, matrix case index and painting signature. The test checks the node identity, full painted actor list, structural/source/crop description, and the semantic story or group roster. Where the component has participant labels, their character IDs must agree with the cast. It also checks decoded images and horizontal overflow of the card, captions and scene containers, and calls the existing independent grounding measurement on every rendered location.

This catches incorrect state mounting or labels as well as image/layout problems. The expected cast still originates in authored project data. An incorrect underlying editorial decision about who should be present could be internally consistent and pass code checks; that is one reason human review remains necessary.

## Running and locating the evidence

The new filename matches the existing general browser suite. The test skips Firefox and WebKit so the portable review images are generated once. Existing cross-browser grounding gates continue to run in their separate job. Each contact-sheet test has a ten-minute timeout.

The existing [Browser compatibility workflow](../../.github/workflows/browsers.yml) uploads `playwright-report/` and `test-results/` in `browser-report-chromium-1`, `browser-report-chromium-2` or `browser-report-chromium-3`, depending on the test's shard assignment. Download the artifacts for the **exact candidate revision**. Artifact retention is seven days in the workflow, so retain the reviewed evidence with the release record as needed.

For a focused run in an authorised browser-testing environment:

```sh
BROWSER_SUITE=general npm run test:browser -- --project=chromium scene-contact-sheets.spec.mjs
```

Inside each test's results directory:

- `scene-contact-index.html` provides a portable gallery of the sibling PNG files. The desktop index includes a table linking all 99 stage identities to their authored and, where different, saved-portrait image.
- `scene-contact-manifest.json` records the actual checkout revision, generation time, viewport, selection policy, full card inventory, source/crop extremes, measured locations, assertions and errors. `manualReview` remains `pending` because automated generation does not constitute human inspection.
- `scene-contact-stages-public-*.png` contains the 99-stage collection and differing authored-mode variants.
- `scene-contact-representatives-public-*.png` contains the remaining structural and artwork representatives.
- `scene-contact-phone-complex-public-*.png` and `scene-contact-phone-complex-garda-*.png` contain the phone sample for each entrypoint.

Keep each index with its sibling files after extraction. The HTML gallery does not require the production site or a local test server to display the captured PNGs. The test reads the actual Git checkout revision rather than assuming `GITHUB_SHA`, which can identify a different merge commit during pull-request workflows.

## Visual inspection procedure and register

Open each selected image at its full native size. For the stage collection, use the stage table to follow all nodes belonging to a situation, including the later variation, private/separate location, comparison and follow-up nodes. Check that an intended continuing person retains their identity, an authored newcomer is visibly distinct, and supporting portraits are not inadvertently reused when a participant leaves and another arrives.

Inspect complete feet, wheels and canes; the apparent floor contact; figure size and depth; uniforms; held or grounded objects; intended foreground/background layers; separation of confidential or reflective scenes; and labels that correctly distinguish playable roles, affected people and witnesses. In the representative collection, pay particular attention to small and large frames, narrow source crops and groups with several figures. On phones, check stacked or split panels and caption readability at the rendered size.

Record what was actually reviewed, including any excluded sheets. A statement such as “all scene contact sheets reviewed” is appropriate only after all 37 expected images for that revision have been inspected. A smaller inspection must name its subset. Never translate a numerical pass into a claim that every cast combination was visually inspected.

| Review field | Current record |
| --- | --- |
| Initial candidate revision | `2144001fce9750611f94b62e8f585cc20a1d6326` |
| Initial CI run and artifact | [Browser compatibility run 46204933190](https://github.com/SamOBrienOlinger/stopped-both-sides/actions/runs/46204933190); `browser-report-chromium-3`, artifact `15287183426` |
| Initial artifacts generated | 11 desktop stage PNGs without final desktop manifest/index; eight phone PNGs with complete phone manifest/index |
| Complete-set revision and artifact | `a0aa62ecd2ac5979c88f124a1da297e8e2c75b13`; run `46206654941`, artifact `15288147049` |
| Desktop authored-stage sheets inspected | All 11 originals, `scene-contact-stages-public-001.png` through `011.png`: 129 cards, all 99 authored identities plus 30 different saved-portrait paintings |
| Desktop additional representative sheets inspected | All 18 originals, `scene-contact-representatives-public-001.png` through `018.png`: 206 cards across stage, compact and preview surfaces |
| Public phone sheets inspected | All four originals, `scene-contact-phone-complex-public-001.png` through `004.png`: 23 complex cases |
| Garda phone sheets inspected | All four originals, `scene-contact-phone-complex-garda-001.png` through `004.png`: the same 23 cases in the Garda entrypoint |
| Review method | Assistant visual inspection of every original sheet and card, with exact case/file inventories and provenance in the separate inspection reports; not human participant or specialist approval |
| Observed issues, affected card IDs and disposition | No additional blocking scene/casting/cropping issue in this contact set. Phone case `450` wraps Garda Sergeant Ciara's caption onto three lines but remains readable and contained. The separately recorded landing-hero curb defect still requires its corrected-candidate check |
| Repeat evidence after any repair | Pending at this development checkpoint; final exact-candidate results and inspection record in [PR #54](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54) |

Use this issue record for any defect:

| Revision / image / card ID | Observed visual problem | Expected authored behaviour and source | Repair or accepted limitation | Recheck evidence |
| --- | --- | --- | --- | --- |
| `a0aa62e` / public and Garda phone sheet 004 / `matrix-450` | Narrow character caption wraps onto three lines | Retain the existing Garda name and complete label | Accepted readable wrapping; no clipping or icon collision observed | Final capture identity or visual recheck to be recorded in the PR delivery ledger |

## Checks completed while preparing this test

Node-only selection checks confirmed 99 authored stage identities, 30 differing saved-portrait variants, all 276 representatives, all 187 structures, all 65 source/crop minimum/maximum pairs, and agreement between the selected painted actor IDs and semantic rosters. The spec passes JavaScript syntax checking. These checks did not launch Chromium or create rendered screenshots.

The corrected harness generated the complete second-candidate artifacts described above. Final repaired-candidate browser results and the recorded visual inspection still belong in the PR delivery ledger. Generated manifests retain `manualReview: pending`; a separate assistant inspection report does not rewrite their original data or claim human specialist approval. Contact sheets do not establish legal accuracy, educational effectiveness, full-site accessibility conformance or physical-device performance. Independent Irish legal/Garda operational, community/representation, native-speaker/translation and accessibility/assistive-technology reviews, participant learning/usability evaluation and physical-device checks remain separate external work, documented in the [plan](PLAN.md) and [specialist review materials](SPECIALIST-REVIEW.md).
