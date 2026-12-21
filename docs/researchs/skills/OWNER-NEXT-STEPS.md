# OWNER NEXT STEPS — Batch 1 Specialist Skills

> **File tạm để owner thực hiện và tự cập nhật.** Không phải spec chuẩn; không thay thế `docs/roadmap.md` hay `docs/way-of-working.md`.
> Cập nhật lần cuối: 2026-12-21 · Trạng thái tổng: Batch 1 xong 6/6 skill; Batch 2 chưa làm.

## Cách dùng

- Đánh dấu `[x]` khi xong; ghi ngày và ghi chú ngắn vào cuối dòng hoặc mục "Nhật ký" bên dưới.
- Thứ tự gợi ý: **A → B → C → D → E → F** (A/B có thể làm song song).
- Khi có quyết định thay đổi spec/docs, nhớ cập nhật đồng bộ spec + AC/tests + traceability + changelog theo `CLAUDE.md` hard rule 3.

---

## A. Commit & xác nhận phần UNESCO v1.1 (đang chờ)

- [x] **A1. Review các thay đổi UNESCO v1.1 chưa commit** — hiện đang ở working tree trên nhánh `skill/batch-1-specialist-skills`:
  - `.claude/skills/culture-festival-review/{SKILL.md,CHANGELOG.md,references/rubric.md,references/source-map.md}`
  - `docs/researchs/skills/culture-festival-review/{research.md,sources.md,eval.md,eval-key.md}`
  - `docs/researchs/skills/README.md`
  - Xác nhận nội dung: không bắt buộc UNESCO/ICH listing cho Tết hay lễ hội; chỉ kiểm tra khi content tự tuyên bố UNESCO/World Heritage/ICH.
- [x] **A2. Commit (nếu đồng ý)** — đang dùng nhánh `skill/batch-1-specialist-skills`; chưa push.
- [x] **A3. Quyết định có cần sửa `docs/content/content-bible.md` / `docs/game-design.md` không** — nếu docs dự án có câu chữ nào ngụ ý UNESCO là điều kiện hợp lệ thì sửa lại cho đúng tinh thần "Tết là ngày lễ của Việt Nam, không cần UNESCO đồng ý".

## B. Quyết định các điểm tài liệu dự án đã báo (owner)

- [x] **B1. Xác minh trích dẫn Fitts's law / Yadav & Chakraborty (2021)** tại `docs/design/interaction-design-rules.md` §7 dòng 88:
  - **Đã xong 2026-12-21.** Wiley epdf vẫn trả 403; xác minh qua OpenAlex abstract/metadata + screenshot trang 1139 (mục 6 | CONCLUSION) do owner cung cấp. Conclusion bài báo: không tìm thấy tương quan mạnh/có ý nghĩa thống kê giữa ID và MT (−.142 ≤ r ≤ .292) → tương tác của trẻ 4–10 tuổi với smartphone **không tuân theo Fitts' law**; trẻ 4–6 tuổi mất gần gấp đôi thời gian cho drag-and-drop so với tap, nên app không nên yêu cầu kéo icon; nếu kéo-thả thì target lớn hơn và/hoặc khoảng cách ngắn hơn.
  - **Đã sửa** `docs/design/interaction-design-rules.md` §7 dòng 88 (v2, 2026-12-21) theo conclusion; giữ nguyên quy tắc ≥2 cm (được NN/g, Hourcade 2004, Anthony, Nacher hỗ trợ độc lập).
  - Đã cập nhật ghi chú research/source-map của `interaction-accessibility-review` (skill v1.1.1).
