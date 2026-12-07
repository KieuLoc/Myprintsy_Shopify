## 2026-12-08 00:20 — LIVE: Today's Exclusive sát giá + XMAS26 đỏ (#183186358588)

- No-discount PDP: note ngay dưới $89.99 (2px), XMAS26 `#e50914`; check PASS rồi push LIVE + GitHub
## 2026-12-08 00:05 — PDP no-discount: Today's Exclusive sát $89.99, XMAS26 đỏ

- Note kéo sát giá sale: đo **2px**. XMAS26 `#e50914` cùng màu giá sale; `20%` giữ đen.
- Check `scripts/check-pdp-exclusive-note.js` PASS.
## 2026-12-08 00:10 — Slide rau thơm: húng quế Thái + món Việt + keyword

- Ảnh basil = ảnh user gửi; slide món đổi sang món Việt; công dụng chỉ còn keyword
- Lời thuyết trình: `teaching-slides/herbs/SPEAKER-NOTES.md`
## 2026-12-07 23:55 — Slide rau thơm: chủ đề + món ăn + thanks

- `teaching-slides/herbs/index.html` — 16 slide: title, 7 từ + 7 slide cách dùng/món, thanks
## 2026-12-07 23:45 — PDP no-discount: Today's Exclusive sát giá, tách ETA

- Template order: price → exclusive note; note `margin-bottom: 2.4rem`
- EDD JS giữ note ngay dưới giá (sao review đi sau note)
- DEV đo mobile: giá→note **15px**, note→ETA **24px**. Check `scripts/check-pdp-exclusive-note.js` PASS. Chưa push LIVE
## 2026-12-07 23:35 — Slide dạy 7 loại rau thơm

- `teaching-slides/herbs/index.html` — 7 slide: ảnh + từ + IPA. Mở file để dạy.
## 2026-12-06 18:48 — LIVE: cart Total/Product/Order + You're saving (#183186358588)

- Total=compare_at; tách Product/Order discount; You're saving `#1f7a45` dưới Subtotal
## 2026-12-06 18:35 — Cart: You're saving màu `#1f7a45`

- Tránh olive đục; xanh saving tách navy/đỏ breakdown
## 2026-12-06 18:30 — Cart: You're saving dưới Subtotal

- Tổng Product+Order discount; chữ xanh dưới Subtotal (ẩn khi =0)
## 2026-12-06 17:45 — Cart: Total=compare_at; tách Product/Order discount

- Total luôn gạch PDP; Product discount = compare−original; Order = volume/line (+cart-level), ẩn dòng =0
- Line `<s>` cũng luôn compare_at; check `scripts/check-cart-discount-breakdown.js`
## 2026-12-06 17:20 — Docs: Shopify Admin config README → GitHub

- `README.md` + `docs/SHOPIFY-ADMIN-CONFIG.md` — overlay/timing/Klaviyo/Discounts/announcement, ✅ Admin vs ❌ code
## 2026-12-05 19:40 — LIVE: CR2 CTA hết mờ (#183186358588)

- Chỉ `overlay-cart-reminder-2-popup.css` (`--v2` only) — không đụng CR1/Welcome/SOI
## 2026-12-05 19:40 — CR2: Maybe Later vẫn cream — bump specificity

- Đo DEV: màu vẫn `#fff5e6` — rule CR2 (0,4,1) thua CR1 mobile sheet load sau
- Selector `--v2.cart-reminder-popup--mobile` (+ `:not(.welcome)`); close X transparent
## 2026-12-05 09:25 — CR2: CTA GET IT NOW / MAYBE LATER hết mờ

- Root: mobile CR1 tô Maybe Later `#fff5e6` (cream) → trên panel CR2 `#fffbf2` gần như biến mất
- CR2 override: Maybe Later ink `#5c2b2e` + underline; GET IT NOW opacity 1; bỏ clip overflow đè nút
## 2026-12-05 02:16 — GitHub: close X + BFCM26 `7d88f72`

- https://github.com/KieuLoc/Myprintsy_Shopify.git main
## 2026-12-05 02:15 — LIVE: close X ×1.6 + BFCM26 highlight (#183186358588)

- Close 2.88rem / icon 1.28rem; announcement wrap BFCM26
## 2026-12-05 02:12 — Announcement: highlight cả BFCM26

