---
title: "Deep Research Phase 0 — Game khám phá khoa học – văn hóa – thế giới cho trẻ từ 4 tuổi"
date: 2026-12-18
status: research-only
scope: "MVP $0: Godot 4 + GDScript, web-first, co-op an toàn; Rust cho backend/CLI/native sau; ngân sách ≤ $100"
decision: "Godot 4 + GDScript cho MVP; Bevy là fallback nếu Rust-first là ràng buộc cứng"
budget_priority: "MVP $0 trước; asset free/CC0, nâng cấp sau"
testing: "TDD/ATDD + verification harness là first-class citizen"
clean_room: true
---

# BÁO CÁO DEEP RESEARCH PHASE 0
**Game khám phá khoa học – văn hóa – thế giới cho trẻ từ 4 tuổi**  
Ngày nghiên cứu: **18/12/2026** · Chỉ nghiên cứu, **chưa code** · Không đọc file nào trong repo, không chạy lệnh git/lịch sử branch (clean-room) · Không benchmark trực tiếp · Không phải tư vấn pháp lý chính thức.

> Tất cả nguồn dưới đây được truy cập ngày 18/12/2026. Một số thông tin 2026 (giá, chính sách, luật, phiên bản) có thể thay đổi; cần kiểm tra lại ngay trước khi mua/đăng ký/phát hành. Các điểm chỉ xác minh qua nguồn thứ cấp hoặc chưa mở được toàn văn được ghi rõ.

**Cập nhật quyết định (sau khi chốt ưu tiên MVP $0 + asset free):** client MVP dùng **Godot 4 + GDScript**; simulation core viết bằng **GDScript thuần, tách khỏi scene tree**; **asset ưu tiên CC0/free, nâng cấp sau**; **Rust** dùng cho **backend co-op, CLI kiểm chứng nội dung, và native GDExtension khi profiling chứng minh cần** — **không dùng Rust GDExtension trên web MVP** vì web export còn experimental. Bevy 0.20 vẫn được giữ làm phương án fallback nếu “Rust-first” trở thành ràng buộc cứng.

**Roadmap chuẩn:** [`docs/roadmap.md`](../roadmap.md). Các nhãn Phase 1–4 trong báo cáo nghiên cứu này là lịch sử nghiên cứu; các tham chiếu đang dùng đã được ánh xạ sang phase/gate mới. Khi có mâu thuẫn, `docs/roadmap.md` thắng.

---

## 0. Tóm tắt điều hành

**Kết luận ngắn:** Hướng đi **khả thi** nếu bắt đầu bằng **web-first PWA, 2D/2.5D, tuổi lõi 4–6, solo + parent co-play cùng thiết bị, chưa có online thời gian thực, chưa có console**, và **MVP ưu tiên $0 với asset free/CC0**. Client MVP dùng **Godot 4 + GDScript**; simulation core là **GDScript thuần, tách khỏi scene tree**; **Rust** chỉ vào cuộc ở backend co-op, CLI kiểm chứng, hoặc native GDExtension khi profiling chứng minh cần. **Không khả thi** nếu gộp đồng thời “Rust thuần + web + mobile native + console + online co-op + ngân sách $100” vào một giai đoạn. Rào cản lớn nhất **không phải engine** mà là **pháp lý phát hành game tại Việt Nam, privacy trẻ em, và chi phí art/voice/legal nằm ngoài $100**.

| Hạng mục | Khuyến nghị |
|---|---|
| **MVP** | Web PWA tiếng Việt; 2D/2.5D; tuổi lõi **4–6** (stretch 7); 1 thế giới + 3 module + 1 khu văn hóa; solo + parent co-play cùng thiết bị; local profiles; offline-first; không ads/tracking; không tài khoản trẻ; **asset CC0/free, nâng cấp sau** |
| **Online co-op** | MVP: **chưa có phòng live**; có thể thêm **async challenge bằng invite code** nếu pháp lý cho phép. **Phase 4B:** turn-based, invite-only 2–4 người, server Rust `axum`/WSS, **không chat/voice**. **Phase 4D:** real-time chỉ khi đã validate nhu cầu |
| **Stack** | **Godot 4 + GDScript** cho client/UI/art/audio/web export; **simulation core GDScript thuần** (RefCounted/Resource, `step(dt, state)`, không phụ thuộc node); shader/`Light2D`/`GPUParticles2D` cho visual effects; **Rust** cho backend co-op (`axum`/Tokio), CLI kiểm chứng/asset ledger, và native GDExtension khi profiling chứng minh cần. **Không dùng Rust GDExtension trên web MVP** (web export experimental). Bevy 0.20 là fallback nếu “Rust-first” là ràng buộc cứng |
| **Nền tảng** | Web PWA trước (Godot web export GDScript, kiểm tra WebGL2/Compatibility) → Android native sau khi web đạt gate → iOS sau → **console ngoài phạm vi** |
| **Ngân sách** | **MVP mục tiêu $0 tiền mặt:** Godot/GDScript, asset CC0/free, Google Cloud TTS free tier, Cloudflare Pages free/`pages.dev`; không mua store/asset/plugin/analytics. Trần $100 chỉ dùng khi thực sự cần (domain ~$11–15, Aseprite optional $20, asset/TTS $0–30, dự phòng). **Apple $99/năm + Google $25 = $124**, vượt ngân sách; art/VO/legal/console cần ngân sách riêng |
| **Pháp lý** | Trước khi phát hành công khai tại Việt Nam cần luật sư: **Nghị định 147/2024** (doanh nghiệp/publisher tại VN, G1–G4, xếp hạng tuổi, giới hạn phút chơi), **PDPL 2026**, **COPPA 2026**, chính sách Kids của Apple/Google. Prototype/playtest gia đình chỉ an toàn khi không thu thập PII và không phát hành công khai |
| **Quyết định** | **Go Phase 1** (4–8 tuần) để kiểm chứng pháp lý, Godot web/device, mô phỏng GDScript, nội dung; **No-go** nếu muốn full vision ngay hoặc nếu Rust-first tuyệt đối mà không chấp nhận GDScript client |

**Top 5 rủi ro:**
1. **Pháp lý Việt Nam** — Nghị định 147/2024 + PDPL 2026 là gating item cho public launch và online co-op; $100 không đủ cho local entity/license/luật sư.
2. **COPPA / GDPR-K / UK AADC / app store Kids** — VPC, không ads/analytics, parental gate **không đồng nghĩa** parental consent; SDK mặc định có thể vi phạm.
3. **Godot web export + giới hạn GDScript** — web export cần spike trên thiết bị yếu (kích thước/load/FPS, WebGL2/Compatibility); Godot physics không nên mặc định deterministic xuyên nền tảng; simulation nặng/hàng nghìn hạt sẽ cần shader/GPU hoặc Rust native sau; `godot-rust` web export còn experimental.
4. **Nội dung & an toàn** — tránh misconception khoa học, “safe spooky”, văn hóa Tết/lễ hội cần reviewer; chưa có reviewer thì chưa nên launch.
5. **Scope & ngân sách** — MVP $0 chỉ khả thi với asset CC0/free, không mua store/plugin; custom art, voice-over, legal, store fees, console đều vượt $100; dễ over-scope.

**Go/no-go cho Phase 1:** Go nếu chấp nhận web-first, **Godot 4 + GDScript client**, local co-play trước, không console, **MVP $0 với asset free/CC0**. No-go nếu “Rust-first” là ràng buộc tuyệt đối (khi đó cân nhắc Bevy), hoặc online co-op live/mobile/console phải có ngay trong năm đầu.

---

## 1. Phạm vi, phương pháp và giới hạn

- Nghiên cứu tài liệu, không tạo mã nguồn/file, không đọc repo hay lịch sử git.
- Ưu tiên nguồn chính thức: tài liệu Godot/Bevy, giá và chính sách của Apple/Google/Cloudflare/Supabase/LiveKit, luật Việt Nam, FTC, Ủy ban EU, ICO, tài liệu giáo dục/khoa học.
- Có dùng nguồn thứ cấp (luật sư, blog kỹ thuật, báo cáo thị trường); các điểm quan trọng đã đối chiếu chéo khi có thể.
- **Giới hạn:** không chạy benchmark thực tế; không test với trẻ; không xác minh được một số trang do 403/timeout; không tư vấn pháp lý chính thức. Các con số hiệu năng web/mobile của **cả Godot web export và Bevy WASM** vẫn là **chưa xác minh** cho tới khi có spike.

---

## 2. Định nghĩa sản phẩm và nguyên tắc an toàn

### 2.1. Độ tuổi: đề xuất lõi 4–6, stretch 7

Yêu cầu gốc là “từ 4 tuổi trở lên”. Nghiên cứu phát triển trẻ và thị trường cho thấy nên **tập trung lõi 4–6 tuổi**, mở rộng 7 tuổi; 8+ nên để sau vì đã đọc lưu loát, có nhu cầu xã hội khác và cạnh tranh trực tiếp với Minecraft/Roblox.

| Nhóm tuổi | Đặc điểm nổi bật | Hệ quả thiết kế |
|---|---|---|
| **4–5** | Pre-reader; tư duy cụ thể; chú ý ngắn; vận động tinh đang phát triển; học qua chơi và bắt chước | Mọi lệnh bằng **voice-over + icon + animation**; 1–2 bước; tap target **≥ 2 cm × 2 cm**; tránh kéo–thả chính xác, hai tay, phản xạ nhanh; không tính giờ, không fail; phiên 10–15 phút |
| **6–7** | Bắt đầu đọc; làm được nhiều bước; thích dự đoán/so sánh; vận động tinh còn hạn chế | Cho phép chữ ngắn + đọc to; 2 biến số; gợi ý 3 tầng; phiên 15–20 phút; vẫn giữ nút lớn, không áp lực thời gian |
| **8+** | Đọc lưu loát; thích chiến lược, bảng điểm, thử thách xã hội | Chỉ là stretch/optional challenge cards; **không phải đối tượng MVP** |

