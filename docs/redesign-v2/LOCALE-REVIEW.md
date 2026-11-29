# Redesign interface translation coverage

## Scope

The redesign retains the existing nine-language interface: English, Irish, Portuguese, Arabic, Polish, Romanian, French, Spanish and Simplified Chinese. English remains the authored interface text. `locales/redesign-copy.mjs` adds exact-key working translations for new interface copy in the other eight languages.

This review concerns navigation, headings, comparison labels and learning-interface instructions. It does not revise the existing legal explanations, authored situation content, publication titles, source URLs or established legal translation packs.

## Phase 1 findings

The initial module supplied 23 complete rows. Checking those rows and the current landing, decision, comparison and recap labels through the real translation pipeline found one missing interface label: **“Back to your decision”**. An eight-language row was added for that exact key.

Several recap labels were already translated by the established dictionaries and content packs. They are reused and tested rather than copied into another table. These include “YOUR LEARNING RECAP”, “What did each side reveal?”, “What to take with you”, “Review each decision”, “Compare answers and sources” and “Scores and role completion”. The heading `One situation.<br>What did each side reveal?` is checked as two text nodes, matching the rendered markup.

The four new homepage strings are covered: the invitation beginning “Explore everyday encounters with Gardaí…”, “Try your first situation”, and the two perspective descriptions. The remaining landing instructions, role labels and illustration description continue to use existing translations.

## Phase 2 coverage

The completed module contains **123 unique English keys and 984 non-empty translation values**. It retains the original 23 redesign rows and adds 100 rows: the missing comparison return label, 36 About/collaboration/materials strings, and 63 pathways/terms/research strings.

The About additions include the catalogue statistics and accessible label, entry cards, contribution options, document-download descriptions and creator label. Two previously untranslated invitation strings from the reused helper are covered without changing their English wording. The restored Garda guidance retains its established translations.

The pathways inventory covers all five objectives and sequences, role-specific completion labels, the completed-sequence state, the pathway return link, and the home resource cards. The terms page reuses the established definitions and learning explanations. Research coverage includes the fictional-data notice, slider/table instructions, both dynamically selected find-rate conclusions, reset action, source disclosures and bibliography labels. Existing research claims and legal explanations remain unchanged.

The phrase “existing situations in the resource” is used consistently with the site's fictional situations. No translation suggests that the illustrative numbers are real Garda statistics or that completion demonstrates professional competence.

## Automated checks

`tests/redesign-locales.test.mjs` checks:

- Exact, unique, non-empty English keys.
- The same eight-language order as the application's language registry, with one non-empty plain-text value per language.
- Preservation of any interpolation fields and the English source fallback.
- Availability of the required Phase 1 labels through the actual application translation pipeline, including reused strings.
- Translation of rendered landing and comparison components and the split recap heading.
- An inventory of actual rendered text nodes and accessible labels from both About perspectives, every pathway, a completed pathway, the terms and research pages, and the home resource links.
- Both rate-conclusion states and the pathway return label, which are not all visible in the initial page rendering.
- Preservation of action identifiers, accessible relationships, source/artwork URLs and authored character names.

Published source names, brand names, deliberately marked English material labels and the Garda name remain intact. Legitimate identical forms, such as the registered French translation “Race” or the unit “minutes”, are distinguished from missing translations.

**Verification result:** `node --test tests/redesign-locales.test.mjs` passes all **25 checks**. Syntax checks also pass for the dictionary and test module. This is a focused Node verification; browser, visual and native-speaker review are not claimed by this result.

These checks can identify missing or disconnected translations and damaged interface contracts. They cannot establish fluency, cultural appropriateness, legal accuracy, screen-reader usability or visual fit in every translated screen. Browser checks and independent human review remain separate gates.

## Review still required

All newly added translations are **working translations**. No native-speaker validation or independent legal/language review is claimed. Reviewers should check terminology, register, clarity, consistency with the established packs, and whether longer labels remain clear on narrow screens and at enlarged text sizes. Arabic direction, mixed-script names and numerals require browser and assistive-technology review.

The startup failure panel is intentionally an explicitly tagged English fallback, because the translation module graph may be unavailable when that panel is needed. Its scope and evidence are documented in [STARTUP-RECOVERY.md](STARTUP-RECOVERY.md).