- Wrap `BFCM26` (fallback `BFCM`); header-group text → BFCM26
## 2026-12-05 02:10 — Overlay close X ×1.6 (GUI)

- Nút 1.8→2.88rem; icon 0.8→1.28rem (vẫn < cũ 3.6/1.6)
- CR1/CR2 + Welcome + step2 + SOI desktop/mobile
## 2026-12-05 01:28 — GitHub: cart + announcement sticky `8b2fe11`

- https://github.com/KieuLoc/Myprintsy_Shopify.git main
## 2026-12-05 01:27 — LIVE: cart totals/gạch + announcement sticky (#183186358588)

- Cart: Total/Savings/Subtotal; gạch 1=compare / ≥2=original; sync title+`<s>` sau xóa
- Announcement sticky không đè logo; Subtotal đỏ
- Check: strikethrough-sync + cart-remove-confirm pass
## 2026-12-05 01:20 — Fix: xóa SP → gạch + Shopping Cart (N) update

- `syncCartLinePrices` không đè `<s>` (giữ compare_at Liquid); sync `[data-cart-title-count]`
- Check: `scripts/check-cart-strikethrough-sync.js`
## 2026-12-05 01:15 — Cart giá gạch theo số SP

- 1 SP (bỏ gift): gạch compare_at ($169); ≥2 SP: gạch original ($129, trước volume %)
- Line + footer Total cùng rule
## 2026-12-04 23:55 — Cart giá gạch = max(original, compare_at)

- Trước: có volume % thì gạch original ($129) thay vì PDP compare ($169)
- Sau: line + footer Total dùng max — khớp PDP ~~$169.99~~; gift box bỏ compare_at
## 2026-12-04 23:40 — Cart line: hiện giá gạch compare_at

- Sale catalog (original==final): hiện ~~compare_at~~ + final (vd ~~$109.99~~ $89.99)
- Vẫn ưu tiên original khi có discount dòng; gift box bỏ compare_at
## 2026-12-04 23:35 — Announcement sticky lại, không đè logo

- `.announcement-bar-section` sticky `top:0`; header sticky `top: var(--announcement-height)`
- Script đo chiều cao bar → `--announcement-height` (tránh z-index đè MyPrintsy)
## 2026-12-04 21:41 — Cart Subtotal value → đỏ `#c60c30`

- `.totals__total-value` đổi từ cam macorner sang đỏ (cùng Savings)
## 2026-12-04 21:40 — Fix: Total gốc khớp giá gạch trên line

- Trước: ưu tiên `compare_at` MSRP → bedding $109.99×7 = Total $803 sai so với UI $79.99
- Sau: ưu tiên `original_line_price` (đúng giá gạch); compare_at chỉ khi original==final
## 2026-12-04 21:35 — Cart footer: Total + Savings + Subtotal (GUI)

- Sidebar summary: Total (compare_at/original gạch), Savings đỏ `-$$`, Subtotal cam nổi
- Chỉ hiện Total/Savings khi có tiết kiệm; gift-box vẫn sync `[data-hulkapps-cart-total]`
## 2026-12-03 22:26 — GitHub: Welcome desktop `e142d2b`

- https://github.com/KieuLoc/Myprintsy_Shopify.git main
## 2026-12-03 22:25 — LIVE: Welcome desktop ảnh mới + layout sạch (#183186358588)

- welcome-popup-left.jpg 771×1024; cột trái aspect; bỏ hoa quả; popup nhỏ hơn
## 2026-12-03 21:55 — Welcome desktop: Left image → welcome-popup-left.jpg

- Asset 771×1024; liquid dùng asset; CSS aspect-ratio 771/1024
## 2026-12-03 21:40 — Welcome desktop: nhỏ lại + bỏ hoa quả nền

- Width ~720; bỏ content-bg hoa/quả; panel kem sạch; nút chữ nhật; font giữ
## 2026-12-03 21:35 — Welcome desktop: cột trái bé theo tỉ lệ ảnh

- Grid `auto 1fr` + media `aspect-ratio: 461/650` (file Left image hiện tại)
## 2026-12-03 21:08 — Welcome desktop: ảnh trái fit hết (contain)