- [x] **B2. Thống nhất sample size playtest** — **Owner quyết định 2026-12-21:** dùng **4–5 trẻ**, tính theo **trẻ** (không tính theo gia đình); phụ huynh có thể đi cùng. Đã cập nhật `docs/content/content-bible.md` (v6), `docs/roadmap.md` (v7: 1E & 3B), `docs/specs/features/FEAT-004-tet-culture-corner/spec.md` (v5), `content.md` (v5), `privacy-safety.md` (v3).
- [x] **B3. Thống nhất wording thời lượng** — **Owner quyết định 2026-12-21:** trẻ 4+ tập trung tối đa khoảng **15 phút**; không thiết kế session vượt quá 15 phút. Đã cập nhật `docs/game-design.md` (v7): session 4–5 và 6–7 đều 10–15 phút, cap ≤15 phút; hoạt động Góc Tết Nhỏ 5–8 phút vẫn nằm trong giới hạn.
- [x] **B4. Chốt quyết định về các skill đã giao** — **Owner chấp nhận 2026-12-21:** Batch 1 (6 skill, gồm các follow-up `feature-spec-review` v1.1, `age-4-6-education-review` v1.1, `interaction-accessibility-review` v1.1.1, `culture-festival-review` v1.1) được chấp nhận; không yêu cầu chỉnh sửa thêm.

## C. Dùng skill cho review thật FEAT-001 & FEAT-004

