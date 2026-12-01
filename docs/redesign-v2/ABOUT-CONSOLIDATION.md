# About editorial consolidation

The public and Garda About pages share six sections: About the project; Learning through choices; Collaboration & funding; Research and supporting resources; About the creator; Review status and privacy. The catalogue belongs with purpose, and the guide/pathways/terms belong with learning. Established purpose, learning, collaboration and creator routes remain valid; research and privacy routes are also available. Section navigation preserves open disclosures and keyboard focus.

Four development cards replace repeated invitations and the separate eight-item funding list. Funding pathways, potential partner organisations and pilot/governance details are separate native disclosures. The research section retains the teaching examples, all eight outcomes, evaluation design, original bibliography and policing citations, with practical documents available separately. Priority populations, safeguards, privacy details and limitations remain in the page.

## Measured text reduction

Baseline: main `a0d4fff133676bc22233b410baf50dac66b8cbe1` (merged PR #59). English, Chromium, 1366 × 900, fresh local storage, reduced motion, default reading size. Whitespace-separated words inside `.about-redesign`; visually hidden descriptions, decorative numbers/arrows and new-tab hints excluded consistently. Explanatory text counts visible paragraph and list-item text; the broader count includes headings, labels, catalogue and controls. “Visible” covers the whole rendered page with disclosures closed, rather than only the viewport.

| Measure | Public baseline → revised | Reduction | Garda baseline → revised | Reduction |
| --- | ---: | ---: | ---: | ---: |
| Visible explanatory words | 625 → 387 | 38.1% | 661 → 409 | 38.1% |
| All visible words | 807 → 512 | 36.6% | 846 → 537 | 36.5% |
| All words, every disclosure expanded | 3,650 → 3,117 | 14.6% | 3,966 → 3,406 | 14.1% |

Both actual deletion and progressive disclosure contribute to the shorter default page. The expanded measurement demonstrates that repeated text was removed rather than only collapsed. Counts can vary with future content and translation; the target applies to explanatory text, not all languages or controls.

To reproduce, serve the two revisions at separate project-root URLs and run:

```sh
node scripts/measure-about.mjs --baseline http://127.0.0.1:4174/stopped-both-sides/ --candidate http://127.0.0.1:4173/stopped-both-sides/
```

## Review boundaries

Desktop (1366px), tablet (768px) and mobile (390px) renders were inspected for both variants. Browser regressions exercise section/disclosure keyboard behavior, 280–1366px layouts, Arabic/French at 200% text with spacious reading/high contrast, and the preserved supporting links. The repository's full three-engine workflow remains the source of exact-head browser results.

Translations are working interface translations awaiting independent language review. Existing detailed funding/pilot/source material and publication metadata retain explicit English/LTR tagging. Funding programmes and organisations are possibilities to explore, not current calls, confirmed partners or endorsements. Legal/operational review and participant evaluation remain outstanding.
