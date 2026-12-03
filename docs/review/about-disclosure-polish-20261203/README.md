# About and learning-resource refinements — 3 December 2026

Proposed changes for both public and Garda variants. These captures show the draft branch, not the live site. This review does not authorise merging or deployment.

- The home disclosure uses the adjacent cards’ heading size, spacing and chevron. “Learning resources” and “Pathways, evidence and key terms” explain its contents while closed.
- The About research link reads “Explore the evidence”. Its destination remains `#research`.
- The Garda companion retains its operational and legal limitations and three discussion steps. Detailed facilitation and Decision Making Model guidance lives once in the optional workshop. One evidence disclosure retains all five companion citations.
- `#about/workshop` opens both containing disclosures, focuses the workshop summary and preserves other open About disclosures. Direct visits, reloads and Back/Forward are covered.
- Saved progress keeps the decision label and number together while the surrounding metadata can wrap.
- The initial homepage handoff preserves the current viewport once, preventing WebKit from shifting the native Back position as the finished content replaces the loading view. Existing strict restoration checks remain in place.
- All five new interface phrases have working translations in the eight non-English languages. Existing translated labels are reused.

## Mobile evidence

At 390 CSS pixels with normal English reading settings, the closed resource disclosure is 92.5 pixels high with a 24-pixel outer margin. The baseline was 181.2 pixels high with 72 pixels of outer margin. Its combined vertical footprint falls from 253.2 to 116.5 pixels (54%). This is a layout measurement, not an About-page word-count claim.

| View | Public | Garda |
| --- | --- | --- |
| Closed home disclosure, 390px | [Screenshot](public-home-closed-390.jpg) | [Screenshot](garda-home-closed-390.jpg) |
| Expanded home disclosure, 390px | [Screenshot](public-home-open-390.jpg) | [Screenshot](garda-home-open-390.jpg) |
| Narrow translated view, 320px, 150% text, high contrast and spacious reading | [French](public-home-fr-320.jpg) | [Arabic / RTL](garda-home-ar-320.jpg) |

Additional 390px captures: [research link](public-research-390.jpg), [saved decision](public-saved-decision-390.jpg), [workshop pointer](garda-workshop-link-390.jpg), [opened workshop](garda-workshop-open-390.jpg).

## Verification and limits

Local unit checks passed (326 public and 60 Garda), and all 210 JavaScript files passed syntax checks. Focused Chromium and WebKit checks cover the native disclosure, workshop routing, translated reading preferences and saved metadata. Screenshots were inspected at mobile, tablet and desktop widths; captures reported no page errors or horizontal overflow. A final targeted unit rerun covers the consolidated citations and clean discussion-to-workshop markup.

The draft PR records the final exact-head Chromium, WebKit and Firefox CI results and pinned previews. Local Windows Firefox could not start, so Firefox verification uses the Linux CI runners. Browser automation checks focus and native disclosure behaviour; it does not replace a manual screen-reader review or native-speaker review of working translations. Enlarged French text deliberately wraps at the narrowest setting.
