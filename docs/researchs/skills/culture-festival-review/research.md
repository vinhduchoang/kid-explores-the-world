---
id: RESEARCH-SKILL-CULTURE-FESTIVAL-REVIEW
title: "Research Dossier — culture-festival-review"
skill: culture-festival-review
status: research
researched_on: 2026-12-19
next_review: 2027-12-19
owner: project
---

# Research Dossier — `culture-festival-review`

Advisory research for reviewing Vietnamese Tết and world-culture content: factual/cultural accuracy, regional nuance, visual/verbal symbols, sacred/religious boundaries, stereotypes, source packs, and preparation of a human cultural-review pack. This skill **cannot replace** the 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible) and a folklorist required by project docs, and cannot sign cultural gates. Project documents (`docs/content/content-bible.md`, `docs/content/art-audio-direction.md`, `docs/game-design.md`, `docs/compliance-baseline.md`, `CLAUDE.md`) are the source of truth.

## 1. Research questions

| ID | Question |
|---|---|
| RQ1 | What do reliable sources establish about Tết Nguyên Đán and regional variation (North/Central/South/diaspora), and what remains reviewer judgment? |
| RQ2 | What are UNESCO/ICH ethical safeguards for depicting living cultural heritage (participation, FPIC, decontextualization, commodification, misrepresentation)? |
| RQ3 | What do project rules require for Tết content, reviewers, source packs, and non-gamification? |
| RQ4 | What is the evidence on cultural representation/stereotypes in children's media, and how should a reviewer flag risk without overclaiming? |
| RQ5 | What must be escalated to human cultural reviewers/folklorist rather than decided by an AI skill? |

## 2. Method and source hierarchy

1. **Project content/culture rules first:** `docs/content/content-bible.md` (Tết rules, source pack, reviewers, S4, claim ledger), `docs/content/art-audio-direction.md` (visual/audio symbols, Tết rules, VO manifest), `docs/game-design.md` (MVP modules, Tết interaction rules), `docs/compliance-baseline.md`, `docs/way-of-working.md`, `docs/roadmap.md`, `CLAUDE.md`.
2. **Official Vietnamese tourism/news sources:** Vietnam National Authority of Tourism (`vietnam.travel`) pages on Tết traditions/foods; Vietnam News Agency (`vietnamplus.vn`) article on Lunar New Year traditions.
3. **UNESCO ICH:** ethics page (2015 principles) and Vietnam element/list page (accessed 2026-12-19).
4. **Peer-reviewed child-development/media source:** Dill-Shackleford et al. (2017), *Pediatrics* article on social group stories (abstract/metadata; full text paywalled).
5. **No folklore from memory:** every factual/cultural claim carries a source ID + URL + access date, or is explicitly marked as reviewer question / unverified. Search-tool results (Quora, travel blogs, Facebook) are not used as authoritative sources.

## 3. Findings

### F1 — Tết is Vietnamese Lunar New Year with family reunion and ancestor remembrance; regional practice varies and must not be flattened

- **Fact:** Official Vietnam tourism pages describe Tết Nguyên Đán/Tết Âm lịch as Vietnam's most important festival, a time of family reunion and remembering ancestors ("đoàn tụ và tưởng nhớ tổ tiên"), with regional differences in foods and flowers; Hanoi/North is associated with "cành đào hồng" (peach blossom) and a northern meal including bánh chưng, while the South is associated with "hoa mai vàng" and dishes such as thịt kho tàu, canh khổ qua, gỏi gà [S-06].
- **Fact:** A companion official tourism page names the signature cakes "bánh chưng (bánh nếp vuông) và bánh tét (phiên bản hình trụ)" and describes family reunions, ancestor altars, grave visits, first-footer belief, lucky-money envelopes, and public lion dances/processions/fireworks [S-07]. It does not give a full North/Central/South comparison; its only explicit regional label for food is thịt kho hột vịt as a southern dish [S-07].
- **Fact:** Vietnam News Agency (21 Jan 2023) reports that southern yellow apricot blossoms suit the hot weather and northern peach blossoms suit the dry cold; "Tet is not Tet if there is no sight of 'hoa mai' (south) or 'hoa dao' (north) in every home"; it describes ancestor-altar offerings, first-footer belief, lucky money ("mung tuoi"), and bánh chưng; it does not discuss bánh tét or Central Vietnam specifics [S-08].
- **Inference:** Sources support the North peach-blossom/bánh chưng and South apricot-blossom association, the existence of bánh tét as the cylindrical form, and ancestor remembrance as a family/contextual practice. **Central Vietnam nuance and diaspora practice are not well covered by these sources**; the project requires reviewers covering North/Central/South + diaspora as feasible, so those questions must be routed to reviewers, not decided from these pages.
- **Limitation:** Official tourism pages are promotional/descriptive, translations may be AI-generated (one page says translations are AI-generated), and pages show no publication date (© 2026; one page uses 2021 festival dates). VNA article is a 2023 snapshot. None is an ethnographic study; community/reviewer judgment is required.