- Media absolute inset + `object-fit: contain !important` — hết crop 2 bên
## 2026-12-03 01:36 — GitHub: announcement bar `783b65b`

- https://github.com/KieuLoc/Myprintsy_Shopify.git main
## 2026-12-03 01:35 — LIVE: announcement đỏ + BFCM + bỏ sticky đè header (#183186358588)

- Nền `#c60c30`; BFCM vàng underline; gỡ sticky z-index 100 đè logo/search
## 2026-12-03 01:32 — Fix: bỏ sticky announcement đè logo/search

- Gỡ `position:sticky; z-index:100` trên announcement (header Dawn sticky vẫn giữ)
## 2026-12-03 01:30 — Announcement bar: đỏ + BFCM vàng gạch chân (GUI)

- Pull LIVE: text “Free Shipping… Use code BFCM…”
- Nền `#c60c30` qua header-group custom_css; wrap `BFCM` vàng + underline
- DEV pushed; ảnh mẫu còn countdown + Copy → chờ OK logic
## 2026-12-03 00:14 — GitHub: CR email viền gold `f82c87f`

- https://github.com/KieuLoc/Myprintsy_Shopify.git main
## 2026-12-03 00:13 — LIVE: CR email viền gold (#183186358588)

- Mobile CR email + Klaviyo embed: `1px solid var(--cart-reminder-gold)`
## 2026-12-03 00:12 — CR email input: viền gold nhẹ (GUI)

- Mobile CR: email + Klaviyo embed input `1px solid var(--cart-reminder-gold)` thay vì border 0
## 2026-12-03 00:11 — GitHub: ATC View cart + Checkout `40db373`

- https://github.com/KieuLoc/Myprintsy_Shopify.git main
## 2026-12-02 22:48 — GitHub: promo revert `97d25f1`

- https://github.com/KieuLoc/Myprintsy_Shopify.git main
## 2026-12-02 22:47 — LIVE: revert promo MERRY15/MERRY25/XMAS25 (#183186358588)

- Welcome MERRY15 + 15%; CR MERRY25/XMAS25 + 25%; SOI MERRY25
- DEV check đã pass trước push
## 2026-12-03 00:10 — LIVE: ATC popup View cart + Checkout (#183186358588)

- Bỏ Continue Shopping; View cart→/cart, Checkout→/checkout
## 2026-12-03 00:05 — ATC popup buttons: View cart + Checkout (DEV ✅)

- Bỏ Continue Shopping; View cart→/cart, Checkout→/checkout
- Gate cả 2 nút khi đang add; section cart-notification-button = Checkout
- check-atc-popup-buttons + check-atc-countdown pass
## 2026-12-02 23:58 — LIVE: Preview no trust / PDP 2 ticks (#183186358588)

- Preview bỏ hết trust ticks; PDP dưới ATC lại Full refund + In demand
## 2026-12-02 23:56 — Trust: Preview bỏ hết / PDP restore 2 dòng (DEV)

- Preview: không inject buildTrust; strip trust cũ nếu còn
- PDP buy-buttons: restore Full refund + In demand; fillPdpTrustBuyers trở lại
## 2026-12-02 23:52 — LIVE: cart remove confirm popup (#183186358588)

- cart-preview-modal.js + component-cart-macorner.css: hỏi trước khi xoá + title 1 dòng
- Check DEV đã pass trước push
- GitHub `19ae76f` → https://github.com/KieuLoc/Myprintsy_Shopify.git
## 2026-12-02 23:49 — Cart remove modal: title 1 dòng (DEV)

- .cart-remove-modal__title white-space:nowrap; dialog rộng hơn 42rem
## 2026-12-02 23:50 — Cart page: confirm popup trước khi remove (DEV ✅)

- cart-preview-modal.js: capture click `cart-items cart-remove-button` → popup "Are you sure…" + ảnh SP + Remove/Keep; Remove → updateQuantity(index, 0)
- component-cart-macorner.css: style .cart-remove-modal theo mock (X tròn góc, nút pill tối / viền)
- Drawer không đổi (chỉ `cart-items`, file chỉ load ở /cart)
- scripts/check-cart-remove-confirm.js: code cũ FAIL (không có popup); mới: mở 103ms, Keep/X/overlay/Esc không xoá, Remove → updateQuantity(7,0)
## 2026-12-02 23:21 — LIVE: remove In demand trust line (#183186358588)

