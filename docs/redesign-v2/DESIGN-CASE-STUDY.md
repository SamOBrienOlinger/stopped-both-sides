# Design case study for Stopped Both Sides

Prepared 28 November 2026. **Implementation record for redesign v2. Candidate-wide verification and publication are in progress; participant and independent specialist evaluation remain outstanding.** This document is in English.

Stopped: Both Sides explores human and civil rights and Garda decision-making through shared fictional situations in the Republic of Ireland. The redesign makes the relationship between a scene, a response, its explanation and the other perspective easier to examine. It also gives educators, reviewers and potential collaborators practical routes into the project.

This case study distinguishes implemented software from intended educational benefits. It does not claim an award, accessibility certification, partnership, reduction in bias or measured improvement in police conduct.

## The starting point

The production baseline for this work is commit [`5dfeffa5df776659e8eb8c4584d99a93258d5adc`](https://github.com/SamOBrienOlinger/stopped-both-sides/commit/5dfeffa5df776659e8eb8c4584d99a93258d5adc). The branch and rollback arrangement is recorded in the [v2 plan](PLAN.md). The earlier [redesign release record](../REDESIGN-RELEASE.md) describes a preceding iteration; its screenshots and test claims must not be relabelled as evidence for this candidate.

The baseline already had substantial functionality: paired perspectives, authored explanations and sources, character selection with scene-specific restrictions, branching routes, local progress, a first-time guide, comparison, recaps, nine language settings and research/partnership material. The task was to improve that foundation and connect its parts, not to describe existing capabilities as newly invented.

At preparation, the shared catalogue contains **34 situations and 99 authored stages**. There are **19 selectable roster characters** and **nine language settings**. Fixed story identities and supporting figures are distinct from the selectable roster. A playthrough follows an authored branch; it does not visit every stage. The About implementation derives the four counts from the catalogue and settings rather than maintaining separate marketing totals. [Catalogue](../../encounters/catalog.mjs) · [Characters](../../encounters/characters.mjs) · [Languages](../../locales/languages.mjs)

## The design problem

The main interaction asks a learner to do several different things: read a scene, choose a response, examine an explanation, optionally compare another role and then continue. A clear interface must keep these tasks distinguishable. Comparison should not unexpectedly switch the active role, and reading a source should not cost the learner their place.

The subject also requires care in presentation. A public role and a Garda role do not have identical information, power or responsibility. A score cannot establish the lawfulness of a real encounter or diagnose a person's prejudice. The redesign retains the project's existing distinction between individual rights and state authority.

For organisations, the problem is different: they need to understand the project's stage, inspect its foundations and identify a manageable contribution. A list of potential organisations is less useful without a specific activity, practical material and a functioning contact route.

## Intended audiences and evidence

The resource is intended for members of the public, community organisations, educators and people interested in reflective Garda learning. These are intended audiences, not a list of groups that have participated in evaluation.

Content draws on Irish legal and professional information, academic research and community reports. The research record distinguishes jurisdictions, access levels and limitations. Literature that informs a design choice does not establish that this particular website is effective. [Research approach](../../research/README.md) · [Bibliography](../../research/bibliography.md) · [Content review](../CONTENT-REVIEW.md)

## Decisions implemented in v2

### A shared visual system

The implementation uses a consistent palette, typography, spacing, surfaces and controls across the experience. Public and Garda colours appear alongside written labels, so colour is not the sole indicator of a role. White reading surfaces sit against a restrained background; stronger dark sections distinguish the situation and the recap from controls.

The established character artwork, uniforms and Irish backgrounds are retained. Scene composition and fixed casting rules remain separate from the surrounding interface styles. This reduces the risk that a general layout change alters who appears in a sensitive situation. [Shared design system](../../assets/brand/design-system.css) · [Scene inventory](scene-inventory.json)

### A clearer decision and explanation

On wider screens, the shared facts and existing illustration sit beside the active role's decision. On narrow screens they form a single reading sequence. Choices use consistent spacing and explicit selected labels. The role remains named, with a separate switch control.

The feedback presents the authored explanation and its “Why this matters” lesson together. Source detail remains available on demand. The next decision, comparison and retry actions have distinct labels and preserve the existing engine's behaviour. The legal learning text and choice order are not rewritten as visual copy. [Encounter interface](../../encounters/ui.mjs) · [Learning flow styles](../../assets/brand/play-flow.css)

### Comparison as a main part of learning

“Compare this decision” opens a dedicated section without changing the active role or the saved answers. Each role card uses the person actually shown in that stage, including authored identities that differ from the learner's avatar. It shows the role's context and question, retained answer and, after a response, the relevant authored reasoning, principle and sources.

The same renderer supports historical recap comparisons. It receives the saved answers and stage identifier from that point in the route, rather than using the final scene's character or answer. A return control brings the learner back to the decision without committing another action. [Comparison implementation](../../learning/play.mjs) · [Comparison styles](../../learning/comparison.css)

### A recap organised around ideas

The recap leads with the practice goal, selected authored lessons and a reflection question. The visual route and paired answer review follow. Scores are available as secondary information. A learner can revisit a decision, try another perspective or choose a related situation.

This organisation is intended to help learners explain a principle and reconsider reasoning. It is not evidence that they have acquired or retained the principle; that question is addressed by the proposed evaluation.

### Five pathways through existing situations

The implementation adds curated sequences for **Understanding your rights**, **Equality and discrimination**, **Professional decision-making**, **Communication and understanding**, and **Community learning**. Each uses existing situations and states an objective. Progress indicates completion in the chosen perspective and supports returning to the pathway.

These sequences make the next step purposeful without creating new scenarios or treating completion as professional competence. The selected situations and rationale remain available for editorial review. [Pathway definitions](../../learning/pathways-data.mjs) · [Pathway interface](../../learning/pathways.mjs)

### Terms and research connected to a task

The key-terms page brings existing contextual definitions together and links back to situations and sources. The research page starts from the existing supervisory learning example, then lets a learner change fictional counts and inspect find rates in a table and visual comparison.

The initial example uses 12 finds in 60 searches and 3 in 15: both are 20%. The numbers are explicitly fictional. Controls keep finds within the total number of searches, and the interface provides written values alongside the visual bars. Equal proportions are not presented as proof of fairness. Questions about missing information and source limitations remain part of the activity. [Evidence explorer](../../learning/evidence-explorer.mjs)

### About and collaboration made actionable

The About page groups the project overview, catalogue, learning, collaboration, research, creator and review/privacy material into six sections. Four development cards distinguish community participation, specialist review, research/evaluation and funding/development, including eligible organisation-led or joint funding applications. A concise invitation and early contact action lead into the cards; the action goes to the creator's verified contact section. Short section links before the catalogue and compact narrow-screen learning cards support mobile reading. [Consolidation and mobile refinement](ABOUT-CONSOLIDATION.md)

The existing research references, prototype limitations, funding caveats and potential-contributor status remain available through the established sections and disclosures. The Garda-specific guidance retains its links to the existing professional model and evidence library. Four working documents provide a [facilitator guide](FACILITATOR-GUIDE.md), [evaluation protocol](EVALUATION-PROTOCOL.md), [specialist review brief](SPECIALIST-REVIEW.md) and this case study. They are preparation for collaboration, not evidence that collaboration has already occurred. [About implementation](../../learning/about-redesign.mjs)

## Engineering and privacy decisions

The site retains HTML, CSS and native JavaScript modules. The redesign does not require a framework migration, an account system, analytics, new incident collection or an application backend.

Existing scenario identifiers, encoded learning links, scores and browser-record contracts remain important compatibility requirements. Separate role answers continue to be retained, and continuation follows the active role's selected branch. Source titles and names retain their original forms while surrounding interface text uses the language system.

Working translations and accessible controls require independent human review. Automated language coverage does not establish legal accuracy in translation. Local progress and share links also need to be explained accurately; hosting information is separate from the site's fictional learning records. [Accessibility and languages](../ACCESSIBILITY-AND-LANGUAGES.md) · [Privacy](../../privacy.html)

## Verification and its limits

During phase 1, the focused comparison tests passed all four checks, including every authored stage's separate explanations and source links, historical identity, unanswered-role handling and the required supervising-sergeant character. The existing encounter integration suite passed 18 checks from each entrypoint at that development snapshot, covering routes, choices, casting, role switches, source visits, persistence and recaps. These are local implementation checks, not a claim about the final candidate or a participant study. [Comparison checks](../../tests/comparison-learning.test.mjs) · [Encounter integration checks](../../tests/encounter-routes.test.mjs)

The first integrated candidate, `2144001fce9750611f94b62e8f585cc20a1d6326`, passed core CI and generated matched evidence at 360, 390, 768 and 1440 CSS pixels. Its browser checks exposed genuine grounding, enlarged-text, focus and navigation defects. Those findings were corrected before release. Inspection of the phone captures also showed that the decision introduction needed a clearer change from the baseline and that long stacked comparison cards made the second person harder to reach. The subsequent revision adds perspective and stage information beside the circumstances, a unified mobile situation/scene surface, and a two-person comparison index that moves focus without changing answers. It also corrects a caption-marker collision visible in a narrow recap.

At this document's development snapshot, final candidate-wide browser, language, responsive, accessibility and performance verification is **in progress**. The exact candidate, conditions, failures, repairs, final results and production release are recorded in [PR #54's delivery ledger](https://github.com/SamOBrienOlinger/stopped-both-sides/pull/54), with method and limitations in [VERIFICATION.md](VERIFICATION.md). Previous screenshot sets or a previous green workflow must not be used as if they tested the latest source.

Physical-device testing, assistive-technology evaluation, independent legal/language review and participant learning research remain separate work. No field Core Web Vitals result, whole-site WCAG conformance or educational effect is claimed here. [Browser scope](../BROWSER-COMPATIBILITY.md) · [Evaluation protocol](EVALUATION-PROTOCOL.md)

## What would demonstrate improvement

The first evidence should show whether intended users can start, understand the question, explain the feedback, compare accurately, find a source and leave with a meaningful takeaway. Observed barriers should result in specific changes and a further check.

A later learning study should examine explanations on suitable unfamiliar or held-out cases and, if practical, after a delay. Any claim about attitudes, real-world conduct or community experience requires appropriate additional evidence. A polished interface, an improved game score and a favourable comment answer different questions.

The implementation is accompanied by a scoped review and pilot protocol. Any later account of social or educational benefits must cite the actual study, participants, method and limitations.