- [x] **C1. Chạy review thật bằng agent + skill** trên `FEAT-001` (`Bến Thuyền Nổi`) và `FEAT-004` (`Góc Tết Nhỏ`) — **đã chạy 2026-12-21 (6 reviewer, 11 lượt review):**
  - `feature-spec-review`: FEAT-001 *needs changes* (2H/8M/3L); FEAT-004 *needs changes* (2H/7M/4L)
  - `age-4-6-education-review`: FEAT-001 0H/10M/2L; FEAT-004 0H/5M/2L (cả hai *needs changes*)
  - `interaction-accessibility-review`: FEAT-001 0H/8M; FEAT-004 1H/9M (cả hai *needs changes*; +1 Low shared về Fitts's law ở `interaction-design-rules.md:47`)
  - `qa-traceability-review`: FEAT-001 4H/7M/2L; FEAT-004 3H/7M/2L (cả hai *needs changes*; +1 High shared về negative privacy/network check)
  - `child-safety-content-review`: FEAT-001 0H/2M+2 shared M/1L; FEAT-004 0H/2M+2 shared M/1L (cả hai *needs changes*)
  - `culture-festival-review` (FEAT-004): **blocked** do thiếu source pack và Tết reviewer recruitment plan; 0H/5M/3L
  - Chi tiết đầy đủ nằm trong phiên review 2026-12-21; chờ owner quyết định triage ở C2.
  - `feature-spec-review` (cả hai)
  - `age-4-6-education-review`, `interaction-accessibility-review`, `qa-traceability-review` (cả hai)
  - `child-safety-content-review`, `culture-festival-review` (FEAT-004; child-safety cho cả hai)
- [x] **C2. Triage findings** — **Owner quyết định 2026-12-21:** chấp nhận toàn bộ 18 đề xuất triage; gộp các finding trùng lặp theo chủ đề (source pack, family-reunion, 4/8 portions, hints, playtest protocol, parent gate, Fitts's law, step count, technical contracts).
- [x] **C3. Cập nhật spec/AC/tests/traceability/changelog** cho các finding được chấp nhận (cùng một change set theo `docs/way-of-working.md`) — **đã xong 2026-12-21:** cập nhật FEAT-001 (spec v6, content v4, design/narrative/assets/source-pack mới), FEAT-004 (spec v6, content v6, narrative v4, assets v4, privacy-safety v4, source-pack/reviewer-plan mới), global docs (interaction-design-rules v3, game-design v8, content-bible v7, art-audio-direction v5, compliance-baseline v4, verification-harness v2, SPEC-INDEX v8), schemas mới và `docs/testing/playtest-protocol.md`; chưa commit.
- [x] **C4. Ghi lại finding nào là false positive / không áp dụng** — **2026-12-21:** không có finding nào bị loại hoàn toàn là false positive; các finding trùng lặp giữa 6 reviewer đã được gộp theo chủ đề trước khi sửa. Không cần sửa skill/eval trong pass này; ghi nhận cho lần cải thiện sau: (1) rubric nên nhắc kiểm tra trigger-doc (design/narrative/assets) hiện diện; (2) các reviewer nên tham chiếu chéo SPEC-INDEX để tránh trùng lặp.

## D. Triển khai S0a & S0b (nền tảng verification harness)

- [ ] **D1. S0a — Environment bootstrap:**
  - Tạo `docs/development-environment.md` (đang chưa có).
  - Pin Godot 4.x, test runner (GUT/GdUnit4), Playwright/browser, web export setup.
  - Xác nhận `godot --version`, `--headless --import`, sample test headless, Playwright mở web export thấy canvas + screenshot + console sạch.
  - Ghi license/tool versions; không bí mật/đường dẫn cá nhân.
- [ ] **D2. S0b — Verification harness walking skeleton:**
  - `verify` orchestrator: chạy L0–L2 trên FEAT-001, ghi `artifacts/<run-id>/report.json`, screenshots/traces/logs, exit code đúng khi fail.
  - Anchor-case unit suite + content/story validator + Playwright web E2E qua debug-only test bridge + log scanner (`SCRIPT ERROR`/warnings kể cả khi exit 0) + spec linter.
  - Deterministic mode (fixed FPS/seed/clock/viewport), failure artifacts, flake policy (logic tests không retry; quarantine/investigate; track flake rate).
  - Ghi lại red→green demonstration; log scanner phải bắt được `SCRIPT ERROR` dù Godot exit 0.
- [ ] **D3. Sau khi harness chạy được:** chuyển các test IDs đang `Planned/TBD` của FEAT-001/FEAT-004 thành test thật theo TDD/ATDD; cập nhật traceability matrix; chạy `verify` thật.
- [ ] **D4. Chạy lại `qa-traceability-review` trên bằng chứng thực thi** (report.json, artifacts, logs) — lúc này findings mới có thể nói về evidence thật, không chỉ plan.

## E. Human gates & playtest (bắt buộc trước khi approve/release)

- [ ] **E1. Xác nhận/chốt danh sách reviewer & người ký gate:**
  - Science SME (FEAT-001 và các claim khoa học)
  - ECE (4–6 tuổi)
  - Cultural reviewers: 2–3 người Việt (North/Central/South + diaspora nếu có thể) + folklorist (FEAT-004)
  - Child-safety/privacy reviewer
  - Legal counsel Việt Nam (trước public launch/online; cần cho câu hỏi PDPL/Decree 147/COPPA/GDPR/Apple/Google)
  - Pronunciation/voice reviewer cho tiếng Việt
- [ ] **E2. Chốt quy trình & mẫu playtest** (consent/assent, không PII, trẻ có thể dừng, không quay mặt/giọng trừ khi được duyệt; chốt sample size ở B2).
- [ ] **E3. Chạy playtest / review thật** và lưu bằng chứng ký (sign-off ledger) cho `MAN-SCI-001`, `MAN-ECE-*`, `MAN-CULT-001`, `MAN-SAFE-*`, `MAN-PLAY-*`, legal (khi áp dụng).
- [ ] **E4. Kiểm tra lại:** không có claim "ECE-reviewed"/"culturally approved"/"COPPA/GDPR/PDPL compliant" nào trước khi có chữ ký thật.

## F. Batch 2, lịch rà soát & phụ trợ

- [ ] **F1. Quyết định có làm Batch 2 không** (`science-claim-review`, `narrative-child-copy-review`, `godot-gdscript-performance-review`, `playtest-facilitation`) — hiện **chưa** làm; chỉ mở khi owner yêu cầu riêng.
- [ ] **F2. Đưa `next_review` vào lịch nhắc:**
  - `child-safety-content-review`: 2027-03-19 (hoặc khi policy/luật đổi)
  - `qa-traceability-review`: 2027-06-19 (hoặc khi tool/harness đổi)
  - Các skill còn lại: 2027-12-19 (hoặc khi docs dự án thay đổi)
- [ ] **F3. Khi chuẩn bị công bố/launch hoặc thêm online/data:** kích hoạt lại legal/child-safety review trước khi triển khai.
- [ ] **F4. Tùy chọn:** cập nhật file này sau mỗi bước; xóa hoặc chuyển sang `docs/` chính thức khi hoàn tất.

---

## Nhật ký cập nhật

| Ngày | Người | Thay đổi / quyết định |
|---|---|---|
| 2026-12-19 | Claude Code | Tạo file checklist ban đầu từ kết quả Batch 1 |
| 2026-12-21 | Claude Code | B1 xong: xác minh conclusion Yadav et al. (2021) từ screenshot tr.1139 + OpenAlex; sửa `docs/design/interaction-design-rules.md` §7 (v2); cập nhật research/source-map `interaction-accessibility-review` v1.1.1 |
| 2026-12-21 | Claude Code | B2 xong: playtest 4–5 trẻ, tính theo trẻ (không theo gia đình), phụ huynh có thể đi cùng; cập nhật content-bible v6, roadmap v7, FEAT-004 spec/content/privacy-safety. B3 xong: session 4+ tối đa 15 phút; cập nhật game-design v7. B4: owner chấp nhận Batch 1. |
| 2026-12-21 | Claude Code | C1 xong: chạy 6 reviewer (feature-spec, age, interaction, QA, child-safety, culture) trên FEAT-001/FEAT-004; tất cả `needs changes`, culture `blocked`; không sửa file nào; chờ owner triage C2. |
| 2026-12-21 | Claude Code | C2/C3/C4 xong: owner chấp nhận toàn bộ 18 đề xuất; áp dụng C3 vào FEAT-001/FEAT-004/global docs/schemas/playtest protocol; chưa commit. |
| 2026-12-21 | Claude Code | Owner review `reviewer-plan.md` (Vinh Hoang, v2); 3 agent pre-signoff review (culture, child-safety, ECE); owner approved `playtest-protocol.md` v2 (owner-signed; child-safety/ECE/legal gates Pending before first session); `source-pack.md` v2 accepted for G1 with all claims Pending; wording updates applied. |
| 2026-12-21 | Claude Code | Expert review requested 2026-12-21; updated statuses to “Review requested — awaiting response” in `reviewer-plan.md` v3, `source-pack.md` v3, `playtest-protocol.md` v3, FEAT-004 `content.md` v8 (no approvals claimed). |
| 2026-12-21 | Claude Code | Recorded requested expert reviewer/contact “Anh Biết Tuốt” in reviewer-plan/source-pack/playtest-protocol/content; role/qualification/coverage confirmation pending; no sign-off claimed. |
| 2026-12-21 | Claude Code | Owner assigned Anh Biết Tuốt to all reviewer roles; recorded in reviewer-plan/source-pack/playtest-protocol/content; review status remains requested/awaiting response; qualification/coverage exception pending; no gate sign-off claimed. |
| 2026-12-21 | Claude Code | Per owner report, Anh Biết Tuốt completed review, agreed with all proposals, and signed off all roles 2026-12-21; updated reviewer-plan v6, source-pack v6, playtest-protocol v6, FEAT-004 content v11/spec v8 with sign-off records and recorded single-reviewer coverage exception; playtest itself still pending. |
| 2026-12-21 | Claude Code | G1 approved by owner Vinh Hoang: 16 G1 documents marked `approved`; created `docs/gate-records/G1.md`; updated `docs/specs/index.md` v9, `docs/roadmap.md` v8 (1A Done, next 1B), `CLAUDE.md` current phase; FEAT-001 trigger docs design/narrative/assets/source-pack remain draft pending SME/voice review. |