- buy-buttons + customily-preview-atc: chỉ còn Full refund dưới ATC / Preview
- GitHub `3762b76` → https://github.com/KieuLoc/Myprintsy_Shopify.git
## 2026-12-02 23:16 — Remove “In demand” trust line (DEV)

- PDP buy-buttons + Preview buildTrust: bỏ dòng người mua (giữ Full refund)
- Xóa getBuyersCount / fillPdpTrustBuyers (dead)
## 2026-12-02 23:00 — LIVE: CR↔SOI pairing + SOI2 desktop X (#183186358588)

- overlay-cart-reminder-popup.js: klaviyoForms chỉ complete khi CR đang mở (CR1→SOI1, CR2→SOI2)
- overlay-success-opt-in-2.liquid: thêm nút X (size/CSS giữ nguyên như SOI1)
- Check DEV đã pass trước push
- GitHub `e57ec46` → https://github.com/KieuLoc/Myprintsy_Shopify.git
## 2026-12-02 22:58 — SOI2 desktop: thêm nút X (DEV)

- overlay-success-opt-in-2.liquid thiếu button close → thêm giống SOI1 (dùng CSS sẵn có, size giữ nguyên 1.8rem)
- CSS overlay-success-opt-in.css: đã revert về y LIVE (user không muốn đổi size/màu)
## 2026-12-02 22:55 — Fix: CR1→SOI1, CR2→SOI2 (DEV ✅)

- Lỗi: klaviyoForms event gọi completeKlaviyoSubmit trên mọi CR trùng form ID (YaAhN2) kể cả đang đóng → mở 2 SOI
- handleKlaviyoFormSubmit: chỉ CR đang mở (giống onsite-subscribe/watchdog)
- scripts/check-cr-soi-pairing.js: code cũ FAIL [1,2]; code mới CR2→[2], CR1→[1], không CR→[]
## 2026-12-02 22:45 — Revert promo codes (DEV ✅)

- Welcome MERRY15 + 15%; CR filled MERRY25 / empty XMAS25 + 25%; SOI MERRY25
- Check pass: step2 MERRY15; empty→XMAS25 / filled→MERRY25 (override TESTEMPTY/TESTFILL ok)
## 2026-12-02 22:37 — GitHub: collection eager sync origin/main

- Push `b76e909` → https://github.com/KieuLoc/Myprintsy_Shopify.git
## 2026-12-02 22:36 — LIVE: Collection first 4 images eager (#183186358588)

- main-collection-product-grid: lazy after index>4 (khop homepage BS)
- Check DEV da pass: first4 eager+high, 5th lazy
## 2026-12-02 01:12 — LIVE: PDP trust lines under ATC (#183186358588)

- Push snippets/buy-buttons.liquid (Full refund + In demand) — LIVE truoc do thieu markup
## 2026-12-02 01:10 — Pull LIVE SOI image config

- shopify theme pull #183186358588: overlay-group + SOI sections (tranh ghi de anh editor)
## 2026-12-02 00:48 — Collection grid: first 4 images eager (DEV)

- main-collection-product-grid: lazy after index>4 (khop homepage BS)
- Ads defer da global tu theme.liquid
## 2026-12-01 22:11 — Preview modal: restore 2 trust ticks (LIVE)

- buildTrust + Full refund / In demand under preview
- Push LIVE #183186358588 assets/customily-preview-atc.js
## 2026-12-01 22:08 — Preview modal: restore 2 trust ticks (DEV)

- Re-add buildTrust + inject under preview (Full refund / In demand)
- CSS trust styles still present
## 2026-12-01 21:51 — Digital detox: soft wording for “anxiety”

- Đổi “comparison anxiety / social-media envy” sang từ dễ hơn
## 2026-12-01 21:41 — Digital detox: benefits & harms (EN bullets)

- User hỏi lợi ích / tác hại digital detox; trả lời gạch đầu dòng tiếng Anh
## 2026-12-01 21:37 — Promo codes + headings (LIVE)

- Welcome MERRY10 / EXTRA 10% OFF + teaser
- CR filled MERRY20 / empty XMAS20 / heading+timer 20%
- SOI default MERRY20
## 2026-12-01 21:30 — Heading % khớp promo codes (DEV)