### F2 — Tết is a living heritage; UNESCO ethics require community participation, consent, and care against decontextualization/commodification/misrepresentation

- **Fact:** UNESCO's 2015 ethical principles state communities have the "primary role" in safeguarding heritage; interactions should involve "transparent collaboration," dialogue and consultation, conditional on "free, prior, sustained and informed consent"; access to necessary places/memory should be ensured; heritage "should not be subject to external judgements of value or worth"; its "dynamic and living nature" should be respected; threats include "decontextualization, commodification and misrepresentation" [S-09].
- **Fact:** As of access 2026-12-19, the UNESCO ICH Vietnam elements page does **not** list a "Tết festival" element; it lists related living-heritage elements including the Gióng festival of Phù Đổng and Sóc temples (2010), Worship of Hùng kings in Phú Thọ (2012), Practices related to the Viet beliefs in the Mother Goddesses of Three Realms (2016), Tugging rituals and games (2015), and the Festival of Bà Chúa Xứ Goddess at Sam Mountain (2024), among others [S-10].
- **Inference:** Tết is a Vietnamese holiday and a living cultural practice; it does not need UNESCO/ICH recognition to be valid, and the same holds for other Vietnamese and world festivals. Do not require a UNESCO listing as proof of legitimacy. Do not claim "Tết is UNESCO-listed" or invent a UNESCO citation; check UNESCO status only when a spec/content makes that claim, and flag false/unsourced claims. Do not treat related ritual/religious elements (altar worship, Mother Goddesses, Hùng Kings worship, temple festivals) as game mechanics or decorative "mascots". Project rules already prohibit sacred/ancestor-ritual gameplay and require cultural review; UNESCO ethics support participation/consent and anti-commodification as review criteria.
- **Limitation:** UNESCO ICH page did not list every national inventory item; absence from that page does not mean Tết has no heritage value or national recognition. Do not state "Tết is not heritage" and do not treat UNESCO listing as a requirement—only state what the checked list shows when status is claimed. Re-check before making any UNESCO claim.

### F3 — Project Tết rules: no sacred gamification, no "Chinese New Year", no lì xì luck-money, no harmful props, reviewers required

- **Fact:** `docs/content/content-bible.md` defines Tết as Vietnamese Lunar New Year (not "Chinese New Year"); requires family reunion, gratitude to elders/ancestors as context; prohibits turning sacred/ancestor/religious rituals into game objectives, scoring, or gamified mechanics; prohibits lì xì gambling/luck-money framing; requires regional nuance (North/Central/South + diaspora) without stereotypes; lists Tết visual bans (firecrackers/fire, alcohol, gambling, realistic sharp knives, scary imagery, altars as play targets) and requires 2–3 Vietnamese cultural reviewers + folklorist + ECE + child-safety sign-off [S-01].
- **Fact:** `docs/game-design.md` includes Tết rules for FEAT-004: hoa đào/hoa mai choice; bánh chưng/bánh tét pretend-slicing with toy/wooden/plastic knife or pull-string; no real cooking/fire; no ancestor-worship mechanic; ritual elements context only; reviewers approve script/visual brief before asset production and sign before release [S-02].
- **Fact:** `docs/content/art-audio-direction.md` restates Tết visual/voice rules: no firecrackers/fireworks, no realistic blades, no altars as play targets, no scary/gory imagery; bánh chưng (square, green leaf, white rice, pink/white pork, yellow mung bean) and bánh tét (cylinder), hoa đào (pink peach blossom, North), hoa mai (yellow apricot blossom, South), lantern; voice-over reviewed by Vietnamese cultural reviewers + pronunciation reviewer; VO/subtitle manifest [S-03].
- **Fact:** Project roadmap requires Tết cultural gate: 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible), folklorist, ECE, child-safety; approve script/visual brief before asset production and sign off before release (G4b/G7b/G8 references) [S-05].
- **Inference:** A spec that says "Tết" but omits regional choices, misnames the festival, gamifies altars, includes firecrackers/realistic blades, has no source pack, or lacks named reviewer coverage fails project rules regardless of external generalities.
- **Limitation:** Project docs are draft (except roadmap); current repo versions govern; reviewer availability is a real-world gate risk.

