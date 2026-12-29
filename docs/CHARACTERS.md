# Characters and encounter casting

Players can choose from eleven LEGO-style public characters and ten Garda characters. Harjit is available in both roles, so the 21 choices represent 20 people. The characters include men, women and people with an ambiguous gender presentation. The two newest public characters are Nia, a Black woman, and Harjit, a Sikh man. All earlier character IDs and saved preferences still work. The interface labels characters by name without asking players to disclose their identity.

## Play behaviour

- Choose a side, then start the recommended situation with the ready-selected character. **Choose a different character** opens the optional picker; **Done** closes it. **Browse all situations** opens the full catalogue.
- When an encounter starts, the site draws a counterpart at random, excluding the selected person. Each story’s casting rules still apply. The site can remember Harjit for both roles, but he appears only once per encounter. Randomness does not depend on answers, scores or appearance.
- Both characters appear at every stage, during feedback and in the recap. The same pair remains in place across stages and reloads.
- **Change character** opens an inline picker. Choosing a character preserves the stage, answers and scores. If you choose Harjit while he is already on the opposite side, a different character takes his previous place.
- **Switch perspective** puts the player in the existing opposite character's place. That character can then be changed using the same control.
- Starting a new shared situation assigns a random counterpart. Replaying the same situation from its recap keeps both characters, including when replaying the other role.
- Original single-role practice also displays the pair. Its change-character control opens shared play at the same stage, with the existing choice retained.

The selected cast supplies the names and pictures shown throughout the running game, including story text, prompts, choices, explanations and recap. Portraits show the scenario age or role without introducing a second name. Changing a character updates their displayed name everywhere while preserving ages, teaching facts, legal responsibilities, branches and scoring.

`encounters/narrative.mjs` resolves the catalogue’s story identity against the saved public cast. It runs after translation so English and Irish use the same selected name without breaking sentence translations. Protected character-picker labels, selected names, source publications, links and saved-state tokens are never rewritten. Both shared play and original individual practice use this rendering path.

## Persistence and compatibility

`encounters/characters.mjs` owns the catalogue, character validation, random casting and selected-character preferences. `encounters/engine.mjs` stores a `cast` containing one validated ID per role. All stage operations preserve it.

Version 2 encounter links carry the cast alongside fictional choices. Version 1 links still open with a deterministic default pair, preserving their previous route. Invalid IDs and IDs belonging to the wrong role are rejected. Decoding a link never rerolls a character.

Saved progress and companion-site links carry the current pair through the existing resume token. Preferred character IDs are saved separately under `stopped-both-sides:characters:v1`; clearing scores does not remove these preferences. Blocked storage still allows character changes for the current visit. No character information is uploaded to an AI service during a situation.

## Interface and checks

The picker uses native buttons with accessible names, `aria-pressed`, visible selection text, keyboard focus and English/Gaeilge labels. Opening it moves focus to its heading; closing it restores focus to **Change character**. Selection keeps focus on the chosen button. The layout reflows from two to five columns, and all controls have at least 48px target height. Artwork is decorative; names and the active side remain available without images.

Node coverage includes all random-selection intervals, character edits without score changes, route and progress round trips, old links, rejected IDs, blocked storage and original-mode transfer. Browser coverage includes keyboard selection, translated controls, changes during feedback and recap, reload, cross-site transfer and stable characters through complete routes. The existing responsive suite also checks the picker at 320–2560 CSS pixels and with 150% Irish text.

## Artwork record

- Harjit (`public-11`) wears a royal-blue turban and an ochre jacket. His [original illustration](../assets/characters/harjit-public-20261229.png) was generated using Nia’s illustration as a style reference. The picker, portraits and scenes share a [transparent WebP](../assets/characters/harjit-public-20261229.webp). Like other avatars, he can play different fictional roles. The written situation determines the facts of each encounter.
- Garda Harjit (`garda-10`) wears a navy turban and a high-visibility Garda uniform. His [original illustration](../assets/characters/harjit-garda-20261229.png) uses Harjit’s public portrait and Garda Conor’s uniform as references. His [individual WebP](../assets/characters/garda-uniforms/garda-10.webp) uses the same scale as the other Gardaí. Selecting him suggests **Grounds for a drug search** because the usual street encounter has a restricted Garda cast.
- Nia (`public-10`) uses dedicated transparent artwork through `encounters/public-artwork.mjs` in the picker, character details and scenes. She is included in the author-selected women’s cast for situations that state a woman’s role. Existing older-person restrictions remain unchanged, and selecting her does not alter the written account or scoring.
- Aisling (`garda-5`) now has light cream skin and a navy hijab. Her selection portrait and three scene poses use the dedicated 1254 × 1254 transparent [atlas](../assets/characters/aisling-hijab.webp), routed through `characterArtwork()`. Ciara and the other characters retain their original artwork. Saved cast IDs and progress remain compatible. The [generation record](aisling-art-prompt.md) describes this revision.
- Faces, heads, necks and hands use a natural skin-tone spectrum from cream through tan to dark brown across both roles. Each character's exposed skin matches, and the two hero viewpoints use the same tones for Alex and Ciara. Appearance has no effect on scenario facts or scoring.
- The September 2026 colour revision uses the built-in image-generation tool to edit the original artwork, retaining the cast layout, clothing, assistive devices and role colours. All responsive hero sizes derive from the same revised image for their viewpoint.
- Asset: [cast.webp](../assets/characters/cast.webp), 1774 × 887 pixels, a six-column, three-row sheet displayed through equal square image windows.
- Generated with the built-in OpenAI image-generation tool, using the selected combined design concept as its identity reference. The result was inspected before integration and converted to WebP for local delivery.
- The final generation prompt is retained in [character-art-prompt.txt](character-art-prompt.txt).
- The source artwork has no text, role captions or embedded interface controls. Character names, selection states and translations are rendered as HTML.

Credits and design acknowledgements remain in the README. No LEGO affiliation or endorsement is claimed.

## Illustrated decisions (September 2026)

Every one of the 59 stages across all 14 situations now has an explicitly mapped scene in `encounters/scenes.mjs`. Three generated pose sheets retain all 18 original identities and natural skin tones, clothing, head coverings, glasses, wheelchair and cane. The scene combines the saved public and Garda characters with the relevant setting. Choosing an answer changes the visual moment and its caption; progressing changes the stage's setting, conversation, or context.

Pictures appear alongside the shared decision, in feedback on narrow screens, at every stage in the recap, and in original individual practice. Recap replay now preserves the complete cast. Original practice also recovers its pair from the saved route when available. Changing appearance deliberately remains possible without altering learning progress.

Private advice and independent reflections use separated backgrounds so the illustration does not put a Garda inside a confidential conversation or the public character inside a private staff debrief. Identity-comparison exercises retain the user's chosen avatars and explicitly refer to the written scenarios; appearance does not change the stipulated facts. Props provide visual context rather than evidence that an action or disputed search occurred.

Scenes load from static local WebP assets: no runtime AI calls, extra service accounts or loading between generated images. The three pose sheets are fetched when an active scene first appears and reused thereafter; recap images load lazily. Fixed aspect ratios reserve their space. Labels and response captions remain ordinary accessible, translatable text. Reduced-motion and forced-colour settings are respected.

The final prompts and references are recorded in [scene-art-prompts.md](scene-art-prompts.md). The current scene tests cover all 110 requested pairs across the stage catalogue, every answer's visual change, cast continuity and independent reflection boundaries. Browser coverage checks loaded assets, character bounds and horizontal reflow at phone, tablet and desktop widths.
