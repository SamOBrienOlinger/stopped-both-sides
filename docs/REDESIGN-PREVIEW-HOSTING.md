# Redesign preview hosting

## Working public review preview — 28 November 2026

The redesign is available for review from the existing [Stopped: Both Sides repository](https://github.com/SamOBrienOlinger/stopped-both-sides), on branch `redesign`. The public preview serves that repository through raw.githack; it requires no second GitHub repository, hosting account or paid plan.

| Address | Purpose |
| --- | --- |
| [Updating redesign preview](https://raw.githack.com/SamOBrienOlinger/stopped-both-sides/redesign/index.html) | Follows the pushed `redesign` branch after the service's cache refreshes. |
| [Initial verified review snapshot](https://rawcdn.githack.com/SamOBrienOlinger/stopped-both-sides/6a4631a791e318086105f2814307ef8376a76322/index.html) | Fixed version of commit `6a4631a791e318086105f2814307ef8376a76322`, used for the initial browser review below. |
| [Established production website](https://samobrienolinger.github.io/stopped-both-sides/) | Approved website published from `main`; unchanged by preview setup. |

On first opening a preview, raw.githack shows its ordinary confirmation notice. Select **Open the page** to view the resource. This does not require signing in. The provider remembers confirmation for that repository for 24 hours. [Provider FAQ](https://raw.githack.com/)

Both preview addresses were opened successfully in a browser. On the fixed snapshot, review covered the public entrypoint, decision screen, both perspectives' answers and comparison, all four stages, recap, and navigation to Garda Guidance through the `garda/` directory route. Hero images loaded successfully. This is a working review preview; it does not replace the production website.

The initial redesign passed all 18 browser jobs at `36fba92a05412b6e8867312d7ddd1a41623ff04a`. Before release, the newer production About-page link and translation update at `670204b0b8242341168881dfa26e19deb65a5dfa` was integrated into the branch. [Pull request #52](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/52) records the resulting candidate, its current fixed preview, complete checks and release verification. The initial snapshot above remains an accurate record of the first visual review.

## Updates and limitations

- **Branch preview:** pushing to `redesign` updates the source automatically. The provider normally reflects changes within minutes; high traffic can extend caching to an hour. The branch address is therefore useful for ongoing review, but may briefly show an earlier version.
- **Fixed snapshot:** the commit URL identifies the reviewed source exactly. It does not follow new commits. For the next formal review, create a link with the new full commit SHA and verify it before replacing the recorded review snapshot.
- **Caching:** CDN URLs are permanently cached by URL, and query strings are ignored for cache identity. A query-string change is not a reliable way to request a new version; use the new commit URL.
- **Availability:** this is a free third-party service with no formal uptime or support guarantee. Keep it as a temporary review route and keep GitHub Pages as the established release destination.
- **Public access:** anyone with the link can view the preview. The provider's confirmation notice is an informational step, not restricted access.

These cache and service limits are documented in the [raw.githack FAQ](https://raw.githack.com/). Its [published server configuration](https://github.com/neoascetic/rawgithack/blob/master/rawgithack.conf) supplies the `.mjs` JavaScript content type, directory-to-`index.html` handling, and `X-Robots-Tag: none`. No production route changes were needed to make the existing root and `garda/` entrypoints work. The indexing header discourages search indexing; it does not make the preview private.

## Browser storage: both isolation options are implemented

The preview uses **a different hostname and separate preview storage keys**. The hostname separates records from GitHub Pages; the explicit namespace prevents this project's preview records from colliding with ordinary application keys on the shared CDN origin.

| Option | Current behaviour |
| --- | --- |
| Different hostname | `samobrienolinger.github.io`, `raw.githack.com` and `rawcdn.githack.com` have separate browser storage areas. |
| Separate preview keys | This project's CDN preview prepends `stopped-both-sides:redesign:` to all application storage keys. |
| Production compatibility | The established GitHub Pages site keeps its existing keys byte for byte. Preview setup does not migrate or clear production records. |

The rule in [storage-scope.js](../storage-scope.js) activates only for the exact `raw.githack.com` or `rawcdn.githack.com` hostname and a path beginning `/SamOBrienOlinger/stopped-both-sides/`. It covers:

| Stored record | Established key before the preview prefix |
| --- | --- |
| Learning progress | `garda-encounter-progress-v1:public` and `garda-encounter-progress-v1:garda` |
| Reading preferences | `garda-encounter-reading-v1:public` and `garda-encounter-reading-v1:garda` |
| Shared language choice | `garda-encounter-reading-v1:language` |
| Character preferences | `stopped-both-sides:characters:v1` |
| Session scroll restoration | `stopped-history-range:` followed by the navigation-entry key or pathname |

The same rule applies to legacy unsuffixed progress/preference keys when used. Both HTML entrypoints load it before the early reading-preference script, so the initial page appearance and later ES modules use the same records.

**The updating preview and fixed snapshot have separate records**, because their hostnames differ. Different commit URLs on `rawcdn.githack.com` intentionally share this project's preview namespace, so moving to another review snapshot on that hostname can retain test progress and settings. Public and Garda perspectives retain their intended role-specific progress and reading settings, with a shared preview language choice.

The automated suite passed 303 tests at this review, including checks of exact hostname/path matching, unchanged production keys, isolated preview writes/reset behaviour, blocked-storage fallback, and storage setup before early preference reads. See [storage tests](../tests/storage-scope.test.mjs) and [start-position tests](../tests/start-position.test.mjs).

`localStorage` is scoped to an origin, not a repository path. Thus a different GitHub Pages project path alone would not isolate records. raw.githack is itself a shared origin: key prefixes prevent accidental collisions but are not a security boundary against other pages on that same origin. Use sample activity for preview review. [MDN localStorage reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

## Dedicated hosting alternatives

The working CDN preview was chosen after these routes were checked:

| Route | Observed result |
| --- | --- |
| Vercel | The connected `samobrienolingers-projects` Hobby team can see the existing repository, but project creation returned HTTP 403: “You don't have permission to create the project.” No project or deployment was created. |
| Sites | The account can list earlier Sites, but new Site creation returned HTTP 403: “Sites could not determine this Work session's Git credential delivery. Wait for its executor to connect before retrying.” No Site ID or source credential was returned; a complete listing confirmed no new Site existed. |

These were service/execution-context blockers, not automatic approval-review rejections. No Vercel CLI was available for its documented fallback. Creation was not retried without evidence of recovery. Existing Sites and their audiences were preserved.

### Vercel after project-creation access is restored

Create `stopped-both-sides-redesign` in `samobrienolingers-projects`, linked to the existing GitHub repository. Use framework **Other**, repository root, an empty install-command override, and output directory `.`. Keep `main` as Vercel's production branch while allowing only Preview deployments of `redesign`; the actual public release stays on GitHub Pages. A standard Preview environment suffices. [Vercel environments](https://vercel.com/docs/deployments/environments)

Before pressing Deploy during import, use this Build Command override so an initial `main` or Production build cannot publish:

```sh
test "$VERCEL_ENV" = "preview" && test "$VERCEL_GIT_COMMIT_REF" = "redesign"
```

Once the project exists, set its **Ignored Build Step → Custom** to:

```sh
if [ "$VERCEL_ENV" = "preview" ] && [ "$VERCEL_GIT_COMMIT_REF" = "redesign" ]; then exit 1; else exit 0; fi
```

Here exit `1` means continue and exit `0` means skip. This project-level setting protects branches that do not contain a `vercel.json`. An initial import that targets production may intentionally fail its guarded build; select **Deployments → Create Deployment**, choose the pushed `redesign` commit and confirm **Preview**. Preserve existing deployment protection and record any sign-in requirement with the resulting link. [Ignored Build Step](https://vercel.com/docs/project-configuration/project-settings#ignored-build-step) · [Deployment from a Git reference](https://vercel.com/docs/git#creating-a-deployment-from-a-git-reference)

No Vercel configuration is currently active in this repository. If it is introduced later, retain the project guard, allow only `redesign` in Git deployment rules, and keep preview indexing disabled. [Git deployment rules](https://vercel.com/docs/project-configuration/git-configuration)

### Sites after execution-context recovery

Create a new **Stopped: Both Sides — Redesign preview** Site only after the reported credential-delivery issue is resolved. Retain GitHub as canonical, record the real Site ID in its hosting manifest, and publish the tested source commit through the service's deployment mirror. No new GitHub repository is needed. Preserve the new Site's initial owner access unless a wider audience is explicitly selected.

Manual refresh is acceptable: package each approved `redesign` commit, update the same Site, verify successful publication, and record its actual URL and source commit in the pull request. Automatic GitHub-to-Sites refresh must not be claimed unless configured and verified.

## Review and release record

Keep the updating preview, tested snapshot, full source SHA, verification results and hosting limitations in the pull request. After another code change, rerun the affected checks and browser flow against its new snapshot before replacing the verified link. Retain the pre-redesign production commit/tag as the return point. Release remains a separate, tested merge to `main` at the established GitHub Pages address.