### F4 — Cultural representation/stereotypes in children's media: directional evidence, not a precise rule

- **Fact:** Dill-Shackleford et al. (2017) in *Pediatrics* discuss media as storytellers about social groups and stereotypes' influence on children's attitudes/beliefs, with recommendations for stakeholders (abstract/metadata; full text paywalled/403) [S-11].
- **Inference:** Avoid monolithic statements ("everyone in Vietnam wears áo dài and eats bánh chưng only"), costume-as-culture, ranking regional practices, or exoticizing "other" cultures; present plural, everyday, and regional variety; flag stereotypes for reviewer judgment. This is a directional caution, not proof that any specific portrayal causes a specific effect.
- **Limitation:** Full article not read; no effect-size claim; use as a review flag, not a quantitative benchmark.

### F5 — Source-pack and citation discipline

- **Project requirement:** Tết claims need a source pack with source URL, access date, primary/secondary status, license/notes, and cultural reviewer sign-off; do not invent sources or label "AI-reviewed" [S-01, S-03, S-05].
- **Finding from web research (2026-12-19):** General WebSearch results were unreliable (thin, SEO/Quora/Facebook-heavy; one search returned tool noise). Only official tourism/VNA/UNESCO pages and the peer-reviewed abstract were usable. The dossier records this limitation rather than padding with low-quality sources.
- **Recommendation:** Flag claims lacking primary/official or peer-reviewed backing; mark source quality (official/peer-reviewed/secondary/practitioner); require reviewers to confirm regional/festival specifics; never equate "widely repeated online" with fact.

## 4. Conflicts and source tensions

| ID | Tension | Resolution in skill |
|---|---|---|
| C1 | Some popular/travel sources conflate "Lunar New Year" with "Chinese New Year" or attribute origins to China. | Project rule forbids "Chinese New Year"; use "Tết — Vietnamese Lunar New Year" per project docs; avoid historical-origin claims unless the source pack includes a verified source and reviewers approve. |
| C2 | VNA/vietnam.travel note public fireworks and firecrackers historically/at celebrations, while project forbids firecrackers/fireworks in child content (safety + Tết rules). | Project child-safety rule wins: do not depict child-lit firecrackers/fire; reviewers can note real-world practice in parent/educator notes only if safe and sourced. |
| C3 | Official tourism pages mention ancestor altars and grave visits as real practice; project forbids sacred/ancestor-ritual gameplay. | Context/respectful mention only per project rules; never interactive scoring/altar tapping; reviewers decide boundaries. |
| C4 | Regional pairing (North = hoa đào/bánh chưng, South = hoa mai/bánh tét) is widely repeated, but Central Vietnam and diaspora practice are underrepresented in the sources found. | Treat North/South pairing as supported by official/VNA sources [S-06–S-08]; mark Central/diaspora nuance as unresolved → human reviewer question, not a fixed rule. |
| C5 | UNESCO ICH Vietnam list does not show Tết (as of 2026-12-19), yet related ritual elements are inscribed. | UNESCO/ICH listing is not a validity requirement for Tết or any festival; do not claim Tết is UNESCO-listed and do not say it lacks heritage value; only if status is claimed, cite list state accurately and get reviewer sign-off. |
| C6 | Tourism pages are promotional and some translations AI-generated/undated; VNA is a state news snapshot. | Use only for descriptive support; flag limitations; prefer reviewers/primary sources for claims; re-check before publication. |

