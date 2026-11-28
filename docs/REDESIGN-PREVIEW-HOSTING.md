# Redesign preview hosting

## Current state — 28 November 2026

The redesign belongs in the existing [Stopped: Both Sides repository](https://github.com/SamOBrienOlinger/stopped-both-sides), on branch `redesign`. The established production website remains [GitHub Pages](https://samobrienolinger.github.io/stopped-both-sides/), published from `main`.

**A durable external redesign preview has not yet been created.** Local browser review is available in the development session, but its loopback address is not a published website and must not be presented as a shareable external preview.

Two hosting routes were checked:

| Route | Verified availability | Creation result |
| --- | --- | --- |
| Vercel | The connected `samobrienolingers-projects` team is on the Hobby plan. Its GitHub connection can see this existing repository. No linked project or project named `stopped-both-sides-redesign` was found. | Project creation returned HTTP 403: “You don't have permission to create the project.” No project or deployment was created. |
| Sites | The account can list its existing Sites and earlier Stopped previews. | New Site creation returned HTTP 403: “Sites could not determine this Work session's Git credential delivery. Wait for its executor to connect before retrying.” No Site ID or source credential was returned; a subsequent complete listing confirmed the requested slug was absent. |

These are service and execution-context blockers. Neither result was an automatic approval-review rejection. No Vercel CLI was available for the tool's documented CLI fallback. Creation was not retried without evidence that the reported problem had been resolved. Existing Sites, their audiences and GitHub Pages settings were not changed.

## Preferred setup after hosting access is available

Use a separate hostname for the redesign. Vercel's standard Preview environment can be linked directly to this repository; it does not require a second GitHub repository or a custom paid environment. Keep the actual public release on GitHub Pages. [Vercel environment documentation](https://vercel.com/docs/deployments/environments)

| Setting | Intended value |
| --- | --- |
| Account/team | `samobrienolingers-projects` |
| Hosting project | `stopped-both-sides-redesign` |
| Git repository | `SamOBrienOlinger/stopped-both-sides` |
| Preview branch | `redesign` |
| Framework preset | Other / no framework |
| Root directory | Repository root |
| Install command | Empty override; skip installation for this static site |
| Output directory | `.` |
| Production branch in Vercel | Keep `main`, with its builds excluded as described below |
| Production website | Existing GitHub Pages address |
| Custom domains and paid add-ons | None required for this setup |

An ordinary Vercel import starts a deployment. Set the following **Build Command override before pressing Deploy** in Import Existing Repository:

```sh
test "$VERCEL_ENV" = "preview" && test "$VERCEL_GIT_COMMIT_REF" = "redesign"
```

This site does not need a compilation step. The command is a deployment guard: only a Preview deployment of `redesign` succeeds. If the import initially targets `main` or a Production deployment, its build intentionally stops without publishing. Once the project exists, configure **Settings → Build and Deployment → Ignored Build Step → Custom** with:

```sh
if [ "$VERCEL_ENV" = "preview" ] && [ "$VERCEL_GIT_COMMIT_REF" = "redesign" ]; then exit 1; else exit 0; fi
```

Vercel interprets exit `1` here as continue and exit `0` as skip. This project-level rule applies even when a branch does not yet contain a Vercel configuration file. Retain the build guard as a second check. Skipped builds can still count toward deployment quotas. [Ignored Build Step documentation](https://vercel.com/docs/project-configuration/project-settings#ignored-build-step)

Then open the project's **Deployments → Create Deployment** and select the exact pushed `redesign` commit. Confirm that the environment is **Preview**, and choose `redesign` if Vercel asks which branch configuration to use. Record the returned deployment URL and the branch URL only after the deployment reaches `READY`. A branch URL follows future successful branch deployments; a deployment URL identifies the particular tested version. [Deploy from a Git reference](https://vercel.com/docs/git#creating-a-deployment-from-a-git-reference)

Preserve the account's deployment protection initially. Verify that the owner can open the preview. Record any sign-in requirement alongside the link; change sharing only when the intended review audience is known.

### Configuration to record when Vercel is connected

The following proposed `vercel.json` is documentation, not active configuration. It was not added to the branch because project creation was blocked.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "buildCommand": "test \"$VERCEL_ENV\" = \"preview\" && test \"$VERCEL_GIT_COMMIT_REF\" = \"redesign\"",
  "installCommand": "",
  "outputDirectory": ".",
  "ignoreCommand": "if [ \"$VERCEL_ENV\" = \"preview\" ] && [ \"$VERCEL_GIT_COMMIT_REF\" = \"redesign\" ]; then exit 1; else exit 0; fi",
  "git": {
    "deploymentEnabled": {
      "**": false,
      "redesign": true
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" }
      ]
    }
  ]
}
```

The branch allowlist prevents automatic deployments from other branches once this file is present there. Keep the project-level ignored-build rule as well: a configuration file committed only on `redesign` cannot protect `main` before it reaches that branch. [Git deployment rules](https://vercel.com/docs/project-configuration/git-configuration) · [Static project configuration](https://vercel.com/docs/project-configuration/vercel-json)

## Sites alternative

If the Sites execution-context issue is resolved first, use a new Site titled **Stopped: Both Sides — Redesign preview** with intended slug `stopped-both-sides-redesign`. A generated hostname becomes real only when the service returns the Site ID and successful deployment result; do not invent or publish an expected URL.

Keep GitHub as the canonical source. Record the returned Site ID in the tracked hosting manifest, build the static output from the tested GitHub commit, and push that exact source commit to the service's deployment mirror before saving/deploying its version. The service mirror is hosting infrastructure, not a new GitHub project to maintain independently. New Sites start private; retain owner access unless a wider review audience is explicitly selected.

Manual refresh is acceptable: after each approved `redesign` push, package that exact commit, update the same Site, verify successful deployment, and update the preview commit recorded in the pull request. Do not claim that Sites is automatically watching the GitHub branch unless such automation has actually been configured and verified.

## Browser storage options

| Option | What it provides | Implication |
| --- | --- | --- |
| Different hostname | The browser gives the preview its own origin and storage area. | Recommended first option. Preview activity starts separately from the established website. |
| Separate preview keys | Progress and preferences use a distinct namespace on the same origin. | Required when production and preview share a hostname. Every persisted key and cross-perspective operation must use the selected namespace. |
| Both | A separate origin plus explicit preview keys. | Useful additional separation when deployments may later move between hosts or paths. |

`localStorage` is scoped to an origin, not a repository path. For example, another project under `https://samobrienolinger.github.io/` still shares that origin's storage. A different path alone does not isolate test records. [MDN localStorage reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

Preserve production's existing storage contract during release. Preview data must not be automatically imported into production, and a preview reset must not clear production records. Before calling isolation verified, exercise progress, reading settings, language choice, both perspectives, cross-perspective links, and reset behaviour in two separate tabs.

## Completion record

When hosting is unblocked, add the actual preview URL, hosting project or Site ID, deployed commit SHA, access requirement, verification result and refresh procedure to the pull request. Keep the pre-redesign production commit/tag and the reviewed release procedure with that record. The public release remains a separate, tested merge to `main` at the established GitHub Pages address.