- Welcome heading/teaser: 15% → 10% (MERRY10)
- Cart reminder heading/timer: 25% → 20% (MERRY20/XMAS20)
## 2026-12-01 21:20 — Promo codes: Welcome MERRY10 / CR MERRY20 / empty XMAS20 (DEV)

- Welcome + WS2: MERRY15 → MERRY10
- Cart reminder filled: MERRY25 → MERRY20; empty: XMAS25 → XMAS20
- SOI default heading: MERRY20; JS fallbacks + checks cập nhật
## 2026-11-29 23:50 — SOI desktop right panel mock format (LIVE)

- Khung phai mock: title, dashed MERRY25, disclaimer 1 dong, CTA + dismiss pill 999px
- Code giu MERRY25
## 2026-11-29 23:47 — SOI desktop dismiss pill 999px (DEV)

- Root cause: settings buttons_radius=0 → var(--buttons-radius) = 0, fallback không chạy
- Hardcode border-radius: 999px cho CTA + dismiss
## 2026-11-29 23:38 — SOI desktop dismiss border-radius khớp CTA (DEV)

- Back to Homepage dùng var(--buttons-radius) giống CHECKOUT NOW (pill)
## 2026-11-29 23:30 — SOI desktop: disclaimer 1 dòng + dismiss border khớp CTA (DEV)

- Subtext nowrap 1 dòng
- Back to Homepage: border/size/weight giống CHECKOUT NOW
## 2026-11-29 23:22 — SOI desktop right panel mock format (DEV)

- Khung phai: title do lon, code box dashed MERRY25, disclaimer italic, CTA solid + dismiss ghost, nut X
- Giữ MERRY25; bo brand header + star divider
## 2026-11-29 23:16 — LIVE: Homepage BS eager + defer ads (#183186358588)

- Best Sellers 4 anh dau eager + fetchpriority=high
- theme.liquid: GTM/gtag/TikTok + heavy 3rd-party sau tap/scroll(2.5s) hoac 8s
## 2026-11-29 23:07 — Homepage BS eager + defer ads (DEV)

- Best Sellers 4 anh dau: lazy_load=false + fetchpriority=high
- theme.liquid: gate GTM/TikTok/FB/Clarity Brand Agents toi scroll/tap hoac 8s; Klaviyo khong gate
## 2026-11-29 22:53 — Homepage anh cham (dieu tra, khong sua)

- LIVE iPhone13: load 7.1s, ~205 script, 43 anh 3.5MB, LCP 1.0s (slideshow)
- Nguyen nhan chinh: ~10MB script ben thu 3 (GTM 2.2MB, TikTok 1.4MB, FB 1.3MB, Klaviyo, azurefd adsagent 25 file)
- Theme: Best Sellers loading=lazy du gan fold; success-opt-in-gnome-sofa.jpg 147KB tai tren homepage
- User chon: chua sua
## 2026-11-29 17:27 — LIVE: WS2 timer cream + larger (#183186358588)

- Desktop+mobile timer #fffdf8 + font lon hon
## 2026-11-29 16:56 — WS2 timer cream + larger (DEV)

- Desktop+mobile: timer-box/value/sep/timer #fffdf8 + font to hon (JS flatten HH:MM:SS van an style)
## 2026-11-29 16:39 — Footer 15% OFF re-push DEV+LIVE

- Remote van con 10%; push lai footer-group tu theme cwd; verify 15%
## 2026-11-29 16:21 — Overlay close X half size all (DEV)

- CR1/CR2 + Welcome step2 + SOI mobile: close 1.8rem / icon 0.8rem
## 2026-11-29 16:13 — Welcome close X half size fix (DEV)

- Re-push + !important; size .svg-wrapper 0.8rem (base was 20px)
## 2026-11-29 16:11 — Welcome close X half size (DEV)

- Welcome desktop+mobile close: 3.6→1.8rem, svg 1.6→0.8rem
## 2026-11-29 16:03 — Footer newsletter 15% OFF (DEV+LIVE)

- footer-group heading: UNLOCK YOUR 10% OFF! → 15% OFF!
## 2026-11-29 16:01 � LIVE: Welcome step1 subtext 1 d�ng (#183186358588)