## 5. Implications for `culture-festival-review`

**MUST checks**

1. Festival naming/framing: "Tết — Vietnamese Lunar New Year" (never "Chinese New Year"); Tết not mixed with Halloween/other festivals; timing/meaning (family reunion, gratitude/ancestor remembrance as context) accurate and not invented.
2. Regional/plural nuance: North/Central/South + diaspora considered; hoa đào/hoa mai and bánh chưng/bánh tét presented without ranking or flattening ("everyone does X only"); Central/diaspora specifics routed to reviewers if not sourced.
3. Sacred/religious boundaries: no altar/ancestor-ritual/religious practice as game target, scoring, or gamified mechanic; context only; no fortune-telling/luck-money mechanics; no lì xì purchase/luck mechanic.
4. Visual/verbal symbols: check project Tết bans (firecrackers/fire, alcohol, gambling, realistic sharp knives, scary/gore imagery, altars as play targets); bánh chưng/bánh tét, hoa đào/hoa mai, lantern described accurately per source pack/art direction; no costume-as-culture/exoticization.
5. Stereotypes/language: no monolithic claims, no ranking cultures/regions, no idioms/claims that misrepresent; Vietnamese child copy natural/warm and pronunciation reviewed; captions match voice.
6. Source pack complete: each non-obvious cultural claim has URL + access date + primary/secondary + notes; missing sources flagged; no invented UNESCO/heritage claims; source quality stated.
7. Reviewer coverage: 2–3 Vietnamese cultural reviewers (North/Central/South + diaspora as feasible), folklorist, ECE, child-safety; approve script/visual brief before asset production; sign off before release; never mark "cultural approved"/"AI-reviewed".
8. Human review pack: produce concise questions for cultural reviewers/folklorist (regional nuance, ritual boundaries, wording, visuals) and source gaps.
9. Advisory/source discipline: cite exact `file:line` + project rule/source ID; distinguish Fact / Inference / Recommendation; no invented folklore, citations, reviewer identities, or "expert-reviewed" claims.

**SHOULD checks**

- Separate what the source establishes vs what is reviewer judgment vs what is product choice.
- Check world-culture content (non-Vietnamese festivals) for the same source pack, local voice, sacred boundaries, stereotypes, and reviewer representation.
- Check asset provenance/license and voice/subtitle manifest for cultural assets; no unlicensed AI voice or copied motifs.
- Check parent/educator notes: real-world practices described accurately, safely, and without instructions for hazardous imitation.

**MAY checks**

- Propose a safer/respectful alternative wording or visual (e.g., "một trong những bánh truyền thống" instead of "everyone eats"; show both bánh chưng and bánh tét options).
- Propose reviewer questions and source-pack gaps grouped by region.

## 6. Human gates and non-automatable judgments

- 2–3 Vietnamese cultural reviewers covering North/Central/South + diaspora as feasible; folklorist; ECE; child-safety; Vietnamese pronunciation/voice reviewer; asset/license audit; legal counsel for public launch/online.
- This skill cannot sign cultural gates, approve scripts/visual briefs, decide authenticity, or replace community/folklorist judgment.

## 7. Limitations

- Sources found in this session are mostly official descriptive pages/news snapshot plus one paywalled-abstract article; no ethnographic fieldwork or full folklore study was reviewed.
- Central Vietnam and diaspora Tết specifics were not well covered by sources found; treat as reviewer questions.
- Web search results were noisy/unreliable; low-quality hits were excluded. Search/tool limitations mean the source list is not exhaustive.
- Project docs are draft; current repo docs and human reviewers govern.
- Research snapshot 2026-12-19; re-review by 2027-12-19 or when project Tết scope/cultural guidance changes (or sooner if new official sources/reviewer feedback arrive).

## 8. References

See `sources.md` for URLs, access dates, source types, supported claims, confidence, and limitations.