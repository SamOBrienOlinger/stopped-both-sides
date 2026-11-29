# Civic redesign release and support record

Prepared on 29 November 2026 during candidate development. The first candidate is published and its review is open. **Use the delivery ledger in [pull request #54](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54) for the final tested candidate, completed checks, released commit, Pages publication and production observations.** Recording those results in the PR avoids making a documentation commit falsely identify itself as an already-tested release. This file records the development baseline, preview arrangement and executable release/recovery procedure; [VERIFICATION.md](VERIFICATION.md) records observations and corrective work.

## Revisions and review locations

The production baseline for this redesign is [`5dfeffa5df776659e8eb8c4584d99a93258d5adc`](https://github.com/SamOBrienOlinger/stopped-both-sides/commit/5dfeffa5df776659e8eb8c4584d99a93258d5adc). Work continues on the existing **`redesign`** branch. The baseline is a comparison and recovery reference; it is not an instruction to overwrite subsequent work on `main`.

| Release evidence | Recorded value |
| --- | --- |
| Production baseline | `5dfeffa5df776659e8eb8c4584d99a93258d5adc` |
| Working branch | `redesign`, retained after release |
| Runtime revision marker | `civic-redesign-20261129-1` |
| First candidate commit and tree | `2144001fce9750611f94b62e8f585cc20a1d6326`; tree `1b0fa3cae43d16fc2b96aaa9cf80fcfdbe587c6b` — superseded by corrections, not released |
| Final candidate and its exact tree | See the PR delivery ledger |
| Pull request | [#54](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54) |
| Core checks on that candidate | **Pending**: run URL, tested SHA and conclusion |
| Browser compatibility on that candidate | **Pending**: run URL, tested SHA and all 18 job conclusions |
| Matched comparison evidence | **Pending**: run URL, resolved candidate SHA and four viewport artifacts |
| Actual `main` immediately before merge | **Pending**: read the branch ref, not only the PR's cached base SHA |
| Release commit, parents and tree | **Pending** |
| Pages publication | **Pending**: run/deployment URL, source SHA and available artifact identifier |
| Live served-byte verification | **Pending**: run/job URL, checkout SHA and successful publication-wait result |
| Production smoke check | Recorded in the PR delivery ledger after publication: date, browser, routes and observations |

The [mutable public preview](https://raw.githack.com/SamOBrienOlinger/stopped-both-sides/redesign/index.html?lang=en#play) and [mutable Garda preview](https://raw.githack.com/SamOBrienOlinger/stopped-both-sides/redesign/garda/index.html?lang=en#play) follow the branch. They are useful during implementation; their URLs do not identify immutable evidence.

After recording the candidate's full SHA, use a pinned preview for review. The [first candidate preview](https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/2144001fce9750611f94b62e8f585cc20a1d6326/index.html?lang=en#play) was opened and verified, but it predates the subsequent corrections. The final pinned links belong in the PR delivery ledger. These templates show their form:

```text
https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/<CANDIDATE_SHA>/index.html?lang=en#play
https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/<CANDIDATE_SHA>/garda/index.html?lang=en#play
https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/<CANDIDATE_SHA>/privacy.html?perspective=public&lang=en
```

Replace `<CANDIDATE_SHA>` with the verified 40-character commit. The preview banner identifies the branch or abbreviated commit and links to production. It is review context, not proof that every requested asset has loaded.

Production entrypoints remain the [public homepage](https://samobrienolinger.github.io/stopped-both-sides/?lang=en#play) and [Garda homepage](https://samobrienolinger.github.io/stopped-both-sides/garda/?lang=en#play).

## Storage and cache continuity

Preview storage is separated from production by hostname and by the project-specific key prefix implemented in [storage-scope.js](../../storage-scope.js). On **both** `raw.githack.com` and `rawcdn.githack.com`, paths beginning `/SamOBrienOlinger/stopped-both-sides/` use **`stopped-both-sides:redesign:`**. Production keeps its established, unprefixed keys. This applies to learning records and preferences handled by the existing scoped storage helpers; release does not require a progress reset or migration.

The two CDN hosts are separate origins and do not share each other's browser storage. Within either host, this project's branch and commit previews use the same prefix. A fresh pinned URL therefore does not necessarily provide empty progress. Use a dedicated review browser context when a fresh state is needed. The prefix prevents accidental key collisions; it is not a security boundary between applications sharing an origin.

The current revision marker is present on the public, Garda and privacy entry documents. Changed app and privacy bootstraps, their shared search module, the active-language loader, translation module and redesign copy use **`civic-redesign-20261129-1`** consistently. This matters because distinct query revisions are distinct module URLs in a browser: privacy search and game search must resolve the same intended language implementation. Unchanged assets can retain their established revisions. When changing a dependency later, update the affected importing chain through its HTML bootstrap and inspect the resulting imports together.

## Publishing the reviewed candidate

Implementation and release of this redesign are already authorized. Use the existing authorization and the repository's applicable checks and protections; this record adds no separate approval step.

First record the exact candidate and its tree, then review the diff against current `main`. Confirm the candidate's core checks, all 18 compatibility jobs, and four-width comparison evidence. Review the screenshots and measurements alongside the functional results; successful artifact generation alone does not establish visual quality. Resolve any material failures recorded in [VERIFICATION.md](VERIFICATION.md).

Immediately before merging, re-read the actual `main` and `redesign` refs, PR head, mergeability and current protections. If `main` has advanced, integrate that work without losing either change and verify the resulting candidate. A previous candidate's passing run does not cover a different merged tree. Merge through the normal PR flow, retain `redesign`, and record the actual release commit, parents and tree. Confirm that its tree is the one reviewed and tested.

GitHub Pages publishes `main` independently of the core checks. Follow the Pages run for the **actual release SHA** and record the successful deployment and its available artifact identity. Then follow the main core and live browser runs tied to that SHA. The [publication-wait script](../../tests/browser/wait-for-pages.mjs) compares SHA-256 hashes of the checkout's tracked client files with the live responses before browser checks begin. Its successful log states: “Both entrypoints and every checked client asset match; starting live browser checks.” Record the checked-file count from that run, rather than carrying forward a count from an earlier release.

This gate covers the selected HTML, scripts, styles, data, images and fonts. It excludes `docs/` and `research/`, so also open the supporting document downloads linked from About after publication. A successful byte check records availability at that time; it cannot guarantee that a later request will never fail.

Finish with the actual production URL, including **`?lang=en#play`**. Confirm the visible redesign, loaded artwork, public and Garda journey entry, a decision and comparison, pathway resume, About downloads and privacy search. Record the observed results and any remaining background CI jobs accurately. A release statement should identify its commit, publication evidence and remaining limits without presenting pending jobs as passed.

## Recovery without losing history or learning records

For a release regression, create a rollback branch from the then-current `main` and revert the **actual release commit**. If it is a merge commit, inspect its parents first; use `git revert -m 1 <RELEASE_MERGE_SHA>` only when parent 1 is the intended pre-release mainline. For a squash or ordinary linear commit, use `git revert <RELEASE_SHA>` without `-m`.

Review the rollback diff, preserve any subsequent authorized work, and resolve conflicts explicitly. Give restored changed modules a coherent new cache revision where needed so returning browsers can load the restored implementation. Submit the rollback as a PR, verify its exact candidate, merge normally and let Pages redeploy `main`. Confirm the actual deployed commit, served bytes and production journey again.

This recovery path preserves repository history, the `redesign` branch and users' local learning records. It requires no force push, branch deletion or clearing of browser progress. Record the rollback commit and deployment alongside the original release so support can tell which version a reported problem concerns.
