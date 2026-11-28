# Redesign review and release record

## Source and rollback point

| Item | Recorded value |
| --- | --- |
| Project repository | `SamOBrienOlinger/stopped-both-sides` |
| Development branch | `redesign` |
| Production branch | `main` |
| Original branch point | `9b8fadfd9c384581c6f531a73d0169d2ebb3d2ee` — 28 November 2026, 17:01 UTC |
| Production baseline immediately before release | `670204b0b8242341168881dfa26e19deb65a5dfa` — 28 November 2026, 18:01 UTC |
| Established website | https://samobrienolinger.github.io/stopped-both-sides/ |
| Review and release status | [Pull request #52](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/52) records current checks, reviewed source, release commit and publication verification |

The production baseline is the recorded recovery point. The redesign was originally branched after the responsive-image readiness fix in PR #51. While its checks ran, PR #15 updated the About-page information link and translations on `main`. That change was integrated into `redesign` before release, preserving the new copy, the shared translator module and its browser checks. The existing repository remains the project's home.

The pull request records the actual candidate commit, preview URL, check results and review status. The user authorized development in this branch and release of the tested version at the established address. The complete testing and source-review process below is performed before that release. See [preview hosting and storage options](REDESIGN-PREVIEW-HOSTING.md) for the working preview addresses, storage scope and operational limits.

## Implemented experience

- **A compact home page.** The approved Alex and Garda Aisling scene and GPO setting share the desktop opening with the two perspective choices. Mobile content has the same meaningful reading order as its visual order.
- **Context with its scene.** On desktop, the situation description and existing illustration occupy the left column, with the active perspective, question and response buttons alongside. On phones they form a single reading sequence. A question shortcut moves keyboard focus directly to the response panel.
- **Clear response controls.** Choices have larger gaps and wrapping text. The active perspective remains named and illustrated, with a separate role-switch control.
- **Feedback with source access.** The existing concise explanation follows the selected answer; the supporting lesson, contextual terms and sources stay available in disclosures.
- **A real comparison action.** “Compare this decision” opens the paired explanation without switching roles or changing answers. Each card includes the actual scene character's portrait and name, the role's question and its retained answer. The current role has an explicit label.
- **Less repeated character detail.** Scene caption/profile controls remain available. The supplementary cast cards sit in an optional “Characters in this situation” disclosure.
- **Responsive image selection.** Shared scenes now advertise their narrower desktop display size; practice and recap illustrations retain their own size hints.

Existing Irish settings, character artwork, uniforms, scene-specific casting, supporting people and props are reused. Authored identities such as Amina, Jamie and the supervising sergeant are resolved from the current stage; the learner's avatar remains a separate concept where the story requires it. The learning engine, scenario IDs, choice order, encoded links and production storage schemas are retained.

## Review images

These are actual screenshots from the working redesign, captured during development. They are evidence for the candidate's layout, not substitutes for testing other viewport sizes and browsers.

### Home

![Home page with the established brick scene and starting perspectives alongside it](redesign-review/home.jpg)

### Decision

![Situation and scene beside the active perspective and response controls](redesign-review/decision.jpg)

### Both perspectives

![Comparison with both existing character portraits and retained answers](redesign-review/comparison.jpg)

## Validation and release gates

The existing Node checks cover routes, stored progress, language rendering, authored identities and source/asset resolution. Browser checks were updated to assert the new agreed reading order rather than the retired illustration-below-all-responses layout. New comparison checks exercise both entrypoints, stage-specific portraits, retained answers, all nine languages and enlarged phone layouts.

Before release:

1. Run `npm run check` and `npm test` on the exact candidate commit.
2. Require the repository's browser workflow to pass for that commit, covering Chromium, Firefox and WebKit, including mobile, enlarged text, Arabic RTL, first paint, refresh and character grounding.
3. Review the actual preview on phone and desktop. Exercise a complete route through recap from both starting perspectives, character information, language/reading settings and saved-progress reset.
4. Confirm the preview has its own records and that its public/Garda links remain on the preview host. A deliberate copied learning link can carry its encoded record; do not use a production progress-bearing link to seed an isolation test.
5. Record the reviewed commit and approval in the pull request. If `main` has advanced, integrate its changes into `redesign`, resolve any conflicts and rerun the affected checks before merging.
6. Merge the reviewed pull request to `main`. The existing GitHub Pages configuration publishes at the established website address. Verify the Pages deployment and the live browser workflow against the resulting merge commit.

The preview remains separately available for comparison after publication. Its recorded snapshot identifies the reviewed version. A successful local walkthrough alone does not complete the cross-browser release gate.

## Releasing and returning to the previous version

Keep the pull request as the complete change record. Prefer a merge commit for this release so the whole redesign has one reversible integration point; record that merge SHA after release.

If the published redesign needs to be withdrawn, create a normal rollback branch and revert that release merge with `git revert -m 1 <release-merge-sha>`, then review and merge the rollback through the existing checks. If the PR was squash-merged instead, revert the single squash commit without `-m`. This preserves subsequent history and avoids rewriting `main`.

Use the recorded baseline to compare recovered site files and visual behaviour. Verify GitHub Pages has published the rollback commit at the same established address. Browser records remain under the original production keys throughout release and rollback.