- Mobile subtext: gi?m font + nowrap
## 2026-11-29 16:00 � Welcome step1 subtext 1 d�ng (DEV)

- Mobile subtext: gi?m font + nowrap d? "savings." kh�ng r?t d�ng
## 2026-11-29 15:51 � LIVE: Welcome step1 b? m� (#183186358588)

- Welcome popup desktop+mobile: b? code box step1; step2 v?n MERRY15
## 2026-11-29 15:44 � Welcome step1 b? m� (DEV)

- Welcome popup desktop+mobile: remove `welcome-popup__code-box`; step2 v?n MERRY15

## 2026-11-29 02:28 � LIVE: SOI desktop countdown + WS2 timer (#183186358588)

- SOI desktop H:M:S countdown; Welcome Step2 timer digits tr?ng kem

## 2026-11-28 23:57 � Welcome Step2 timer tr?ng (DEV)

- Timer digits/sep/labels: `#fffdf8 !important` tr�n n?n burgundy (mobile + desktop)

## 2026-11-28 23:51 � SOI desktop countdown (DEV)

- Desktop SOI1 (+SOI2 markup): H:M:S countdown gi?ng mobile; settings hurry_label + countdown_minutes
- Snippet `success-opt-in-countdown.liquid`

## 2026-11-28 23:43 � LIVE: SOI xmas + SOI2 CR2 size (#183186358588)

- SOI1 mobile Christmas center; SOI2 mobile ~2/3 width bottom-left like CR2
- Desktop SOI1/2 hero reindeer bedding; code centered
- Files: overlay-success-opt-in*.liquid/css/js, hero snippet, reindeer asset, overlay-group

## 2026-11-28 23:30 � SOI2 mobile ~CR2 2/3 width (DEV)

- SOI2 mobile width = `min((100vw-2rem)*2/3, 28rem)` gi?ng Cart Reminder 2; typography/padding thu nh?

## 2026-11-28 23:26 � SOI1 xmas center / SOI2 CR2 corner (DEV)

- Format burgundy Christmas ? SOI1 mobile (gi?a m�n); m� can gi?a
- SOI2 mobile: c�ng size, v? tr� bottom-left nhu Cart Reminder 2 (overlay trong su?t)

## 2026-11-28 23:17 � SOI2 card size + desktop reindeer hero (DEV)

- SOI2 mobile: card nh? nhu SOI1 (kh�ng full m�n)
- Desktop SOI1+SOI2 fallback hero: `success-opt-in-reindeer-bedding.jpg`; clear SOI1 image_picker override

## 2026-11-28 18:47 � CR2 copy: 25% off (LIVE+DEV)

- `timer_label`: Extra 10% ? `25% off for your cart` (desktop+mobile)
- Push DEV #186878558524 + LIVE #183186358588

## 2026-11-28 18:23 � SOI2 mobile mock (DEV)

- Mobile Success opt-in 2: hero + X, burgundy grid panel, title, code box, disclaimer, countdown H:M:S, cream CTA + ghost dismiss
- CSS `overlay-success-opt-in-2.css`; countdown trong `overlay-success-opt-in.js`
- Desktop SOI2 v?n disabled / chua restyle; DEV enable SOI2 mobile d? preview

- Check pass: code MERRY25, countdown 00:05:00, panel rgb(112,16,20)
## 2026-11-28 17:33 � LIVE: Cart reminder 2 (#183186358588)

- Push LIVE CR2 (desktop+mobile), force_show=false; t?t CR1
- SOI2 section+config l�n LIVE nhung `disabled: true`; SOI1 ?nh cu gi?
- Reminder2 submit fallback SOI1 khi SOI2 t?t
- Kh�ng push SOI1 liquid/hero d?i ?nh

## 2026-11-28 07:26 � Admin config CR2 + SOI2 (DEV)

- Cart reminder 2 / Success opt-in 2 d� trong Overlay group + schema settings nhu b?n 1
- `force_show` chuy?n th�nh checkbox theme editor (DEV v?n b?t d? preview)
- Success opt-in image_picker: ch?n ?nh admin ? d�ng; d? tr?ng ? gnome asset
- Check SOI2 + CR2 GUI pass

## 2026-11-28 00:34 � Success opt-in gnome + opt-in 2 (DEV)










