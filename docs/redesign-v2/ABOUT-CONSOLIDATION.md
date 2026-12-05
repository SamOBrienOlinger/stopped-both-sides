# About editorial consolidation

The public and Garda About pages share five sections: About the project; Learning through choices; Collaboration & funding; Research and supporting resources; Review status and privacy. The catalogue belongs with purpose, and the guide/pathways/terms belong with learning. Established purpose, learning and collaboration routes remain valid; research and privacy routes are also available. Existing `#about/creator` links open the About page heading after removal of the creator section. Section navigation preserves open disclosures and keyboard focus.

Four development cards replace repeated invitations and the separate eight-item funding list. Funding pathways, potential partner organisations and pilot/governance details are separate native disclosures. The research section retains the teaching examples, all eight outcomes, evaluation design, original bibliography and policing citations, with practical documents available separately. Priority populations, safeguards, privacy details and limitations remain in the page.

## PR #60 measured text reduction

Historical comparison for merged PR #60 (`c00067199640b38dcce6cc905048112ebd7e4090`), before the mobile refinement below. Baseline: main `a0d4fff133676bc22233b410baf50dac66b8cbe1` (merged PR #59). English, Chromium, 1366 × 900, fresh local storage, reduced motion, default reading size. Whitespace-separated words inside `.about-redesign`; visually hidden descriptions, decorative numbers/arrows and new-tab hints excluded consistently. Explanatory text counts visible paragraph and list-item text; the broader count includes headings, labels, catalogue and controls. “Visible” covers the whole rendered page with disclosures closed, rather than only the viewport.

| Measure | Public baseline → PR #60 | Reduction | Garda baseline → PR #60 | Reduction |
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

## Mobile refinement after PR #60

The current page has five sections and their existing `#about/purpose`, `/learning`, `/collaboration`, `/research` and `/privacy` routes. A visible “On this page” label introduces shorter section links before the catalogue. The full section headings remain available for reading and navigation.

The collaboration opening is one invitation paragraph, followed immediately by the existing contact action. Four cards retain the distinct community, specialist, research/evaluation and funding/development opportunities, including organisation-led or joint funding applications. The pilot disclosure removes its repeated setup while retaining the unique commissioning, participation, review-record, ethics and governance details. The separate funding and partner disclosures retain their limitations.

Narrow-screen learning cards, connectors and the guide use less space without removing outcomes or reducing text size. Section links use a font-relative minimum width: two columns at default mobile text size and a full row per link at enlarged reading settings, avoiding fragmented translated words. Opened disclosure content has more space below its summary, with the keyboard focus indicator preserved. The research introduction explicitly identifies this prototype as not yet evaluated with participants, and “Open the research library” distinguishes the library link from the methodology disclosure.

The search index derives About text from the shared renderer, including disclosures, so the revised invitation, research status and navigation labels remain searchable on both variants. All eight non-English interface translations cover the changed copy; independent language review remains outstanding. The historical table above is not a measurement of this follow-up.

### Follow-up measurements and mobile evidence

Compared with merged PR #60, using the same English Chromium word-count method, fresh local storage and 1366 × 900 viewport:

| Measure | Public PR #60 → follow-up | Reduction | Garda PR #60 → follow-up | Reduction |
| --- | ---: | ---: | ---: | ---: |
| Visible explanatory words | 387 → 334 | 13.7% | 409 → 356 | 13.0% |
| All visible words | 512 → 448 | 12.5% | 537 → 473 | 11.9% |
| All words, every disclosure expanded | 3,117 → 3,041 | 2.4% | 3,406 → 3,330 | 2.2% |

At 390px, the contact button begins about 171px below its section heading and the compact navigation occupies about 192px. At 320px the guide is about 136px tall. These are layout observations at default reading settings, not limits imposed on translated or enlarged text.

Fresh native viewport captures from this follow-up are committed below. Both 320px guide captures wait for the lazy preview image to decode. The focus outline in the pilot captures records keyboard interaction.

| Variant | 390px navigation | 390px collaboration | 390px opened pilot | 320px guide |
| --- | --- | --- | --- | --- |
| Public | [View](screenshots/about-mobile-refinements/public-390-navigation.jpg) | [View](screenshots/about-mobile-refinements/public-390-collaboration.jpg) | [View](screenshots/about-mobile-refinements/public-390-pilot.jpg) | [View](screenshots/about-mobile-refinements/public-320-guide.jpg) |
| Garda | [View](screenshots/about-mobile-refinements/garda-390-navigation.jpg) | [View](screenshots/about-mobile-refinements/garda-390-collaboration.jpg) | [View](screenshots/about-mobile-refinements/garda-390-pilot.jpg) | [View](screenshots/about-mobile-refinements/garda-320-guide.jpg) |

Enlarged reading at 320px, with 200% text, spacious reading, high contrast and reduced motion: [public French navigation](screenshots/about-mobile-refinements/public-320-fr-enlarged.jpg) · [Garda Arabic navigation](screenshots/about-mobile-refinements/garda-320-ar-enlarged.jpg). The links use one column and retain whole words.

The captures use browser simulations, not physical phones. English visual inspection covered 320px, 390px, 768px and 1366px; automated regressions also exercise enlarged Arabic/French, high contrast, reduced motion and keyboard disclosure/navigation behaviour. Working translations still require independent review. This follow-up remains a review candidate until explicitly approved for merge and publication.