Nguồn chính: [CDC – Preschoolers 3–5](https://www.cdc.gov/child-development/positive-parenting-tips/preschooler-3-5-years.html), [NN/g – Children’s UX usability](https://www.nngroup.com/articles/childrens-websites-usability-issues/), [NN/g – Physical development](https://www.nngroup.com/articles/children-ux-physical-development/), [OECD – Early childhood computational thinking](https://www.oecd.org/content/dam/oecd/en/publications/reports/2022/07/the-state-of-the-field-of-computational-thinking-in-early-childhood-education_c7494539/3354387a-en.pdf).

### 2.2. Chế độ chơi, cốt truyện, co-play

- **Solo:** trẻ tự khám phá, không áp lực thời gian; lưu tiến độ tự động; có nút Home/Pause luôn hiển thị.
- **Parent co-play cùng thiết bị:** phụ huynh là người đồng đoán, người kể chuyện, người nối với đời thực; UI cho phép hai nhân vật/chia lượt; thẻ gợi ý phụ huynh 1 câu (“Con đoán gì sẽ xảy ra? Vì sao?”). Nghiên cứu joint media engagement nhấn mạnh “follow the child’s lead”, câu hỏi mở, vai trò có ý nghĩa ([Zero to Three](https://www.zerotothree.org/resource/journal/maximizing-the-potential-for-learning-from-screen-experiences-in-early-childhood-what-the-research-says/)).
- **Online co-op:** chỉ sau legal review; thiết kế cho mục tiêu chung, vai bổ trợ, không tranh thắng thua, không bảng xếp hạng công khai; không free chat/voice.
- **Cốt truyện gợi ý:** “Hội Đèn Lồng Nhí” — bé cùng một bạn dẫn đường thân thiện (ví dụ chú mèo bí ngô/đèn lồng biết nói) đi qua các góc phố lễ hội, mỗi module là một câu hỏi khoa học cần giải để chuẩn bị lễ hội. **Không có phản diện đáng sợ**, không xung đột bạo lực; kết thúc luôn ấm áp, tích cực. Kiến thức khoa học là trung tâm, cốt truyện chỉ là khung dẫn dắt.

### 2.3. UX, accessibility và an toàn cảm giác

- **Pre-reader mặc định:** voice-over cho mọi hướng dẫn; icon + hình minh họa động; chữ tối thiểu; không phụ thuộc chữ để chơi.
- **Touch:** tap target **≥ 2 cm × 2 cm**, khoảng cách rộng; cho phép **tap đích** thay vì bắt buộc kéo–thả; tránh hai tay, tránh kéo dài chính xác; không nhiệm vụ tính giờ ([NN/g](https://www.nngroup.com/articles/children-ux-physical-development/); [WCAG 2.2 SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) chỉ yêu cầu 24×24 CSS px, nên với trẻ nhỏ phải cao hơn nhiều).
- **Không fail state:** không “mạng”, không màn hình thua, không lời chê; gợi ý 3 tầng (nhấp nháy nhẹ → làm mẫu → câu hỏi cho bố mẹ); khuyến khích tò mò và thử lại.
- **Accessibility:** giảm chuyển động, giảm nhấp nháy (không quá 3 lần/giây), chế độ calm/low-stim, tương phản cao, phụ đề cho mọi lời thoại, điều chỉnh âm lượng riêng, không truyền tải chỉ bằng màu (~1/12 nam giới có bất thường sắc giác), bàn phím/gamepad cho phụ huynh ([WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/), [NEI](https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness)).
- **Thời lượng & wellbeing:** phiên 10–15 phút (4–5 tuổi), 15–20 phút (6–7); phụ huynh đặt giới hạn ngày; nhắc nghỉ nhẹ nhàng; **không streak, không daily reward, không FOMO, không autoplay, không quảng cáo**. WHO khuyến nghị trẻ 2–4 tuổi ≤ 1 giờ/ngày, ít hơn thì tốt hơn; AAP 2026 chuyển sang khung **5 C’s** (Child, Content, Calm, Crowding Out, Communication); khảo sát Common Sense 2025 cho thấy trẻ 0–8 tuổi Mỹ dùng màn hình trung bình ~2,5 giờ/ngày, 40% trẻ 2 tuổi đã có tablet ([WHO](https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more), [AAP 5 C’s](https://www.healthychildren.org/English/family-life/Media/Pages/kids-and-screen-time-how-to-use-the-5-cs-of-media-guidance.aspx), [Common Sense Census 2025](https://about.commonsensemedia.org/research/the-2025-common-sense-census-media-use-by-kids-zero-to-eight)).
- **Cha mẹ kiểm soát:** mọi màn hình cài đặt, mua hàng, link ra ngoài, mời bạn đều qua **parental gate** (PIN/OTP/passkey; tránh chỉ dùng câu hỏi toán đơn giản nếu cần chứng minh người lớn). Lưu ý Apple nói rõ parental gate **không thay thế** parental consent theo luật privacy ([Apple 1.3/5.1.4](https://developer.apple.com/app-store/review/guidelines/)).

### 2.4. Nguyên tắc “safe spooky”

- **Mặc định Spooky = 0:** chỉ lễ hội, đèn lồng, bí ngô, dơi, ma **thân thiện/hài hước**; phụ huynh có thể bật mức 1–2.
- **Nhân vật:** khuôn mặt rõ biểu cảm, thân thiện; ma/quái “nhút nhát, hay quên, thích ăn kẹo”; phù thủy tốt bụng; không nhân vật đe dọa trẻ em.
- **Không có:** máu, xác chết, mồ mả, vũ khí, thương tích, bạo lực, jump scare, âm thanh đột ngột/gắt, bóng tối không lối thoát, bị bỏ rơi/lạc, nghi thức huyền bí thật, biến dạng cơ thể gây ám ảnh, nội dung “occult” thật.
- **Kiểm soát trẻ:** trẻ chọn quan sát/tham gia từng bước; có nút “đèn sáng/tắt spooky”; không ép trẻ “phải can đảm”; cảnh báo trước nếu có yếu tố hơi tối; luôn có nhân vật người lớn/ánh sáng an toàn.
- **Văn hóa:** không trộn Tết với Halloween/Day of the Dead; không biến nghi thức thiêng thành trò chơi ăn điểm; lễ hội Việt Nam (Tết, Trung Thu) nên được làm đúng và có reviewer văn hóa.
- Nguồn: [PBS KIDS – Make Halloween Fun, Not Frightening](https://www.pbs.org/parents/thrive/scare-free-halloween-fun), [Zero to Three – Responding to toddlers’ fears](https://www.zerotothree.org/resource/nothing-to-fear-but-fear-itself-responding-to-toddlers-fears/), nghiên cứu Cantor về nỗi sợ mối đe dọa giả tưởng ở trẻ nhỏ (tóm tắt qua [ResearchGate](https://www.researchgate.net/publication/240515532_The_effects_of_two_reality_explanations_on_children's_reactions_to_a_frightening_movie_scene)).

### 2.5. Mô hình kinh doanh đề xuất

- **Không quảng cáo, không behavioral tracking, không IAP cho trẻ.**
- Đề xuất: **free demo/web core + một lần mua pack nội dung** hoặc **subscription dành cho phụ huynh** minh bạch, hủy dễ, không auto-renew mặc định; giá Việt Nam nên thấp hơn mặt bằng $6,99–$12,99/tháng của các app quốc tế.
- Thị trường cho thấy mô hình **ad-free/subscription** thắng thế ở phân khúc trẻ nhỏ: Toca Boca World free + IAP pack $0,49–$4,99, không third-party ads, không chat/người lạ; Sago Mini World subscription $7,99/tháng hoặc $29,99–$59,99/năm; Pok Pok subscription $6,99–$12,99/tháng, $45,99–$79,99/năm, lifetime $89,99, thiết kế **wordless** (không cần đọc), không ads; Khan Academy Kids miễn phí hoàn toàn. Naavik nhận xét ARPDAU ngành chỉ ~$0,03, phụ huynh là gatekeeper tới 5–6 tuổi, và subscription là hướng bền vững ([Toca Boca World](https://apps.apple.com/us/app/toca-boca-world/id1208138685), [Sago Mini World](https://apps.apple.com/us/app/sago-mini-world-kids-games/id874425722), [Pok Pok](https://apps.apple.com/us/app/pok-pok-montessori-preschool/id1550204730), [Khan Academy Kids](https://apps.apple.com/us/app/khan-academy-kids/id1378467217), [Naavik – Future of Kids Gaming](https://naavik.co/weekly-digest/the-future-of-kids-gaming/)).
- Tránh dark pattern: nghiên cứu 20 app trẻ em miễn phí thấy **mọi app** đều có ít nhất một dạng nudge/confuse/pressure; ABCmouse từng bị FTC phạt $10 triệu vì auto-renewal và hủy khó ([arXiv:2512.17819](https://arxiv.org/abs/2512.17819), [FTC – ABCmouse](https://www.ftc.gov/news-events/news/press-releases/2020/09/childrens-online-learning-program-abcmouse-pay-10-million-settle-ftc-charges-illegal-marketing)).

---

## 3. Findings theo track

### 3.1. Trẻ em, accessibility và thị trường

- **Học qua chơi có hướng dẫn (guided play)** hiệu quả hơn free play thuần cho mục tiêu học; discovery thuần có thể không đủ. Một thí nghiệm nhỏ 93 trẻ 4–5 tuổi về nổi/chìm cho thấy explicit instruction xen thực hành tốt hơn discovery; mẫu nhỏ nên không suy rộng, nhưng đủ để thiết kế **guided discovery + giải thích ngắn + chuyển giao** ([Child Encyclopedia](https://www.child-encyclopedia.com/play-based-learning/according-experts/how-guided-play-promotes-early-childhood-learning), [PMC11684770](https://pmc.ncbi.nlm.nih.gov/articles/PMC11684770/)).
- **Phụ huynh cùng chơi** là yếu tố trung tâm; chỉ ~25% phụ huynh báo cáo có co-engage khi trẻ dùng tablet (Zero to Three). Vì vậy game cần **mời gọi co-play** bằng vai trò rõ ràng, câu hỏi mở, thẻ gợi ý.
- **Không nên cho trẻ 4–8 chat/UGC mở:** COPPA, Google Play Families và các vụ kiện Roblox đều cho thấy rủi ro chat/định danh xuyên game với trẻ nhỏ là rất cao; thiết kế an toàn là **không chat tự do, không stranger contact** ([FTC COPPA](https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa), [Google Play Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)).
- **Thị trường — bảng tóm tắt:**

| Sản phẩm | Mô hình | Điểm đáng học | Khoảng trống |
|---|---|---|---|
| **Khan Academy Kids** | Miễn phí 100%, 2–8 tuổi, không ads/subscription, offline | Niềm tin phi lợi nhuận, nội dung rộng, miễn phí | Không phải game khám phá khoa học chuyên sâu; không co-op |
| **Toca Boca World** | Free + IAP pack $0,49–$4,99; không third-party ads; không chat/người lạ | Open-ended, thương hiệu mạnh, an toàn; Spin Master Digital Games ~$53,4M (+15,8% Q4/2025), ~60M MAU | ARPDAU thấp (~$0,03); không phải khoa học/văn hóa có chiều sâu |
| **Sago Mini World / Piknik** | Subscription $7,99/tháng, $29,99–$59,99/năm; COPPA/kidSAFE, offline | Mô hình subscription quen với phụ huynh mầm non; không ads | Nội dung chủ yếu open-ended cho tuổi nhỏ hơn |
| **Pok Pok** | Subscription $6,99–$12,99/tháng, $45,99–$79,99/năm, lifetime $89,99; wordless; không ads; Apple Design Award | Thiết kế **không cần đọc** cho pre-reader, rất gần với triết lý đề xuất | Không có co-op an toàn, ít nội dung khoa học/văn hóa Việt |
| **PBS Kids / NASA Kids / NatGeo / Tinybop** | Free/freemium, thương hiệu giáo dục | Niềm tin, nội dung khoa học | Co-op hạn chế; cá nhân hóa/tiếng Việt hạn chế |

- **Khoảng trống:** gần như không có sản phẩm nào làm tốt đồng thời **khoa học + văn hóa Việt/đa văn hóa + parent co-play + co-op an toàn cho trẻ 4–6**. Đây là cơ hội định vị, nhưng cũng là thách thức vì phụ huynh đặt niềm tin rất cao.
- **Việt Nam:** ~79,8 triệu người dùng internet, 127 triệu kết nối di động (DataReportal 2025) — mobile-first, độ nhạy giá cao; các sản phẩm nội địa như Monkey Junior, Vkids, KidsUP tồn tại nhưng số liệu/định giá chưa xác minh trong phiên này. Thị trường game mobile VN 2025 ước ~$825M (nguồn GameGeek/PocketGamer, thứ cấp) cho thấy hạ tầng phân phối mạnh nhưng không đảm bảo thị trường edutainment cho trẻ.

### 3.2. Học tập, nội dung và độ chính xác khoa học

- **Khung học:** vòng lặp **Wonder → Predict → Test → Explain → Transfer**; mỗi hoạt động 5–8 phút, 1 khái niệm; phản hồi tức thì; voice-over 5–8 giây; không timer/fail; gợi ý 3 tầng; thẻ phụ huynh; chuyển giao ra đời thực (bồn tắm, đèn bàn, ly nước, sân nhà).
- **Thang độ khó 4 bậc xoắn ốc:** (1) Chạm–thấy; (2) Chọn–so; (3) Một ràng buộc; (4) Thiết kế–chuyển giao. Khó hơn = nhiều bước hơn, ít gợi ý hơn, bối cảnh mới — **không phải nhanh hơn hay trừu tượng hơn**.
- **Khoa học phù hợp 4–6:** nổi/chìm & vật liệu, bóng/ánh sáng/màu, trạng thái vật chất (tan–đông), âm thanh/rung, cân bằng/đòn bẩy, thời tiết/mùa, cây trồng; các chủ đề điện/nam châm/vũ trụ nên để 7–8+.
- **Bẫy chính xác cần tránh:**
  - Không dạy “nặng thì chìm”: dạy **vật liệu + hình dạng + thể tích chiếm chỗ**; đất sét vo tròn chìm nhưng gấp thuyền nổi.
  - Không nói “vật nặng rơi nhanh hơn”: cùng vật, dốc hơn nhanh hơn; ma sát và hình dạng quan trọng.
  - Bóng là **vùng thiếu ánh sáng**, không phải “vật tối”; ánh sáng màu cộng (RGB: đỏ + xanh lá = vàng) **khác** pha sơn/màu bột (trừ màu).
  - Hơi nước vô hình; “khói trắng” là các giọt nước nhỏ; nước đá ↔ nước là biến đổi đảo ngược, trứng chiên thì không ([NGSS 2-PS1-4](https://www.nextgenscience.org/pe/2-ps1-4-matter-and-its-interactions)).
  - Âm thanh: tần số ↔ cao/trầm; biên độ ↔ to/nhỏ; không dạy “to = cao”.
  - Cây không “ăn đất/ăn nắng”; mây không phải “hơi nước”; mưa không phải “mây khóc”.
- **Văn hóa:** cần **free, prior and informed consent** khi dùng chất liệu văn hóa cộng đồng (UNESCO ICH); Tết có khác biệt Bắc/Trung/Nam và diaspora (bánh chưng, hoa đào/hoa mai, mâm cỗ); Halloween có lịch sử pha trộn Samhain/All Saints/All Souls và thương mại hóa tại Mỹ; không trộn các lễ hội với nhau; không để trẻ chơi nghi thức thiêng; cần reviewer văn hóa ([UNESCO](https://ich.unesco.org/en/background-of-the-ethical-principles-00867), [Vietnam Tourism – Tết](https://vietnam.travel/things-to-do/tet-vietnam-lunar-new-year/), [History.com – Halloween](https://www.history.com/articles/history-of-halloween)).
- **Quy trình 7 bước kiểm chứng:** content brief → source pack → simulation spec + anchor cases → 2 lớp duyệt độc lập (science SME + ECE; thêm cultural reviewer cho Tết) → safety review → kid-level validation (5–8 trẻ/lứa tuổi, có phụ huynh, hỏi “con làm gì/vì sao/nếu… thì sao?”) → sign-off ledger + re-review khi đổi mô phỏng/asset. **Không ghi “expert-reviewed” nếu chưa có reviewer thực sự.**

### 3.3. Stack engine: Godot 4/GDScript và Bevy/Rust

**Cập nhật quyết định:** với ưu tiên **MVP $0 + asset free + ra sản phẩm nhanh**, **Godot 4 + GDScript** được chọn cho client và simulation MVP. Bevy 0.20 vẫn được giữ làm phương án fallback nếu “Rust-first” là ràng buộc cứng hoặc nếu sau này cần một simulation core thuần Rust chạy native.

- **Godot 4 (MIT, miễn phí):**
  - Editor đầy đủ: scene, `Control` UI, `AnimationPlayer`, `TileMap`, audio, localization, debugger; export template web/desktop/Android/iOS; cộng đồng, tutorial, plugin và asset store lớn hơn Bevy.
  - **Web:** export web dùng GDScript + renderer Compatibility/WebGL2; C# không hỗ trợ web. Cần spike kích thước build, thời gian load, FPS trên thiết bị yếu, threading/COOP-COEP; PWA manifest/service worker phải bổ sung quanh bản web export.
  - **Simulation:** physics, render, audio chạy trong engine C++; GDScript chủ yếu điều phối. Với 5 module MVP (vài chục vật thể, mô hình hiện tượng như nổi/chìm, bóng/ánh sáng, tan–đông, âm thanh, cân bằng), GDScript đủ tốt. Giới hạn: hàng nghìn hạt/fluid/chemistry solver, tight loop nặng, hoặc determinism xuyên nền tảng → nên dùng shader/GPU, Rust native GDExtension, hoặc server authoritative sau này.
  - **Không nên mặc định Godot physics là deterministic xuyên nền tảng.** Nếu cần replay/hash/co-op đồng bộ chặt, viết custom fixed-step rules trong simulation core thuần hoặc để server quyết định.
  - **Mobile/console:** export template chính thức, trưởng thành hơn Bevy; console có đường qua W4/Godot (2027+), vẫn cần đối tác và ngân sách riêng.
  - **Rust + Godot:** `godot-rust` GDExtension chạy native (desktop/Android/iOS) nhưng **web export đang experimental** (nightly Rust, Emscripten, threading, panic abort, giới hạn một extension/WASM). Vì vậy **không đưa Rust GDExtension vào web MVP**; chỉ dùng cho native/heavy simulation sau khi profiling chứng minh cần.
- **Bevy 0.20.1** phát hành 28/10/2026 (0.20.0 ngày 8/10/2026); chu kỳ phát hành ~3 tháng, mỗi bản có migration guide → **breaking change là chi phí thường trực**. Bevy 0.20 có sprite material/2D extended material, WESL shader, Feathers UI (list, dropdown, tab), nén texture/mipmap; **chưa có editor chính thức hoàn chỉnh**; physics không built-in. License MIT/Apache-2.0 ([Bevy 0.20](https://bevy.org/news/bevy-0-20/), [Bevy releases](https://github.com/bevyengine/bevy/releases)).
- **Web:**
  - Caniuse tại thời điểm truy cập: WASM ~97,35%, WebGL2 ~97,26%, WebGPU ~88,46%. WebGPU có trong Safari 26/iOS 26+/iPadOS 26+ (OS-gated), Chrome/Edge 113+, Firefox một phần; máy cũ không lên OS 26 sẽ không có WebGPU ([caniuse WebGPU](https://caniuse.com/webgpu), [caniuse WebGL2](https://caniuse.com/webgl2), [WebKit Safari 26](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)).
  - **Bevy vẫn phải chọn WebGL2 hoặc WebGPU khi build**, chưa hỗ trợ cả hai trong cùng một file WASM; issue [#13168](https://github.com/bevyengine/bevy/issues/13168) vẫn mở và maintainer bình luận khả năng làm rất thấp vì muốn giảm WebGL2 trong core. → **WebGL2 là build chính**, WebGPU là build optional cho thiết bị hiện đại.
  - PWA cần HTTPS + manifest + **service worker tự viết** để cache WASM/JS/asset; trên iOS, script-writable storage có thể bị xóa sau 7 ngày Safari không tương tác (Home Screen web app không tính theo đồng hồ Safari) → cần **persistent storage** và fallback save ([MDN PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [WebKit storage](https://webkit.org/blog/14403/updates-to-storage-policy/)).
  - Audio cần **user gesture** (màn hình “chạm để bắt đầu”); touch đa điểm có trong Bevy nhưng web nên chuẩn hóa pointer events; **WASM size/RAM/load/FPS trên mobile browser chưa có số liệu chính thức 2026** → spike bắt buộc. Chiến lược tối ưu: `opt-level="s"`, strip, `wasm-opt -Os`, Brotli, lazy-load asset.
- **Mobile:**
  - Native Bevy Android cần SDK/JDK 21/NDK/`cargo-ndk`/Gradle; iOS cần Rust targets + Xcode; Bevy chưa có API safe area ([issue #23003](https://github.com/bevyengine/bevy/issues/23003)); mobile vẫn mang tính community-driven, chưa production-ready toàn diện.
  - Wrapper Capacitor/Tauri 2 có thể lên store nhanh nhưng là WebView, hiệu năng khó đoán, dễ vướng Apple 4.2 (repackaged website)/4.7 (mini app) và Google Play Families cấm app chỉ là webview. → **Không dùng wrapper làm kế hoạch chính**; ưu tiên web PWA, sau đó Android native nếu web đạt gate.
  - Phí: Apple $99/năm + Google Play $25 một lần = **$124** ngay năm đầu; nếu chỉ Google Play $25 thì vẫn trong $100. Việc kiểm thử kín cho tài khoản Google Play cá nhân mới (12 tester/14 ngày) cần xác nhận khi đăng ký.
- **Console:** Bevy không hỗ trợ console; wgpu không có backend console; cần license nhà sản xuất, NDA, dev kit, certification. Godot Foundation nhận donation công nghệ port console từ W4 Games ngày 4/12/2026 (PS5/Xbox Series, Switch đang làm, rollout 2027, miễn phí cho developer được cấp phép) nhưng **GDExtension trên console chưa được xác minh**. → **Console ngoài MVP** ([Bevy issue #8161](https://github.com/bevyengine/bevy/issues/8161), [Godot/W4](https://godotengine.org/article/godot-foundation-receives-donation-of-console-porting-technology-from-w4-games/)).
- **Physics & mô phỏng:**
  - `bevy_rapier2d` 0.37.0 + Rapier2D 0.36.1 hỗ trợ Bevy 0.20; **Rapier có tài liệu determinism** (`enhanced-determinism`, tránh dùng chung `simd8`, cần IEEE 754 + toán deterministic; WASM đủ điều kiện) → phù hợp cho mô phỏng lõi có replay/hash test ([Rapier determinism](https://rapier.rs/docs/user_guides/rust/determinism/)).
  - Avian 0.8 cũng hỗ trợ Bevy 0.20, ECS-native, MIT/Apache, có body/collider/joint/CCD/raycast; **không thấy cam kết determinism trong README** — dùng nếu ưu tiên tích hợp ECS/hiệu năng và chấp nhận server-authoritative thay vì cần deterministic lockstep ([Avian](https://github.com/Jondolf/avian)).
  - `salva2d` (chất lỏng hạt) và `bevy_hanabi` (hạt GPU) tồn tại nhưng **chưa xác minh WASM/mobile**; nên có fallback sprite particle. Mô phỏng nên ở mức **luật rời rạc + bảng dữ liệu + seed**, không cần CFD/hóa học phân tử.
- **Animation/UI/l10n/data:**
  - Spine Professional $379 (vượt budget), Rive editor free có splash, runtime MIT nhưng **không có runtime Rust chính thức**; `rusty_spine`/`bevy_spine` cập nhật cuối 2024, khó tin cậy với Bevy 0.20. → Ưu tiên **frame-based/cutout + `bevy_tweening` + sprite atlas**.
  - Bevy Feathers đủ dùng cho UI cơ bản; AccessKit tích hợp nhưng adapter chủ yếu desktop, chưa có API screen-reader chính thức cho web/mobile. → Với web, dùng **DOM overlay cho menu/parent gate/accessibility** nếu cần; phần gameplay vẫn là canvas Bevy. Dùng **Fluent/fluent-rs + `bevy_fluent`** cho đa ngôn ngữ; RON/JSON + serde; `bevy_persistent` cho save; chưa có cloud sync.
  - **Networking:** `lightyear` 0.31 (Bevy 0.20, server-authoritative, WASM qua WebTransport, MIT/Apache); `bevy_replicon` là replication thuần túy; `axum` có WebSocket; `renet` không có browser transport; `workers-rs` hỗ trợ Durable Objects + SQLite nhưng còn “rough edges”, không có Tokio, docs chưa thấy API hibernation.
- **Đánh giá engine:** **Godot 4 + GDScript được chọn cho MVP $0** vì editor/UI/animation/export và tốc độ sản xuất; **Bevy 0.20 là lựa chọn mặc định nếu Rust-first/web-first là ràng buộc cứng**, nhưng chậm hơn, thiếu editor/UI/mobile và churn API. `macroquad` 0.4.16 hợp prototype 2D nhỏ, compile nhanh, web tốt, nhưng thiếu ECS/UI/physics sinh thái; Fyrox 1.0.1 có editor nhưng ít bằng chứng web/mobile; `godot-rust` 0.5.6 có editor/export mạnh nhưng **WASM experimental** (nightly, Emscripten, threading, panic abort, giới hạn một extension/WASM) ([godot-rust export web](https://godot-rust.github.io/book/toolchain/export-web.html)) — không dùng cho web MVP; custom `wgpu` quá tốn cho đội nhỏ.

### 3.4. Online co-op an toàn và hạ tầng

- **Topology:** với trẻ 4+ và nhóm 2–4 người, **server authoritative** an toàn nhất: server giữ state, lọc mọi message, không lộ IP giữa các trẻ, không phụ thuộc máy host, hỗ trợ reconnect. P2P WebRTC có thể để lộ IP (RFC 8828: mode mặc định vẫn gửi private IP/public IP; chỉ relay-only mới che), cộng NAT/firewall và host rời là game dừng ([RFC 8828](https://datatracker.ietf.org/doc/html/rfc8828)).
- **Transport:** WebSocket/TLS (WSS 443) đi xuyên NAT/proxy tốt, có ở mọi browser, đủ cho turn-based/low-frequency. WebTransport có stream + datagram nhưng mới Baseline “newly available” từ 03/2026, caniuse ~92,14%, Chrome Android mới từ 159, iOS Safari 26.4+ → chưa đủ phổ cập cho MVP. WebRTC DataChannel chỉ khi thật cần real-time và **bắt buộc relay-only**. `axum` + Tokio (WebSocket feature) là lựa chọn đơn giản, ổn định cho room server; `lightyear`/`wtransport` để sau ([MDN WebTransport](https://developer.mozilla.org/en-US/docs/Web/API/WebTransport), [canIUse WebTransport](https://caniuse.com/webtransport), [axum ws](https://docs.rs/axum/latest/axum/extract/ws/index.html)).
- **Lộ trình co-op đề xuất:**
  - **MVP/Phase 1:** **same-device parent co-play** + **async challenge bằng invite code** (mỗi gia đình chơi lượt của mình, kết quả ghép lại sau) — không phòng live, không kênh liên lạc với người ngoài. Cách này kiểm chứng nhu cầu “chơi cùng nhau” mà không mở bề mặt grooming và gần như $0. Vẫn cần luật sư xác nhận nếu có trao đổi dữ liệu online.
  - **Phase 4B (khi có nhu cầu + pháp lý sạch):** phòng **turn-based, invite-only, 2–4 người**, phụ huynh là host, **WSS tới Rust `axum`/Tokio room server**. Mỗi phòng là actor ≤4 slot, allowlist message ID, rate limit, snapshot + sequence number, join/rejoin token TTL, reconnect 60–120 giây, host pause/kick/lock, drop-in chỉ giữa turn. **Không dùng WebRTC/P2P/WebTransport trong MVP này.**
  - **Phase 4D (real-time):** chỉ khi Phase 4B chứng minh nhu cầu; dùng WebTransport (`wtransport`/`lightyear`) hoặc WebRTC qua Cloudflare TURN/LiveKit, luôn relay-only; giữ transport abstraction từ đầu.
- **Yêu cầu an toàn bắt buộc (must):**
  - **Invite-only:** không public room list, không user search, không random matchmaking, không DM/1–1; mã mời xoay vòng, TTL ngắn, host duyệt, parent duyệt friend/invite.
  - **Không free chat/voice/ảnh/link:** chỉ preset message + emoji do server định nghĩa (allowlist enum); mọi message hiển thị cho cả nhóm; rate limit/cooldown; không render HTML từ tên; không micro/camera.
  - **Kiểm soát hành vi:** block, report, rời phòng, host mute/kick/pause; phụ huynh xem “ai đã chơi cùng con” và lịch sử phiên tối giản; báo cáo có người xử lý; không currency/trading/purchase trong phòng.
  - **Không PII trẻ:** tên hiển thị sinh tự động (ví dụ “Otter Xanh 27”), avatar có sẵn; không ngày sinh/email trẻ/danh bạ/vị trí/ảnh/voice; không ads/analytics SDK; không AAID; IP không hiển thị cho người chơi khác.
  - **Parent gate ≠ consent:** nếu thu thập personal info của trẻ phải có **verifiable parental consent (VPC)** trước khi thu thập; COPPA child-directed không cho lấy age screen để chặn trẻ; thiết kế MVP không tạo child account để tránh trigger.
  - **Session time:** phiên ngắn 20–30 phút, phụ huynh đặt daily cap, kết thúc nhẹ nhàng; không streak/FOMO/nudge; tham chiếu WHO ≤1 giờ/ngày cho 2–4 tuổi.
  - **Bảo mật:** WSS/TLS, token ký ngắn hạn, join code đủ entropy + chống brute force, server authoritative (không tin client), idempotency/anti-replay, CSP, validate enum, log đã scrub PII, dependency audit.
  - Bài học FTC vụ Epic Games ($520M, voice/text bật mặc định cho trẻ) cho thấy mọi kênh liên lạc phải **off by default** ([FTC – Epic](https://www.ftc.gov/news-events/news/press-releases/2022/12/fortnite-video-game-maker-epic-games-pay-more-half-billion-dollars-over-ftc-allegations)).
- **Hạ tầng & free tier (18/12/2026):**

| Dịch vụ | Free tier | Ghi chú |
|---|---|---|
| **Cloudflare Pages** | 500 build/tháng, 1 concurrent, 20.000 file/site, 25 MiB/file, 100 custom domain | Lựa chọn tốt cho static/WASM; có thể dùng `pages.dev` khỏi mua domain |
| **Cloudflare Workers** | 100.000 request/ngày, 10 ms CPU/HTTP request, 128 MB RAM, 50 subrequests | Vượt free là lỗi, không tự bill; paid từ $5/tháng |
| **Cloudflare Durable Objects** | 100k request/ngày, 13.000 GB-s/ngày, 5M row read/ngày, 100k row write/ngày, 5 GB, **chỉ SQLite** | WebSocket đến tính tỷ lệ 20:1; hibernation không tính duration; paid $5/tháng min |
| **Cloudflare TURN/Realtime** | **1.000 GB egress/tháng** (dùng chung SFU+TURN); STUN free unlimited | Vượt $0,05/GB; credential TTL ≤48h; relay IPv4-only; không RFC 6062 |
| **LiveKit Cloud** | Build $0: **5.000 WebRTC participant minutes/tháng, 50 GB downstream**, 100 concurrent | Ship từ $50/tháng; phù hợp Phase 4D nếu cần relay/SFU |
| **Supabase** | 500 MB DB, 50k MAU, 1 GB storage, 5 GB egress, 2 project | **Project bị pause sau 1 tuần không hoạt động**; Pro $25/tháng |
| **Fly.io** | Free $1 credit (không cần card) / $5 usage/tháng khi thêm card; 256 MB $2,19/tháng, 512 MB $3,69/tháng | Hợp Phase 4B room server; egress $0,02/GB NA/EU |
| **Railway** | Free $5 usage credit/tháng (1 vCPU/0,5 GB); Hobby $5/tháng | Tính theo giây |
| **Render** | Web free 512 MB, 750 giờ/tháng; **spin down sau 15 phút, cold start ~1 phút** | Không hợp real-time; Postgres free hết hạn 30 ngày |
| **Metered TURN** | 500 MB/tháng | Growth $99/tháng/150 GB; $0,40/GB |
| **Twilio TURN** | STUN free | TURN $0,40/GB (US/EU), $0,60 APAC, $0,80 Sydney/São Paulo |
| **PocketBase** | MIT, 1 binary, SQLite, realtime, auth, admin UI | Tự host; pre-1.0 |
| **PeerJS Cloud** | Signaling miễn phí | Chỉ signaling; không xác minh SLA/TURN |

- **Chi phí đề xuất:** Phase 1 **$0**; Phase 4B Fly/Railway **$0–60/năm** + domain **$10–15**; Phase 4D dùng Cloudflare 1 TB free hoặc LiveKit 5k phút free; vượt thì Twilio/Cloudflare trả theo GB. Tổng dưới $100 cho năm đầu ở quy mô nhỏ, chưa gồm pháp lý.

### 3.5. Pháp lý, privacy và tuân thủ

> **Đây là rủi ro lớn nhất của dự án, đặc biệt nếu phát hành công khai tại Việt Nam.** Đây là nghiên cứu, không phải tư vấn pháp lý; cần luật sư Việt Nam và (nếu nhắm quốc tế) counsel EU/US.

**a) Việt Nam — game online (Nghị định 147/2024/NĐ-CP, hiệu lực 25/12/2024):**
- Phân loại:
  - **G1:** nhiều người chơi tương tác qua server của doanh nghiệp → **giấy phép cung cấp dịch vụ G1 + quyết định phát hành game** (Bộ VHTTDL/ABEI; khoảng 20 ngày + 20 ngày).
  - **G2:** người chơi tương tác với server của doanh nghiệp (không nhất thiết với nhau) → **giấy chứng nhận** + xác nhận thông báo phát hành.
  - **G3:** nhiều người chơi tương tác nhưng **không qua server của doanh nghiệp** (P2P/third-party) → **giấy chứng nhận**.
  - **G4:** game tải về, offline, không tương tác → **giấy chứng nhận**.
- **Doanh nghiệp nước ngoài:** muốn cung cấp game hợp pháp cho người dùng Việt Nam phải **thành lập doanh nghiệp tại Việt Nam hoặc qua publisher Việt Nam**; nguồn game.gov.vn nêu yêu cầu doanh nghiệp VN và trần **49% vốn điều lệ** theo cam kết WTO; cần tối thiểu **1 server tại Việt Nam**, lưu dữ liệu người chơi theo quy định ([game.gov.vn – Decree 147](https://game.gov.vn/tin-tuc/current-regulations-on-online-video-games-government-decree-1472024nd-cp-on-the-management-provision-and-use-of-internet-services-and-cyber-information-decree-147-38n3), [Tilleke – Decree 147](https://www.tilleke.com/insights/a-closer-look-at-vietnams-decree-147-on-internet-services-and-online-information/), [BLawyers – G1](https://www.blawyersvn.com/03-notes-on-the-business-of-g1-video-games-under-vietnamese-law-from-the-beginning-of-2025/)).
- **Tài khoản & giới hạn tuổi:** xác thực số điện thoại VN; người dưới 16 tuổi do cha mẹ/người giám hộ đăng ký bằng thông tin của họ; người dưới 18 tuổi tối đa **60 phút/game/ngày** và **180 phút/ngày** tổng các game; cảnh báo sức khỏe mỗi **30 phút**; nhãn tuổi **0+/12+/16+/18+**; cấm nội dung bạo lực, cờ bạc, khiêu dâm, chất gây nghiện, pháo…; ảo vật không quy đổi tiền mặt/trading; báo cáo định kỳ, báo trước 90 ngày khi ngừng dịch vụ.
- **Hệ quả:** một web/PWA game, kể cả không có store, vẫn có thể bị coi là “online game” nếu cung cấp tại Việt Nam; **chưa có kết luận tự động miễn trừ cho web**. Online co-op qua central server có thể rơi vào G1 (nặng nhất); P2P có thể rơi vào G3 nhưng vẫn cần giấy chứng nhận và doanh nghiệp/publisher. **Ngân sách $100 không đủ cho local entity + license + luật sư.** Khuyến nghị: chỉ prototype/playtest gia đình riêng tư khi chưa có tư vấn; **không phát hành công khai/online tại VN trước khi có luật sư**; nếu muốn thử web toàn cầu, vẫn phải xem xét geo-block Việt Nam và nghĩa vụ pháp lý.
- **Dự thảo 2026** (chưa xác minh trạng thái ban hành) có đề xuất dưới 16 tuổi tối đa 60 phút/ngày, tự ngắt, xác thực chặt hơn — cần theo dõi.

**b) Việt Nam — dữ liệu cá nhân (PDPL 91/2025/QH15 + Nghị định 356/2025/NĐ-CP, hiệu lực 1/1/2026):**
- Áp dụng cả tổ chức nước ngoài xử lý dữ liệu người dùng tại Việt Nam; consent rõ ràng theo từng mục đích, im lặng không phải đồng ý, lưu bằng chứng, có cơ chế rút.
- Trẻ em: người đại diện pháp luật thực hiện quyền của trẻ; trẻ từ 7 tuổi, công bố/tiết lộ đời sống riêng tư, bí mật cá nhân cần **đồng ý của cả trẻ và người đại diện**; trẻ em là nhóm cần bảo vệ tăng cường ([Law 91/2025](https://english.luatvietnam.vn/dan-su/law-on-personal-data-protection-law-no-91-2025-qh15-405135-d1.html), [Tilleke](https://www.tilleke.com/insights/vietnams-new-personal-data-protection-law-a-closer-look/)).
- DPIA nộp trong **60 ngày** từ khi bắt đầu xử lý; TIA xuyên biên giới trong 60 ngày từ lần chuyển đầu; cập nhật 6 tháng hoặc khi thay đổi; breach thông báo cơ quan chức năng trong **72 giờ** với trường hợp gây tổn hại; phạt tối đa **3 tỷ đồng** cho vi phạm thông thường, **5% doanh thu năm trước** cho vi phạm chuyển dữ liệu xuyên biên giới, **10 lần lợi nhuận bất chính** khi mua bán dữ liệu; Nghị định 330/2026 có xử phạt riêng cho dữ liệu trẻ em ([Law 91/2025](https://english.luatvietnam.vn/dan-su/law-on-personal-data-protection-law-no-91-2025-qh15-405135-d1.html), [EY Decree 330/2026](https://www.ey.com/en_vn/technical/tax/tax-and-law-updates/legal-alert-decree-330-2026-nd-cp-providing-sanctions-for-personal-data-protection-law-violations)).
- **Hệ quả:** thiết kế **local-first, không PII trẻ, không tài khoản trẻ** là cách giảm rủi ro mạnh nhất; nếu có online co-op dùng username/voice/avatar, phải rà soát nghĩa vụ đồng ý kép từ 7 tuổi và DPIA/TIA.

**c) Hoa Kỳ — COPPA:**
- Áp dụng cho website/dịch vụ hướng tới trẻ dưới 13 hoặc có “actual knowledge”; operator chịu trách nhiệm cả với SDK bên thứ ba.
- Bản sửa đổi 2025: công bố 22/4/2025, hiệu lực 23/6/2025, **tuân thủ đầy đủ từ 22/4/2026**; bổ sung biometric identifiers/giấy tờ định danh; **VPC riêng** trước khi tiết lộ dữ liệu trẻ cho targeted advertising; cấm ép tham gia; giới hạn retention, buộc **written retention policy**; **written security program** và đánh giá thường niên; bổ sung phương thức VPC (knowledge-based auth, thẻ thanh toán có thông báo, đối chiếu giấy tờ/khuôn mặt, SMS kèm xác nhận); mức phạt dân sự tối đa **$53.088/vi phạm** ([FTC final rule](https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-finalizes-changes-childrens-privacy-rule-limiting-companies-ability-monetize-kids-data), [Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule), [Legal500 analysis](https://www.legal500.com/intelligence/united-states/privacy/coppas-amended-rule-is-now-in-full-effect-what-operators-need-to-know)).
- Policy statement 25/2/2026: enforcement discretion cho dịch vụ general/mixed-audience chỉ thu thập dữ liệu để age verification nếu đủ 6 điều kiện — **không phải luật/safe harbor**, có thể thay đổi ([FTC](https://www.ftc.gov/news-events/news/press-releases/2026/02/ftc-issues-coppa-policy-statement-incentivize-use-age-verification-technologies-protect-children)).
- **Hệ quả:** không thu thập gì trước age screen; parent-controlled account; VPC + direct notice trước khi thu thập; rà soát cả analytics/crash SDK vì persistent identifier có thể là personal information; tránh ads/behavioral tracking.

**d) EU / UK:**
- GDPR Art. 8: tuổi đồng ý cho information society services mặc định 16, quốc gia thành viên có thể hạ xuống 13–15; năm 2026 vẫn phân mảnh → phải kiểm tra từng nước; parental consent cần “reasonable efforts” xác minh; ngôn ngữ rõ ràng, trẻ em hiểu được ([EU Commission](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/legal-grounds-processing-data/are-there-any-specific-safeguards-data-about-children_en), [GDPR Art 8](https://gdpr-info.eu/art-8-gdpr/)).
- UK Children’s Code (AADC): 15 standards — best interests, high privacy defaults, data minimisation, profiling off by default, age-appropriate design; ICO tiếp tục age assurance/Children’s Code strategy 2026. UK Online Safety Act: children’s safety duties/codes có hiệu lực 25/7/2025; age assurance khi cần ([ICO](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/), [Ofcom](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/statement-protecting-children-from-harms-online)).
- EU DSA Art. 28 bảo vệ minors, cấm quảng cáo dựa trên profiling khi biết người dùng là trẻ; EU KIDS Act và Digital Fairness Act mới là **đề xuất** (2026), cần theo dõi, chưa phải luật hiện hành ([DSA guidelines](https://www.algoodbody.com/files/uploads/news_insights_pub/Protection_of_minors_on_online_platforms_DSA_Guidelines.pdf), [EU KIDS Act](https://better-internet-for-kids.europa.eu/en/news/eu-kids-act-gradual-path-social-media-safety-design-all), [Digital Fairness Act](https://www.europarl.europa.eu/legislative-train/theme-a-new-plan-for-europe-s-sustainable-prosperity-and-competitiveness/file-digital-fairness-act)).

**e) Apple / Google và xếp hạng tuổi:**
- **Apple Kids Category 1.3 & 5.1.4:** cấm gửi PII/device info cho bên thứ ba; **không third-party analytics/ads** (ngoại lệ rất hẹp); link ra ngoài/mua hàng/distraction phải qua parental gate; cần privacy policy; UGC phải có filter/report/block/contact; cấm random/anonymous chat; account creation phải có account deletion. Parental gate **không đồng nghĩa** parental consent ([Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)).
- **Google Play Families:** khai báo target audience; chỉ dùng **Families Self-Certified Ads SDKs**; không interest-based ads/remarketing; app chỉ trẻ không truyền AAID/SIM/BSSID/MAC/IMEI/location/phone; social features cần “adult action”, cảnh báo an toàn, adult controls; app chat ẩn danh/người lạ không được nhắm trẻ; Data Safety + IARC; child safety point of contact ([Google Play Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)).
- **Xếp hạng:** Việt Nam 0+/12+/16+/18+ theo Decree 147; Apple đang đổi hệ thống xếp hạng tuổi (2025–2026), Google Play dùng IARC; mục tiêu của dự án là **0+** và không có yếu tố gây sợ.

**f) Licensing:**
- Rust/Bevy thường MIT/Apache-2.0; giữ LICENSE/NOTICE, dùng `cargo-license`/SPDX.
- Asset: ưu tiên **CC0** (Kenney CC0, dùng thương mại không cần attribution); CC-BY phải credit; tránh CC-BY-NC/ND/SA nếu chưa hiểu; Freesound phải lọc CC0/CC-BY, tránh Sampling+; OpenGameArt/itch.io kiểm tra từng file; font OFL giữ copyright/license text, không bán font riêng lẻ ([Kenney](https://kenney.nl/support), [Freesound FAQ](https://freesound.org/help/faq/), [OFL FAQ](https://openfontlicense.org/ofl-faq/)).
- AI assets: bản quyền output thuần AI chưa chắc chắn; Steam yêu cầu khai báo AI pre-generated/live-generated; Apple 5.1.2(i) yêu cầu công khai chia sẻ dữ liệu với third-party AI và xin phép; Google Play có yêu cầu safeguards/AI content. Lưu provenance (prompt/tool/phiên bản) nếu dùng.

### 3.6. Ngân sách, asset, audio và dịch vụ

**Chi phí thực tế/ẩn:**

| Hạng mục | Giá tham khảo (18/12/2026) | Ghi chú |
|---|---:|---|
| Apple Developer Program | **$99/năm** | Gần hết ngân sách $100 nếu đăng ký sớm; nonprofit/trường/cơ quan nhà nước đủ điều kiện có thể xin miễn phí |
| Google Play | **$25 một lần** | Tài khoản cá nhân cần xác minh và có thể cần closed test 12 tester/14 ngày (xác nhận khi đăng ký) |
| Steam Direct | $100/sản phẩm | Nếu sau này lên PC; chờ 21 ngày, coming soon tối thiểu 2 tuần |
| Apple + Google | **$124** | Đã vượt $100 ngay năm đầu → **web-first** |
| Domain .com | ~$11–15/năm | Cloudflare Registrar at-cost (giá chính xác cần kiểm tra); có thể dùng `pages.dev` free |
| Aseprite | **$19,99** một lần (đang sale $13,99 đến 4/1/2027) | Chỉ mua nếu làm pixel art nhóm/thương mại; thay bằng Krita/Inkscape/Pixelorama nếu muốn $0 |
| Google Cloud TTS | **$0** trong free tier | 40 giọng `vi-VN` (30 Chirp 3 HD, 2 Neural2, 4 Standard, 4 WaveNet); free tier 4M ký tự Standard/WaveNet hoặc 1M Neural2/Chirp 3 HD/tháng; vượt: $4–30/1M ký tự |
| Azure AI Speech | 0,5M ký tự neural/tháng free | Chỉ 2 giọng `vi-VN` neural (HoaiMy, NamMinh) |
| Amazon Polly | Không có tiếng Việt | Không dùng cho VO tiếng Việt |
| ElevenLabs | Starter **$6/tháng** (hoặc $5/tháng trả năm), 30k credits, có commercial license | Free 10k credits không có commercial license |
| XTTS-v2 | Open source nhưng **CPML non-commercial** | Không dùng cho game thương mại (cả output) |
| Asset packs | $0–30 | Kenney CC0, Freesound CC0/CC-BY, itch.io mua lẻ license rõ |
| Hosting/CDN | $0 | Cloudflare Pages Free (500 build/tháng, 20.000 file, 25 MiB/file); R2 10 GB free |
| Backend/auth | $0–5/tháng | Supabase Free (500 MB, 50k MAU, 1 GB storage, 5 GB egress, pause sau 1 tuần); Fly.io 256 MB ~$2,19/tháng; Railway $5 credit |
| Analytics/error/email | $0 | Umami self-host/Cloudflare Web Analytics; Sentry 5.000 error/tháng, 1 user; Resend 3.000 email/tháng; **tránh third-party analytics trong app Kids của Apple** |

**Phân bổ đề xuất cho web MVP (ưu tiên $0):**
- **MVP $0 tiền mặt:** Godot 4 + GDScript (miễn phí), asset CC0/free (Kenney, Freesound CC0/CC-BY, Google Fonts OFL, Krita/Inkscape/Blender), Google Cloud TTS free tier, Cloudflare Pages/`pages.dev` free, không mua store/plugin/asset/analytics. **Không tiêu $100 trong MVP trừ khi thực sự cần.**
- **Nếu cần nâng cấp sau (trong trần $100):** domain ~$11–15 + Aseprite optional $20 + asset/TTS tùy chọn $0–30 + **dự phòng $35–60** = **≤ $100**; hosting $0; không mua Apple/Google trước khi validate. TTS tiếng Việt MVP vài chục nghìn ký tự có thể **$0** với Google Cloud TTS free tier; nếu cần giọng biểu cảm hơn, thử ElevenLabs Starter 1–2 tháng ($6–12).
- **Không nên chi:** Apple/Google trước khi validate, console dev kit, analytics/email trả phí, stock subscription, template UI trả phí, AI subscription có điều khoản thương mại mơ hồ, thuê luật sư review toàn bộ khi chưa có sản phẩm.

**Thực tế:** thuê họa sĩ/voice actor ở giá thị trường cho vài chục asset/nhân vật gần như chắc chắn **vượt $100**; nếu cần custom art/voice phải có ngân sách riêng hoặc hợp tác chia sẻ/tài trợ. Không nên tuyên bố “$100 đủ cho art chi tiết + voice-over chuyên nghiệp”.

---

## 4. Quyết định và kiến trúc đề xuất

### 4.1. Decision matrix (điểm 1–5, do nghiên cứu viên chấm theo tiêu chí; cần validate bằng spike)

**Trọng số theo ưu tiên mới (MVP $0, free asset, ra sản phẩm nhanh):** time-to-MVP/$0 25%; 2D/UI/art/audio pipeline 20%; web/mobile/export 20%; stability/ecosystem 15%; Rust-first/long-term core 10%; console path 10%.

| Phương án | Điểm có trọng số | Kết luận |
|---|---:|---|
| **A. Godot 4 + GDScript (simulation core GDScript thuần)** | **~88/100** | **Chọn cho MVP**: editor/UI/animation/export nhanh, $0, asset free, 2D tốt; đánh đổi Rust không phải xương sống client |
| B. Godot 4 + godot-rust GDExtension | ~73/100 | Chỉ cân nhắc cho native/heavy simulation sau; **web export experimental**, không dùng cho web MVP |
| C. Bevy 0.20 + Rapier2D/Avian, Rust-first | ~65/100 | **Fallback nếu Rust-first là ràng buộc cứng**; chậm hơn, thiếu editor/UI/mobile, churn API |
| D. Macroquad | ~61/100 | Chỉ prototype 2D nhỏ; thiếu ecosystem/UI/physics cho tầm nhìn đầy đủ |
| E. Custom wgpu | — | **Loại**: quá tốn công cho đội nhỏ |

**Kết luận:** chọn **Godot 4 + GDScript** cho MVP; giữ **simulation core tách khỏi node** để có thể port sang Rust native sau; **Rust backend/CLI** cho co-op và kiểm chứng; chỉ chuyển sang Bevy nếu “Rust phải là xương sống client” là ràng buộc cứng.

### 4.2. Kiến trúc tham khảo: Godot shell + simulation core GDScript + Rust đúng chỗ

```text
[Content packs: JSON/Resource + claim ledger + nguồn khoa học/văn hóa]
        ↓
[Simulation core GDScript thuần: RefCounted/Resource, step(dt, state)]
  - buoyancy, shadow/light, melting/freezing, sound, balance
  - không phụ thuộc SceneTree; anchor cases; test headless
        ↓
[Godot 4 scene layer: Node2D/Control UI, AnimationPlayer, AudioStreamPlayer,
 input/touch, parent gate, accessibility, localization, save]
  + shader/Light2D/GPUParticles2D cho visual effects
        ↓ export
[Godot web export (GDScript, Compatibility/WebGL2) + PWA wrapper/service worker]
        ↓ Phase 4B (chỉ khi legal + nhu cầu)
[Godot client] ──WSS──> [Rust axum/Tokio room server: ≤4 slot, room code, snapshot+seq, no chat]
                        ├─ Fly.io/Railway hoặc Cloudflare DO (TS adapter hoặc workers-rs)
                        └─ SQLite tối giản, log scrub PII, token TTL, reconnect 60–120s

Rust optional (không nằm trong web MVP):
- CLI kiểm chứng anchor cases / lint nội dung / license ledger
- Native GDExtension cho module simulation nặng (desktop/Android/iOS) khi profiling cần
```

**Phân vai:**

| Tầng | Công nghệ | Vai trò |
|---|---|---|
| **Game shell / view** | Godot 4, GDScript | Scene, UI trẻ em, parent gate, animation, audio, touch/input, localization, save |
| **Simulation core** | GDScript thuần, tách khỏi node | `step(dt, state)`; buoyancy, shadow, melting, sound, balance; test headless; dễ port Rust sau |
| **Visual effects** | Godot shader / `Light2D` / `GPUParticles2D` | Nước, ánh sáng, hạt, bóng — phần GPU làm |
| **Physics** | Godot Physics 2D | Va chạm, joint, raycast, cân bằng, vật rơi/lăn |
| **Content** | JSON/Resource + anchor cases | Dữ liệu vật liệu, mật độ, màu, nhiệt độ, nguồn kiểm chứng |
| **Rust (tùy chọn)** | CLI tool | Kiểm tra anchor cases, lint nội dung, quản lý license/credit — **không nằm trong runtime web** |
| **Rust backend** | `axum`/Tokio (Phase 4B) | Phòng co-op turn-based, authoritative-lite, token/rate limit, không chat/voice |

**Data & save:** local profiles (avatar + tên gợi ý), `user://`/IndexedDB + persistent storage; không tài khoản trẻ; cloud sync chỉ khi có parent account + consent. **Không dùng third-party analytics/ads**; nếu cần crash/error, dùng self-host hoặc Sentry cấu hình không PII và cân nhắc Apple Kids Category (tốt nhất là không có trong bản iOS).

**Security:** Rust memory safety giúp giảm một lớp lỗi ở backend/native nhưng không thay thế security engineering: server authoritative, validate message theo allowlist, rate limit, CSP, HTTPS/WSS, token ngắn hạn, dependency/license audit, log scrub PII, backup/restore, không lưu secret trong client, không tin client. Với PWA, test offline/save fallback khi storage bị xóa.

**Các quyết định khác:**
- **Monetization:** ad-free; free demo + content pack một lần hoặc subscription phụ huynh; không IAP trẻ; không auto-renew mặc định.
- **Art pipeline:** frame-based/cutout 2D + sprite atlas + tween; CC0/free placeholder, nâng cấp sau; nhân vật/key art custom nhỏ nếu có ngân sách; tránh Spine ($379) và Rive runtime thiếu chính thức trong MVP.
- **Nền tảng:** Web PWA (Godot web export + PWA wrapper) → Android native sau khi web đạt gate → iOS sau → console ngoài phạm vi; giữ simulation core thuần để port Rust native/server sau nếu cần.
- **Khi nào chuyển simulation sang Rust:** chỉ khi profiler cho thấy vượt frame budget, cần deterministic/replay chặt, hoặc có simulation quy mô lớn (hàng nghìn hạt/fluid/chemistry); dùng chung anchor cases và interface để tránh hai bản lệch hành vi.

### 4.3. TDD & Verification Harness (first-class citizen)

**Chính sách:** áp dụng **TDD/ATDD** cho mọi phần tự động hóa được: viết acceptance test/unit test **thất bại trước** → implement tối thiểu → refactor khi green; bug fix phải có **regression test đỏ trước** khi sửa. Phần cảm tính/văn hóa/pháp lý dùng **spec-first + human gate**, không giả vờ tự động hóa 100%.

**Test pyramid cho dự án:**

| Tầng | Phạm vi | Công cụ / cách chạy | Tần suất |
|---|---|---|---|
| **L0 — Simulation core** | `step(dt, state)`, buoyancy/shadow/melting/sound/balance, anchor cases, edge cases | GDScript thuần + GUT/GdUnit4 headless; fixed-step; seed in log | Mỗi commit; nhiều test nhất |
| **L1 — Integration/content** | Scene wiring, input, save/load, pause/reset, dialogue graph reachability/endings, l10n keys, JSON schema, claim ledger, safety lexicon, asset/license manifest | GUT/GdUnit4 headless + script validator | Mỗi commit |
| **L2 — E2E UI/behavior** | Critical journeys: mở game → module → tap/kéo → hoàn thành → reset/save; parent gate; đổi ngôn ngữ; âm lượng | Godot web export + **Playwright**; **test bridge** chỉ bật ở debug/test build; fixed viewport/seed; screenshot + console errors | Mỗi PR/CI; ít test nhưng phủ luồng chính |
| **L3 — Visual/perf/a11y** | Screenshot baseline (có mask/tolerance), màn hình trắng/đen/layout tràn, FPS/load/RAM/bundle size, tap target, caption, reduce motion, flashing | Playwright screenshot + browser metrics; kiểm tra tĩnh + manual review | Mỗi PR/trước release |
| **L4 — Human/independent review** | Khoa học đúng, không đáng sợ, văn hóa Tết, child safety, pháp lý/privacy, chất lượng cốt truyện/art/fun | Checklist + evidence do agent chuẩn bị; người thật ký duyệt; reviewer subagent độc lập | Trước beta/release |

**Thành phần bắt buộc của harness:**

- **Một lệnh `verify` duy nhất:** chạy tất cả tầng tự động, xuất **JSON report + artifact dir** (log, screenshot, video/trace, JUnit XML nếu có), **exit code khác 0** nếu fail; có **traceability matrix**: requirement ID → test ID → evidence → trạng thái.
- **Deterministic test mode:** `--fixed-fps`, seed cố định, clock injectable, tắt random animation trong test; log seed/version; không phụ thuộc wall-clock.
- **Test bridge (web debug-only):** cầu JS↔Godot expose state tối giản (`screen`, `module_id`, `sim_state`, `last_error`) và nhận command; **bị loại khỏi production build**; không chứa PII.
- **Log/error scanner:** fail nếu có `SCRIPT ERROR`, `push_error`, warning bất thường — **không chỉ tin exit code** vì Godot có thể exit 0 dù có `SCRIPT ERROR` (theo thử nghiệm ziva trên 4.7.2).
- **Content validators:** JSON schema; dialogue node reachability/ending/biến story; voice/subtitle manifest; l10n key; safety lexicon; claim ledger; anchor cases; asset/license ledger.
- **Visual regression:** baseline + mask vùng động + tolerance; cập nhật baseline phải được duyệt có chủ đích, không auto-update mù.
- **Perf/a11y checks:** ngưỡng load/FPS/RAM/bundle; tap target; caption/voice; reduce motion/flashing; chạy trên profile thiết bị yếu.
- **Licensing/security checks:** không asset thiếu license/paid ngoài kế hoạch; không analytics/PII; test bridge tắt ở release; không network call ngoài dự kiến trong MVP.
- **Flake policy:** test logic không được retry; ghi nhận flaky vào quarantine + điều tra; failure phải có artifact tái hiện; không chấp nhận “xanh giả”.
- **Reviewer độc lập:** subagent khác context kiểm tra diff + test + acceptance; người thật ký gate khoa học/văn hóa/child safety/pháp lý/fun.

**Vòng lặp agent (TDD):**
1. Spec/acceptance + test mới (đỏ) → implement tối thiểu → chạy `verify` xanh.
2. Bug: viết test tái hiện đỏ → sửa → regression xanh → refactor.
3. Đọc JSON/artifact khi fail; không sửa mò; giới hạn số vòng lặp; escalate khi mơ hồ/visual/legal/safety.
4. Chỉ coi là done khi `verify` xanh + reviewer độc lập pass + human gate pass.

**Phân bổ nguồn lực:** dành **~25–35% effort engineering giai đoạn Phase 1–2** cho harness/test infra; **Phase 1 walking skeleton 2–3 tuần** dựng đủ các tầng trên một module mẫu (Bến Thuyền Nổi) trước khi nhân rộng. Code harness/test được review như production code; không feature nào được coi là xong nếu chưa có `verify` xanh và test tương ứng. Đo **flake rate**, **thời gian chạy suite**, **tỷ lệ bug hồi quy** như chỉ số chất lượng.

---

## 5. Khung nội dung và 5 module mẫu

### 5.1. Khung học tập

- **Vòng lặp:** Wonder (1 câu hỏi + 1 tương tác gây tò mò) → Predict (chọn 1 trong 2–3 dự đoán bằng hình, không chấm điểm) → Test (đổi 1 biến số, phản hồi tức thì) → Explain (voice-over 5–8 giây + hình nhân quả, 1 ý chính) → Transfer (gợi ý thử ở nhà + thẻ phụ huynh).
- **Độ khó 4 bậc xoắn ốc:** Chạm–thấy → Chọn–so → Một ràng buộc → Thiết kế–chuyển giao. Khó hơn = nhiều bước hơn, ít gợi ý hơn, bối cảnh mới; không tăng tốc độ hay độ trừu tượng.
- **Co-play:** phụ huynh là người đồng đoán/kể chuyện/nối đời thực; prompt card 1 câu; “follow child’s lead”; không cầm tay trẻ.
- **Online co-op:** phòng riêng mã mời, không matchmaking; mục tiêu chung, vai bổ trợ (một bạn giữ đèn, một bạn đặt vật); không chat/voice tự do, chỉ emoji/câu có sẵn; parent gate; không ads/IAP.

### 5.2. 5 module mẫu

| # | Module & tuổi | Mục tiêu học | Tương tác & mô phỏng | Chính xác/an toàn | Co-play / co-op |
|---|---|---|---|---|---|
| 1 | **Bến Thuyền Nổi** (Sink & Float Harbor) — 4–6, dễ–trung bình | Dự đoán nổi/chìm; vật liệu, hình dạng, chỗ trống quan trọng hơn “nặng/nhẹ” | Kéo vật vào bể, xếp hàng lên thuyền; nước dâng theo thể tích chiếm chỗ; thuyền nghiêng/chìm khi quá tải; mỗi vật liệu có khối lượng riêng | Cùng khối lượng khác thể tích; đất sét vo tròn chìm, gấp thuyền nổi; không dạy “nặng = chìm”; ECE + vật lý chất lỏng duyệt | Đoán trước khi thả, thử ở bồn tắm; hai bạn chở hàng về đảo, chia vai |
| 2 | **Rạp Bóng Đèn** (Shadow Play) — 4–6, dễ–trung bình; skin “Đêm Hội Nhẹ Nhàng” | Bóng đổi theo vị trí đèn/vật; vật trong–đục; trộn đèn màu; kể chuyện bằng bóng | Kéo đèn, vật, màn; tia sáng thẳng; bóng to/nhỏ theo khoảng cách; đèn RGB chồng màu; vật trong suốt/đục | Bóng là vùng thiếu ánh sáng; đèn đỏ + xanh lá = vàng; không lẫn với pha sơn; không laser/đèn chói, không jump scare; trẻ chọn đèn sáng/đêm nhẹ | Làm rạp bóng với đèn bàn; hai bạn giữ hai đèn màu, hợp tác tạo màu/mẫu |
| 3 | **Bếp Băng Nhỏ** (Melting & Freezing Lab) — 5–6, trung bình | Nóng/lạnh làm đổi trạng thái; tan–đông; biến đổi đảo ngược vs không đảo ngược | Đưa đá ra khay, bật sưởi ấm (không lửa), quan sát tan; làm kem; so sánh trứng chiên ảo; thanh nhiệt + hạt nước | Nước đá ↔ nước; hơi nước vô hình, “khói trắng” là giọt nhỏ; trứng chín không đảo ngược; nói “nhiệt đi từ nóng sang lạnh”; không lửa/nước sôi/dầu nóng; hóa học + ECE + an toàn bếp | Đá + nước ấm + muối; cùng làm hộp kem, một bạn thêm đá, một bạn ủ ấm |
| 4 | **Xưởng Âm Thanh** (Sound Workshop) — 5–6, trung bình | Âm do rung; cao/trầm khác to/nhỏ; đổi dây/ống để đổi cao độ; âm truyền qua vật liệu | Gảy dây cao su, gõ ly nước, thổi ống; kéo dài/ngắn dây, siết/lỏng, thêm nước; nhìn sóng rung; ghép âm với đích | Tần số ↔ cao độ, biên độ ↔ độ to; dây dài/trùng → trầm hơn (cùng loại dây); không dạy “to = cao”; giới hạn âm lượng, không tiếng nổ, không tai nghe lớn | Làm đàn dây cao su; song tấu, mỗi bạn chỉnh một dây cho khớp nốt |
| 5 | **Chợ Tết Nhỏ** (Little Tết Market) — 5–6 bản giản lược / 6–8, trung bình–khó | Tết Nguyên Đán là Lunar New Year của Việt Nam: sum họp, tưởng nhớ tổ tiên, lì xì, bánh chưng, hoa; đếm, xếp thứ tự, cân bằng mâm | Chọn hoa/quả, gói bánh chưng, bày mâm, giữ khay cân bằng (mô-men lực); đèn lồng lung linh, không lửa/pháo | Ngày theo lịch âm; khác biệt vùng miền (bánh chưng, hoa đào/hoa mai); không gọi “Chinese New Year”; không biến tưởng nhớ tổ tiên thành trò ăn điểm; không “lì xì mua may mắn”; không rượu/bài bạc/pháo/dao; **cần 2–3 reviewer Việt (Bắc/Trung/Nam + diaspora), folklorist, ECE — rủi ro văn hóa cao nhất** | Kể Tết gia đình; cousins cùng soạn mâm, phòng riêng; nếu thiếu reviewer, **hoãn hoặc beta giới hạn** |

**Đề xuất MVP:** chọn **3 module đầu** (Bến Thuyền Nổi, Rạp Bóng Đèn, Bếp Băng Nhỏ) + **khu văn hóa nhỏ** (có thể là Tết sau reviewer); Xưởng Âm Thanh làm module kế tiếp. Có thể thêm hoạt động “pha màu” như mini-game trong Rạp Bóng Đèn/Bếp Băng để tăng chemistry mà không mở module mới. **Không làm Tết đại trà nếu chưa có cultural reviewer.**

**Triển khai:** MVP làm bằng **Godot 4 + GDScript**; mỗi module có simulation core GDScript thuần (`step(dt, state)`, không phụ thuộc node) + scene/view Godot; với 5 module này GDScript đủ tốt (vài chục vật thể, rule-based), **không cần Rust client trong MVP**. Rust chỉ vào cuộc ở backend co-op, CLI kiểm chứng, hoặc native GDExtension nếu profiler cho thấy cần.

### 5.3. Content safety taxonomy & workflow

- **Taxonomy S1–S7:** S1 sợ hãi/bạo lực (máu, xác, vũ khí, jump scare, tiếng nổ); S2 ngôn từ/giới tính/chất gây nghiện (rượu, thuốc, bài bạc); S3 online/privacy/commerce (chat, PII, ads, IAP, người lạ); S4 văn hóa/tôn giáo (khuôn mẫu, kể sai, nghi thức thiêng bị gamify); S5 khoa học (misconception, nhân quả sai); S6 cảm xúc/ma sát (timer, thua liên tục, shame); S7 cảm giác/tiếp cận (nhấp nháy, âm lượng, đọc chữ, màu). Mục tiêu: S1–S2 = 0; S3 private-by-default; S4 có reviewer; S5 anchor cases; S6 “thoát êm”; S7 test trẻ.
- **Quy trình 7 bước:** content brief 1 trang → source pack (URL + ngày + license) → simulation spec + anchor cases (input → output) → 2 lớp duyệt độc lập (science SME + ECE; thêm cultural reviewer) → safety review → kid-level validation 5–8 trẻ/lứa tuổi, có phụ huynh → sign-off ledger + re-review khi đổi mô phỏng/asset.
- **Đo fidelity ở mức trẻ:** anchor cases đúng + trẻ dự đoán đúng chiều nhân quả + giải thích được 1 câu + chuyển được sang bồn tắm/đèn bàn/ly nước. Nếu trẻ thích nhưng nói sai nguyên nhân → chưa đạt; nói đúng nhưng không thao tác được → lỗi UX.
- **Ngân sách reviewer:** $100 khó trả thù lao chuyên gia chuyên nghiệp; dùng đối tác trường sư phạm/bảo tàng/cộng đồng, sinh viên/giáo viên tình nguyện, credit/workshop; chi nhỏ cho thẻ playtest/thank-you; nếu chưa có reviewer thì **không ghi “expert-reviewed”**.

---

## 6. Checklist tuân thủ (rút gọn, hành động được)

**P0 — trước khi thu thập dữ liệu / bật online:**
- [ ] Chọn thị trường; nếu muốn phát hành tại Việt Nam: có local entity/publisher + license/certificate theo Decree 147 hoặc **chưa public launch**; không giả định web/PWA được miễn trừ.
- [ ] Data map; age screen trước thu thập; parent-controlled account; **không tài khoản trẻ**; không thu thập trước khi xác định tuổi.
- [ ] Không ads/behavioral tracking; rà soát từng SDK (analytics, crash, auth, payment) và Data Safety; tốt nhất **không SDK bên thứ ba**.
- [ ] VPC cho COPPA (nếu US), GDPR Art 8/UK (nếu EU/UK), PDPL (VN); lưu consent; direct notice; privacy policy; quyền phụ huynh xem/xóa.
- [ ] Online co-op: không free chat/voice/UGC; preset/emoji; report/block/contact; parental controls; playtime.
- [ ] Retention/deletion policy; written security program; breach plan (72 giờ tại VN); COPPA annual assessment; DPIA/TIA Việt Nam nếu xử lý dữ liệu cá nhân.
- [ ] Terms + privacy policy + parental rights; legal counsel review trước launch.

**P1 — trước store / scale:**
- [ ] Apple Kids Category/Google Play Families; Apple age-rating questionnaire; IARC; nhãn Việt Nam 0+/12+/16+/18+.
- [ ] Licensing audit: crate licenses, asset credits, font OFL, AI provenance, voice/TTS commercial license.
- [ ] Accessibility: WCAG 2.2 AA + target size trẻ em; no flashing; captions; calm mode.
- [ ] Theo dõi EU KIDS Act/Digital Fairness Act/draft Việt Nam; cập nhật khi có luật mới.

**Red flags:** ads/tracking; free chat/voice/UGC; child accounts/email; location; public leaderboards; third-party SDK mặc định; AI assets không rõ license; thu thập birthdate; auto-renew khó hủy; parental gate chỉ là câu hỏi toán; tuyên bố “COPPA compliant” khi chưa có VPC/retention/security program.

---

## 7. Risk register

| Rủi ro | Khả năng/Tác động | Giảm thiểu | Trigger xem lại |
|---|---|---|---|
| **Pháp lý VN (Decree 147 + PDPL)** | Cao/Cao | Prototype/playtest gia đình không PII; luật sư VN; local entity/publisher nếu public launch; ưu tiên không online | Trước bất kỳ public launch/online nào |
| **COPPA/GDPR/UK/Apple/Google kids** | Cao/Cao | No ads/analytics; no child accounts; VPC; privacy policy; SDK allowlist; legal review | Trước khi thu thập PII hoặc lên store |
| **Godot web export/perf/accessibility** | Trung bình/Cao | Spike S2; export GDScript Compatibility/WebGL2; PWA wrapper; đo build size/load/FPS trên thiết bị yếu; test UI/parent gate; fallback Bevy nếu fail | Vượt ngưỡng load/FPS/RAM |
| **GDScript simulation limits** | Trung bình/Trung bình | Simulation core thuần, anchor cases, profiling S3; shader/GPU cho hiệu ứng; chỉ chuyển Rust native khi vượt frame budget/cần determinism; tránh hàng nghìn hạt ở MVP | Profiler vượt budget hoặc cần replay/co-op chặt |
| **Nội dung sai/sợ/văn hóa** | Trung bình/Cao | Claim ledger; 2 lớp reviewer; safe spooky 0/1/2; trì hoãn Tết nếu thiếu reviewer | Trước khi đưa module vào beta |
| **Ngân sách/scope** | Cao/Trung bình | Web-first; CC0 + custom nhỏ; không store/console sớm; reserve; ngân sách riêng cho legal/art/VO | Khi vượt $100 hoặc cần custom art |
| **Online co-op abuse/IP leak** | Trung bình/Cao | Không live MVP; Phase 4B server authoritative; no chat/voice; invite-only; relay-only nếu WebRTC; block/report | Trước khi bật live room |
| **Team/timeline** | Trung bình/Trung bình | Vertical slice nhỏ; 3 module; data-driven; đặt gate rõ; cắt tính năng | Cuối Phase 1/2 |

---

## 8. Validation spikes & roadmap

**Roadmap chuẩn:** [`docs/roadmap.md`](../roadmap.md) — phases, sub-phases, gates, exit criteria, dependencies và kill criteria. Các nhãn Phase 1–4 cũ trong báo cáo nghiên cứu này chỉ là lịch sử nghiên cứu; khi mâu thuẫn, roadmap thắng.

**Ánh xạ spike nghiên cứu → roadmap:** S0a → **1B**; S0b → **1C**; S2/S3/S4 → **1D**; S5/S6 → **1E**; S1 → **1F**; S7 → **4B** (chuyển ra khỏi Phase 1).

**Spikes đề xuất (chi tiết nghiên cứu lịch sử):**

| Spike | Timebox gợi ý | Đầu ra / tiêu chí chấp nhận |
|---|---|---|
| **S0a. Environment bootstrap** | 1–3 ngày | Pin Godot 4.x; scaffold project; test runner; Playwright; web export; `docs/development-environment.md`; fresh clone bootstrap + headless test + web smoke |
| **S0b. Verification harness walking skeleton** | 2–3 tuần | Dựng headless test runner (GUT/GdUnit4), content validator, web export + Playwright smoke + test bridge debug-only, `verify` JSON/log scanner; chạy trên 1 module mẫu (Bến Thuyền Nổi); chứng minh vòng lặp đỏ→xanh→sửa tự động |
| **S1. Legal/market memo** | 1–2 tuần | Ý kiến luật sư VN về web/PWA + online co-op + local entity/publisher; chọn thị trường; go/no-go cho public launch; danh sách nghĩa vụ COPPA/PDPL/Apple/Google |
| **S2. Godot web/device baseline** | 2–3 tuần | 2D scene ~300 sprite + UI + audio + touch + tap-to-start; Godot web export GDScript (Compatibility/WebGL2) + PWA wrapper; đo FPS/RAM/load trên desktop, Android tầm trung, iPad/iPhone cũ; acceptance: 60 FPS desktop, ≥30 FPS mobile, load ≤10 s/4G, audio mở sau 1 tap, UI không bị che; nếu fail, thử Bevy fallback hoặc hybrid |
| **S3. Simulation GDScript + profiling** | 1–2 tuần | Buoyancy/shadow/melting anchor cases trong simulation core GDScript thuần; fixed-step; test headless; so với giá trị tham chiếu; đo frame time trên thiết bị yếu; nếu vượt budget, ghi nhận module cần shader/GPU hoặc Rust native sau |
| **S4. PWA/offline/save** | 1 tuần | Cài Home Screen; offline sau lần đầu; save/restore sau reload/background; fallback khi iOS xóa storage; không mất tiến độ |
| **S5. Content/UX prototype + playtest** | 2–3 tuần | Paper/clickable prototype với 5–10 gia đình (có consent, không PII); trẻ hiểu without reading, thao tác được, nói được “vì sao”; không sợ; đo fun/frustration |
| **S6. Asset/licensing pipeline** | 1 tuần | 20 asset CC0/CC-BY + style guide + `CREDITS`/license ledger; ước tính chi phí; xác nhận có thể làm đẹp trong ngân sách |
| **S7. Co-op spike** | 2–3 tuần, chỉ sau S1 | 2–4 client vào room turn-based qua WSS `axum`; không chat; reconnect; latency/cost; safety checklist; so sánh Cloudflare DO vs Fly/Railway |

Roadmap, gates và kill criteria: xem `docs/roadmap.md`.

---

## 9. Câu hỏi cần bạn quyết định

| # | Câu hỏi | Mặc định đề xuất | Mức ảnh hưởng |
|---|---|---|---|
| 1 | Thị trường phát hành đầu tiên: Việt Nam, web toàn cầu, hay cả hai? | **Web tiếng Việt trước**, trang tiếng Anh sau; **chưa public launch tại VN khi chưa có legal** | Blocking cho pháp lý/phát hành |
| 2 | Online co-op live có bắt buộc trong MVP không? | **Không**; MVP local co-play + async invite-code; live turn-based ở Phase 4B | Cao; ảnh hưởng kiến trúc/pháp lý |
| 3 | “Dùng Rust” là bắt buộc tuyệt đối hay Rust ở backend/native/CLI là đủ? | **Godot 4 + GDScript cho client MVP; Rust cho backend co-op/CLI/native GDExtension sau**; chỉ chọn Bevy nếu Rust-first tuyệt đối | Cao; ảnh hưởng engine |
| 4 | Ngân sách $100 gồm những gì? | **MVP mục tiêu $0**; $100 là trần khi cần nâng cấp (domain/tool/asset/TTS), **chưa gồm legal và store fees** | Trung bình |
| 5 | Art style & AI-generated assets? | **Asset CC0/free trước, nâng cấp sau**; phong cách 2D hand-drawn/vector; **không AI chưa rõ license** | Trung bình |
| 6 | Ngôn ngữ & voice-over? | **Tiếng Việt trước**, English-ready; voice-over tiếng Việt (Google TTS free tier hoặc thu âm tình nguyện) | Trung bình |
| 7 | Team & thời gian? | **1–2 người part-time**; nếu full-time solo thì roadmap rút ngắn ~2 lần | Trung bình |

---

## 10. Nguồn tham khảo chính (tất cả truy cập 18/12/2026)

**Kỹ thuật & nền tảng**
- Godot Engine: https://godotengine.org/ · Docs: https://docs.godotengine.org/
- Bevy 0.20: https://bevy.org/news/bevy-0-20/ · Releases: https://github.com/bevyengine/bevy/releases
- Bevy issue WebGL2/WebGPU cùng WASM: https://github.com/bevyengine/bevy/issues/13168
- Bevy console support: https://github.com/bevyengine/bevy/issues/8161
- Bevy setup/web/mobile: https://bevy.org/learn/quick-start/getting-started/setup/ · https://github.com/bevyengine/bevy/blob/main/examples/README.md
- Rapier determinism: https://rapier.rs/docs/user_guides/rust/determinism/ · `bevy_rapier2d`: https://crates.io/crates/bevy_rapier2d
- Avian: https://github.com/Jondolf/avian · Lightyear: https://github.com/cBournhonesque/lightyear
- godot-rust export web: https://godot-rust.github.io/book/toolchain/export-web.html
- Godot/W4 console donation: https://godotengine.org/article/godot-foundation-receives-donation-of-console-porting-technology-from-w4-games/
- caniuse WebGPU/WebGL2/WASM: https://caniuse.com/webgpu · https://caniuse.com/webgl2 · https://caniuse.com/wasm
- WebKit Safari 26: https://webkit.org/blog/17333/webkit-features-in-safari-26-0/
- WebKit storage: https://webkit.org/blog/14403/updates-to-storage-policy/
- MDN PWA: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- axum WebSocket: https://docs.rs/axum/latest/axum/extract/ws/index.html
- workers-rs: https://github.com/cloudflare/workers-rs
- RFC 8828: https://datatracker.ietf.org/doc/html/rfc8828
- MDN WebTransport: https://developer.mozilla.org/en-US/docs/Web/API/WebTransport · caniuse: https://caniuse.com/webtransport
- Spine: https://esotericsoftware.com/spine-purchase · Rive: https://rive.app/pricing

**Pháp lý & an toàn**
- FTC COPPA Rule: https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa
- FTC COPPA final rule (2025): https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-finalizes-changes-childrens-privacy-rule-limiting-companies-ability-monetize-kids-data
- Federal Register COPPA: https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule
- Legal500 COPPA analysis: https://www.legal500.com/intelligence/united-states/privacy/coppas-amended-rule-is-now-in-full-effect-what-operators-need-to-know
- FTC COPPA age-verification policy statement (2026): https://www.ftc.gov/news-events/news/press-releases/2026/02/ftc-issues-coppa-policy-statement-incentivize-use-age-verification-technologies-protect-children
- EU Commission children safeguards: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/legal-grounds-processing-data/are-there-any-specific-safeguards-data-about-children_en
- GDPR Art. 8: https://gdpr-info.eu/art-8-gdpr/
- ICO Children’s Code: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/
- Ofcom children’s safety: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/statement-protecting-children-from-harms-online
- Law 91/2025/QH15 (Vietnam PDPL): https://english.luatvietnam.vn/dan-su/law-on-personal-data-protection-law-no-91-2025-qh15-405135-d1.html
- Decree 356/2025/NĐ-CP: https://luatvietnam.vn/dan-su/nghi-dinh-356-2025-nd-cp-quy-dinh-chi-tiet-luat-bao-ve-du-lieu-ca-nhan-422896-d1.html
- Tilleke Vietnam PDPL: https://www.tilleke.com/insights/vietnams-new-personal-data-protection-law-a-closer-look/
- EY Decree 330/2026: https://www.ey.com/en_vn/technical/tax/tax-and-law-updates/legal-alert-decree-330-2026-nd-cp-providing-sanctions-for-personal-data-protection-law-violations
- game.gov.vn Decree 147: https://game.gov.vn/tin-tuc/current-regulations-on-online-video-games-government-decree-1472024nd-cp-on-the-management-provision-and-use-of-internet-services-and-cyber-information-decree-147-38n3
- Vietnam Law Magazine Decree 147: https://vietnamlawmagazine.vn/new-decree-on-management-provision-and-use-of-internet-services-and-online-information-73525.html
- BLawyers G1: https://www.blawyersvn.com/03-notes-on-the-business-of-g1-video-games-under-vietnamese-law-from-the-beginning-of-2025/
- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Google Play Families: https://support.google.com/googleplay/android-developer/answer/9893335?hl=en
- Google Play registration fee: https://support.google.com/googleplay/android-developer/answer/6112435?hl=en
- Apple Developer Program fee: https://developer.apple.com/programs/whats-included/
- FTC Epic Games: https://www.ftc.gov/news-events/news/press-releases/2022/12/fortnite-video-game-maker-epic-games-pay-more-half-billion-dollars-over-ftc-allegations
- FTC ABCmouse: https://www.ftc.gov/news-events/news/press-releases/2020/09/childrens-online-learning-program-abcmouse-pay-10-million-settle-ftc-charges-illegal-marketing
- arXiv dark patterns kids apps: https://arxiv.org/abs/2512.17819
- UNESCO ICH ethics: https://ich.unesco.org/en/background-of-the-ethical-principles-00867

**Trẻ em, nội dung, thị trường**
- CDC Preschoolers 3–5: https://www.cdc.gov/child-development/positive-parenting-tips/preschooler-3-5-years.html
- NN/g Children’s UX: https://www.nngroup.com/articles/childrens-websites-usability-issues/
- NN/g Physical development: https://www.nngroup.com/articles/children-ux-physical-development/
- Zero to Three joint media engagement: https://www.zerotothree.org/resource/journal/maximizing-the-potential-for-learning-from-screen-experiences-in-early-childhood-what-the-research-says/
- AAP 5 C’s: https://www.healthychildren.org/English/family-life/Media/Pages/kids-and-screen-time-how-to-use-the-5-cs-of-media-guidance.aspx
- WHO screen time: https://www.who.int/news/item/24-04-2019-to-grow-up-healthy-children-need-to-sit-less-and-play-more
- Common Sense Census 2025: https://about.commonsensemedia.org/research/the-2025-common-sense-census-media-use-by-kids-zero-to-eight
- WCAG target size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Game Accessibility Guidelines: https://gameaccessibilityguidelines.com/full-list/
- PBS Halloween: https://www.pbs.org/parents/thrive/scare-free-halloween-fun
- NSTA early childhood science: https://static.nsta.org/connections/elementaryschool/201404earlyyears.pdf
- Child Encyclopedia guided play: https://www.child-encyclopedia.com/play-based-learning/according-experts/how-guided-play-promotes-early-childhood-learning
- PMC preschool science learning: https://pmc.ncbi.nlm.nih.gov/articles/PMC11684770/
- NGSS Kindergarten PDF: https://www.nextgenscience.org/sites/ngss/files/K%20combined%20DCI%20standardsf.pdf
- NGSS 2-PS1-4: https://www.nextgenscience.org/pe/2-ps1-4-matter-and-its-interactions
- Exploratorium Colored Shadows: https://www.exploratorium.edu/snacks/colored-shadows
- Vietnam Tourism Tết: https://vietnam.travel/things-to-do/tet-vietnam-lunar-new-year/
- History.com Halloween: https://www.history.com/articles/history-of-halloween
- Khan Academy Kids: https://apps.apple.com/us/app/khan-academy-kids/id1378467217
- Toca Boca World: https://apps.apple.com/us/app/toca-boca-world/id1208138685
- Sago Mini World: https://apps.apple.com/us/app/sago-mini-world-kids-games/id874425722
- Pok Pok: https://apps.apple.com/us/app/pok-pok-montessori-preschool/id1550204730
- Naavik Future of Kids Gaming: https://naavik.co/weekly-digest/the-future-of-kids-gaming/
- DataReportal Digital 2025 Vietnam: https://datareportal.com/reports/digital-2025-vietnam

**Chi phí & dịch vụ**
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Durable Objects pricing: https://developers.cloudflare.com/durable-objects/platform/pricing/
- Cloudflare TURN pricing/FAQ: https://developers.cloudflare.com/realtime/sfu/platform/pricing/ · https://developers.cloudflare.com/realtime/turn/faq/
- Supabase pricing: https://supabase.com/pricing
- LiveKit pricing: https://livekit.com/pricing
- Sentry pricing: https://sentry.io/pricing/
- Fly.io pricing: https://docs.fly.io/about/pricing
- Railway pricing: https://railway.com/pricing
- Render free tier: https://render.com/docs/free
- Kenney license: https://kenney.nl/support
- Freesound FAQ: https://freesound.org/help/faq/
- OFL FAQ: https://openfontlicense.org/ofl-faq/
- Aseprite: https://store.steampowered.com/app/431730/Aseprite/
- Google Cloud TTS voices: https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types · pricing: https://cloud.google.com/text-to-speech/pricing
- ElevenLabs pricing: https://elevenlabs.io/pricing
- XTTS-v2 license: https://huggingface.co/coqui/XTTS-v2/blob/main/LICENSE.txt

---

**Tóm lại:** Đề xuất chốt cho bước tiếp theo là **Phase 1 kiểm chứng trong 4–8 tuần**, tập trung vào 3 câu hỏi quyết định: (1) pháp lý Việt Nam có cho phép phát hành/online theo cách mình muốn không; (2) **Godot web export + GDScript simulation core** có đạt hiệu năng/trải nghiệm trên thiết bị thật không (nếu không, Bevy fallback); (3) nội dung 3 module đầu có thực sự giúp trẻ 4–6 hiểu và thích không. **MVP ưu tiên $0 với asset CC0/free**; chưa nên đầu tư art đẹp/voice-over/console/online live/Rust client trước khi 3 câu hỏi này có câu trả lời rõ ràng.