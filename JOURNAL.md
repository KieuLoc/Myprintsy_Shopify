## 2026-12-19 19:42 — LIVE: ATC Loading countdown 3→1 (#183186358588)

- Chỉ push `assets/customily-preview-atc.js`: `Loading… 3s` → `2s` → `1s` → `Loading…`
- Check trước LIVE: DEV A **4319ms**, LIVE A **4299ms**, đều `3s | 2s | 1s | Loading…`. B thiếu option giữ `Add to Cart`
- Giữ `/cart/add` để đo chữ trên nút. Không assert số item trong giỏ
- GitHub `main` sau push LIVE

## 2026-12-19 19:30 — DEV: ATC Loading countdown 3→1

- Nút ATC: `Loading… 3s` → `2s` → `1s` → `Loading…`. Vẫn vào `/cart` khi giỏ sẵn, không đợi hết countdown
- Check DEV `check-atc-countdown-3.js`: A thấy `3s | 2s | 1s | Loading…` trong **4325ms**, không còn 5s/4s. B thiếu required option giữ `Add to Cart`, không vào `/cart`
- Giữ `/cart/add` để đo chữ trên nút. Không assert số item trong giỏ
- Chưa push LIVE

## 2026-12-19 18:40 — DEV: Remind_checkout_again opt-in email + SĐT

- Popup 1: email bắt buộc, SĐT optional, nút Get it now. Bỏ code HYEK45. Maybe later là chữ nhỏ gạch chân
- Get it now đẩy email + SĐT (nếu có) về Klaviyo list `S9pjWs`, rồi mở Success opt-in 1
- Chỉ khi mở từ popup này: code `HYEK45`, nút Shop now → `/discount/HYEK45?redirect=/collections/best-sellers`. Cart reminder vẫn MERRY25 + CHECKOUT NOW
- Check DEV: A mở **2979ms**, homepage **2611ms**, countdown **23:58:57**. Email sai không mở success. Email+SĐT gửi list `S9pjWs`, phone `+12025550147`. Bỏ trống SĐT thì không gửi phone. Klaviyo 500 vẫn mở success. Mobile success variant 1, code HYEK45
- Check mock `/cart.js`, `products.json`, Klaviyo. Không assert cart persistence
- Chưa push LIVE

## 2026-12-18 21:40 — LIVE revert: Remind_checkout_again về bản collection-only (#183186358588)

- User yêu cầu chưa lên LIVE bản mới. LIVE trả lại: chỉ hiện trên collection, giá rec đọc `product.price`
- DEV giữ bản mới: hiện khi về site + giá từ `variants[].price`
- Chưa push LIVE bản DEV

## 2026-12-18 21:36 — LIVE: Remind_checkout_again về site + giá rec (#183186358588)

- Hiện khi checkout xong quay lại storefront, trừ `/cart`. 1 lần/session
- Giá You might also like lấy từ `variants[].price`
- Check DEV trước LIVE: collection **3364ms**, homepage **3594ms**, countdown **23:58:56**
- Push LIVE + GitHub `main`

## 2026-12-18 21:32 — DEV: sửa giá You might also like bị $0.00

- `products.json` không có `product.price`; lấy `variants[].price` (chuỗi dollar, vd `89.99`)
- Check mock pass. Popup DEV thật: Gnome Charm **$109.99 / $89.99**, Tree Skirt **$42.95**, Promise **$109.99 / $89.99** — không còn `$0.00`
- Chưa push LIVE

## 2026-12-18 21:24 — DEV: Remind_checkout_again hiện ngay khi trở về site

- Bỏ điều kiện chỉ trang collection. Checkout xong quay lại storefront (trừ `/cart`) là hiện, nếu giỏ trống
- Vẫn 1 lần/session, đóng thì không hiện lại đơn đó
- Check DEV: collection mở **2249ms**, homepage mở **2346ms**, countdown **23:58:57**. Cart page / giỏ còn hàng / cart.js fail không mở
- Chưa push LIVE

## 2026-12-18 21:20 — LIVE: Remind_checkout_again (#183186358588)

- Popup sau checkout, collection only, 1 lần/session. Guest: localStorage snapshot. Recs: best-sellers, skip món vừa mua
- Check DEV trước LIVE: A mở 6200ms, countdown 23:58:53, mobile width 247px. Đóng / giỏ còn hàng / recs 500 / cart.js fail đúng nhánh
- Push LIVE + GitHub `main`

## 2026-12-17 17:20 — DEV: Remind_checkout_again recs từ best-sellers

- Order block: vẫn snapshot checkout / localStorage (guest) hoặc `customer.orders.first`
- Recommended: bỏ complementary API → `/collections/{handle}/products.json` (default `best-sellers`), skip món vừa mua, limit 2–3
- Theme editor: setting `recommend_collection`
- Chưa push LIVE

## 2026-12-17 16:58 — LIVE: desktop checkout card ngang banner expire (#183186358588)

- Bỏ margin cứng 32rem. Desktop: `margin-top: calc(var(--cart-title-bar-height) + 1.2rem)` = cùng padding main
- Check DEV: 1440/1100 alignDelta **0px** (bannerTop = summaryTop = 228), gap ngang 40px. Mobile margin 0px
- Push LIVE + GitHub `main`

## 2026-12-17 16:52 — LIVE: desktop checkout card sát dưới Total (#183186358588)

- Desktop `margin-top` 38rem → 32rem. Bảng bắt đầu ngay dưới Total món đầu
- Check DEV 1440: giá đáy 470, bảng 476 (cách 6px), gap ngang 40px. 1100: giá vẫn lệch trái 40px. Mobile margin 0px
- Push LIVE + GitHub `main`

## 2026-12-17 16:40 — LIVE: desktop checkout card xuống dưới giá Total (#183186358588)

- Chỉ desktop (`min-width: 990px`): `.cart__footer-wrapper { margin-top: 38rem }`
- Check DEV: 1440 giá đáy 470 / card bắt đầu 536 (cách 66px), 1100 giá đáy 512 / card 536 (cách 24px). Mobile margin 0px
- Push LIVE + GitHub `main`

## 2026-12-17 15:36 — LIVE: cart desktop giá không bị checkout đè (#183186358588)

- Cause: Dawn `width: 50rem` trên `.cart-item__details` làm hàng tràn dưới card checkout
- `component-cart-macorner.css`: table → block, details `width: auto`, cột giá `max-content`
- Check DEV: `check-cart-price-not-covered.js` — 1440 gap 40px (priceRight 910 / summaryLeft 950), 1100 gap 40px
- Push LIVE + GitHub `main`

## 2026-12-16 23:55 — DEV: popup Remind_checkout_again

- Section `overlay-remind-checkout-again` cùng format cart reminder 2, config trong Overlay group
- Collection, 1 lần/phiên; đóng thì không hiện lại đơn đó. Offer mặc định 45% / HYEK45 / 24h
- Check DEV: `check-remind-checkout-again.js` OK — A mở 6945ms, countdown 23:58:53, desktop width 420, mobile width 247. Reload đóng, dismiss giữ, cart còn hàng / cart.js fail không mở
- Chưa push LIVE

## 2026-12-16 23:40 — LIVE: cart trust lines inset khỏi lề (#183186358588)

- `.cart-macorner-trust { padding-inline: 1.6rem }` — 3 dòng không sát lề mobile
- Check: `trustPadLeft=16`, `trustItemLeft=16`
- Push LIVE + GitHub `main`

## 2026-12-16 23:30 — LIVE: cart checkout trust GUI + McAfee (#183186358588)

- Push LIVE: `cart-macorner-sidebar-extras.liquid`, `payment-mcafee-secure.svg`, `component-cart-macorner.css`, `main-cart-footer.liquid`
- Check DEV: `check-cart-checkout-trust-ui.js` OK (6 icons, 3 trust lines, no Buyer Protection, hasMcafee)
- GitHub commit + push `main`

## 2026-12-14 22:15 — PDP: dấu X Preview sót trên gallery (DEV)

- Cause: `.myprintsy-customily-preview-x` còn sau khi đóng Preview / ATC
- Fix: strip chrome khi close; cleanup orphan + pageshow + interval sweep
- Check: `scripts/check-preview-x-cleanup.js`

## 2026-12-14 22:05 — LIVE: ATC Back Loading + tắt popup cũ (#183186358588)

- Push LIVE: `customily-preview-atc.js`, `cart-notification.js`, `product-form.js`
- Fix: Back không kẹt Loading; ATC lại không ra popup; popup disabled cứng
- GitHub commit + push `main`

## 2026-12-14 21:55 — ATC: tắt hẳn luồng popup cũ (DEV)

- User: comment/disable luồng cart-notification, không fallback nữa
- `cart-notification.js`: open / openOptimistic / renderContents early-return
- `product-form.js`: bỏ openOptimistic; fallback = hard `/cart`
- Check: `check-atc-go-cart.js` G

## 2026-12-14 21:50 — ATC: Back rồi ATC lại ra popup cũ (DEV)

- Cause: finishOk tắt `__myprintsyAtcGoCart` trước navigate → product-form kịp `renderContents`; Back còn `aria-disabled` → go-cart không start
- Fix: giữ flag đến unload; pageshow/reset clear aria + đóng popup; click bỏ stale aria
- Check: `check-atc-go-cart.js` F

## 2026-12-14 20:55 — ATC: Back PDP kẹt "Loading…" (DEV)

- Cause: `finishOk` navigate `/cart` không reset nút + gỡ pageshowAbort → bfcache Back giữ Loading
- Fix: clear Loading trước go-cart; pageshow safety net luôn reset UI
- Check: `check-atc-go-cart.js` D + E

## 2026-12-14 00:55 — Cart: thêm McAfee SECURE icon (6 cái, DEV)

- `payment-mcafee-secure.svg` + item thứ 6 trong `cart-macorner-sidebar-extras` (curated row)
- Check: `check-cart-checkout-trust-ui.js` expect 6 icons

## 2026-12-14 00:45 — Cart: checkout dưới nút giống Macorner (DEV)

- User: hàng icon payment gọn, 3 dòng trust (bỏ shipping/taxes), bỏ Buyer Protection
- `cart-macorner-sidebar-extras.liquid`, `component-cart-macorner.css`, `main-cart-footer.liquid`
- Check: `scripts/check-cart-checkout-trust-ui.js`
- Push DEV — chưa LIVE

## 2026-12-14 00:25 — PDP: Shipping & Refund Policies copy (DEV)

- User: đổi nội dung accordion giống ảnh (canvas PO box, intl customs, Replacement & Refund + Shipping here)
- `snippets/shipping-refund-policies-content.liquid` + `main-product` render khi heading match
- Check: `scripts/check-shipping-refund-policies-pdp.js`
- Push DEV — chưa LIVE

## 2026-12-13 23:45 — LIVE: BMSM banner Sofa Cover (#183186358588)

- Push LIVE: `snippets/free-shipping-callout.liquid` (+ `sofa cover` vào bmsm_types)
- GitHub commit + push `main`

## 2026-12-13 23:40 — BMSM banner: thêm Sofa Cover (DEV)

- User: mọi SP product type Sofa Cover hiện Buy More Save More (2/10%, 3/15%, 4+/20%)
- `free-shipping-callout.liquid`: thêm `sofa cover` vào `bmsm_types`
- Check: `scripts/diag-sofa-bmsm.js`
- Push DEV — chưa LIVE

## 2026-12-13 18:30 — LIVE: ATC go-cart + Preview title z-index (#183186358588)

- Push LIVE: `customily-preview-atc.js`, `product-form.js`, `component-cart-macorner.css`
- ATC: không popup → Loading → /cart khi cart sẵn; plain PDP aria-disabled fix; Back không bounce
- Preview: modal trên title bar (hết sáng)
- GitHub commit + push `main`

## 2026-12-13 18:20 — Cart Preview: title bar hết sáng trên overlay (DEV)

- User: bấm Preview → “Shopping Cart (N)” vẫn sáng trên backdrop
- Cause: title bar z-index 2147483001 > modal 10000
- Fix: modal/remove 2147483002; `cart-preview-modal-open` hạ title bar z-index
- GUI only — push DEV

## 2026-12-13 18:10 — ATC: hết cart trống + Back bounce (DEV)

- Bug1: vào /cart rồi mới hiện SP — finishOk sớm (product-form line cartData / early-add) trước khi cart.js có line
- Bug2: Back về PDP rồi bị kéo lại /cart — product-form + go-cart double redirect; bfcache resume ATC
- Fix: chỉ navigate khi cart.js fingerprint đổi; bỏ redirect trong product-form khi go-cart; pageshow persisted → abort
- Push DEV — chưa LIVE

## 2026-12-13 18:00 — ATC plain PDP: aria-disabled chặn /cart/add (DEV)

- User: gnome bedding ATC không vào cart / chưa load xong sp
- Cause: capture `beginAtcGoToCart` set `aria-disabled` trước → `product-form` abort submit → không `/cart/add` → ceiling 8s dump `/cart` trống
- Fix: `setNativeAtcLoading` chỉ `aria-busy` (không aria-disabled); ceiling không đổi cart → `finishFail` ở PDP
- Check C: gnome bedding assert `/cart/add` + `/cart` <5s
- Push DEV — chưa LIVE

## 2026-12-13 17:05 — ATC go-cart: hết kẹt Loading lâu (DEV)

- User: Loading… lâu (tree skirt / plain PDP)
- Cause: race baseline — cartUpdate tới trước khi baseline xong → khóa baseline = cart mới → chờ tới trần 20s
- Fix: `baselineReady`; add trước baseline → finishOk ngay; non-Customily go trên product-form/`/cart/add` OK; Customily vẫn fingerprint
- Push DEV — chưa LIVE

## 2026-12-13 16:55 — ATC: bỏ popup → Loading trên nút → /cart (DEV)

- User: không popup View cart/Checkout; Loading 5→1 trên nút ATC; load xong vào /cart; pipeline add giữ nguyên
- `customily-preview-atc.js`: `beginAtcGoToCart` thay `openOptimistic`; countdown trên ATC; fingerprint gate rồi navigate
- `cart-notification.js` / `product-form.js` đã skip popup khi `__myprintsyAtcGoCart`
- Check: `scripts/check-atc-go-cart.js` (A no popup + Loading + /cart; B thiếu option không vào cart)
- Push DEV — chưa LIVE

## 2026-12-13 03:05 — LIVE: cart header mobile + sticky title/X (#183186358588)

- Push LIVE: `component-cart-macorner.css`, `main-cart-items.liquid`
- GitHub `15920ab` — https://github.com/KieuLoc/Myprintsy_Shopify

## 2026-12-13 03:00 — Cart: hết nhân đôi Shopping Cart title (DEV)

- User: dính 2 hàng Shopping Cart + X
- Cause: pin body giữ bản cũ; cart re-render tạo bản mới trong section; pin lấy body trước → không xóa bản trong cart
- Fix: CSS ẩn `cart-items [data-cart-title-bar]`; JS giữ 1 bản trên body, remove còn lại
- Push DEV — chưa LIVE

## 2026-12-13 02:55 — Cart: padding-top main = title bar (DEV)

- User: vẫn che “Your cart will expire…”
- Bỏ spacer rỗng; `padding-top: var(--cart-title-bar-height)+1.2rem` trên `.cart-page-macorner__main`
- Reset margin Dawn `title-wrapper` / `title--primary` khi pin body; ResizeObserver
- Check: `scripts/check-cart-title-overlap.js` (gap ≥8px)
- Push DEV — chưa LIVE

## 2026-12-13 02:50 — Cart: spacer title bar = chiều cao thật (DEV)

- User: fixed Shopping Cart che banner “Your cart will expire…”
- Spacer 5.6rem thấp hơn bar (X 4.4 + pad) → đo offsetHeight ghi `--cart-title-bar-height`
- Fallback spacer 7.2rem
- Push DEV — chưa LIVE

## 2026-12-13 02:45 — Cart: ẩn Continue shopping trên title bar pinned (DEV)

- Pin lên body → selector `.cart-page-macorner … .underlined-link` không khớp → lộ Continue shopping
- Fix: ẩn `[data-cart-title-bar] .underlined-link`
- Push DEV — chưa LIVE

## 2026-12-13 02:40 — Cart: pin Shopping Cart + X lên body (DEV)

- User screenshot: scroll tới Related items → title/X mất (fixed trong section vẫn tuột)
- Script pin `[data-cart-title-bar]` → `document.body` (cùng pattern sticky checkout)
- z-index cao; nền #fff; re-pin sau cartUpdate
- Push DEV — chưa LIVE

## 2026-12-13 02:35 — Cart: Shopping Cart + X fixed thật (DEV)

- User clarify: lướt xuống Shopping Cart + X bị mất (sticky trong section cart-items → tuột khi sang footer)
- Đổi `position: fixed` + spacer giữ chỗ; desktop `top` = announcement+header
- Revert Subtotal trong sticky checkout đáy (hiểu nhầm)
- Push DEV — chưa LIVE

## 2026-12-13 02:30 — Cart mobile: Subtotal trong sticky checkout đáy (DEV)

- User: scroll xuống dưới Subtotal bị mất
- Sticky bar chỉ có Checkout → thêm hàng Subtotal + giá (`data-hulkapps-cart-total`) phía trên nút
- Tăng padding-bottom body khi sticky hiện
- Push DEV — chưa LIVE

## 2026-12-13 02:25 — Cart: Shopping Cart + X sticky khi scroll (DEV)

- User: title + X cố định phía trên, lướt xuống không mất
- CSS sticky title-row: mobile `top:0` (header ẩn); desktop `top: announcement+header`
- Push DEV — chưa LIVE

## 2026-12-13 02:20 — Cart: ẩn header chỉ mobile (DEV)

- User: ẩn announcement + header trên /cart chỉ mobile; desktop giữ
- CSS: wrap `display:none` trong `@media (max-width: 749px)`
- Push DEV — chưa LIVE

## 2026-12-13 02:15 — Cart: Shopping Cart trên expire + X to hơn (DEV)

- User: Shopping Cart lên trên “Your cart will expire…”; nút X to ra tí
- main-cart-items: title row + X trước expiry banner; X = link về SP đầu tiên (không gift box)
- CSS: close 4.4rem / svg 2.2rem, stroke-width 2
- Push DEV — chưa LIVE

## 2026-12-13 02:10 — Revert LIVE + ẩn header trên /cart (DEV)

- User: thôi sửa nhiều; revert về LIVE rồi chỉ ẩn announcement + header (logo/search) trên /cart
- Pull LIVE #183186358588 → ghi đè local: customily-defer/preview-atc, cart-preview-modal, component-cart-macorner, main-cart-items, theme.liquid
- GUI only: `body:has(.cart-page-macorner) .shopify-section-group-header-group { display:none }` trong component-cart-macorner.css
- Push DEV #186878558524 — chưa LIVE

## 2026-12-13 02:00 — Preview cart = đúng preview khách (chờ Customily sync rồi mới rời PDP) (DEV)

- User: Preview trên cart vẫn tên default; 2 fix trước (01:20, 01:30) SAI — test cũ set `input.value` không gõ → Customily render default
- Root cause thật: navigate /cart ~1.1s, trước khi Customily render → S3 → preview/save → /cart/add (≈3.5s) ⇒ upload bị huỷ, line mất tên + preview + print file
- Revert hết session/data: fallback (01:20, 01:30) — data: 2MB vỡ iOS, session 1 giá trị lộ sang line khác
- Fix: ATC chỉ rời PDP khi `readyToLeavePdp()` = Customily props đã merge vào line (hijack /cart/change ok) + S3 inflight = 0; trần 8s. Hijack cập nhật `earlyAddKey` (key đổi khi đổi properties)
- Cart modal: chỉ đọc preview từ chính line (props → item.image → featured Customily)
- Check mới `check-cart-preview-personalized.js` (gõ tên bằng bàn phím): lần chạy sạch đo được change 4542ms → nav 4658ms, props có tên gõ, preview URL previews/*.jpeg
- Shopify 429 "Verifying your connection" khi chạy liên tục → /cart/add fail → đứng ở PDP (đúng: SP chưa vào giỏ)
- Chưa push LIVE — chờ user

## 2026-12-13 01:30 — Fix Preview cart tên default Stephanie (data: canvas)

- User: Preview trên cart vẫn tên default Stephanie; test chưa?
- Root cause (diag thật): Customily modal = `data:image` canvas, code bỏ data/blob → early-add không có preview → Liquid stamp catalog Stephanie
- Fix: stash data: canvas vào session khi mở Preview/ATC; cart modal ưu tiên session personalized hơn catalog stamp
- Check PASS: `check-cart-preview-customily` (A–E data-url) + `diag-cart-preview-name` (modal isData, không catalog)
- Thumb cart vẫn product featured (cố ý) — chỉ Preview modal dùng canvas/Customily
- Chưa push LIVE — chờ user

## 2026-12-13 01:20 — Fix cart Preview = Customily sau early-add (DEV)

- User: vào cart bấm Preview không ra ảnh Customily (ra catalog/Sophia sample)
- Nguyên nhân: forceEarlyAdd chạy trước khi cache API preview → thiếu `_customily-preview` → Liquid stamp product featured
- Fix: early-add lấy URL từ remembered modal / DOM / session; stash `myprintsy-pending-preview-url`; cart modal resolve fallback session
- Check: `check-cart-preview-customily` (+ case D session fallback) + `check-atc-fast-cart`
- Chưa push LIVE — chờ user

## 2026-12-13 01:10 — Cart: title trên expire + X to hơn (DEV)

- User: Shopping Cart lên trên banner expire; nút X to hơn
- `main-cart-items.liquid`: title row trước `cart-expiry-banner`
- `component-cart-macorner.css`: X hit area 3.6→4.4rem, icon 1.6→2.2rem, stroke 2
- Verify Playwright: title trước banner; close ~44px
- Chưa push LIVE — chờ user

## 2026-12-13 01:00 — ATC→cart sớm nhất (forceEarlyAdd + arm + cart resume)

- User: vào cart sớm nhất không thiếu SP; vào rồi mới load preview/S3; checkout không miss
- Flow: `forceEarlyAdd` ngay ATC (~20ms) → chờ S3/FP arm tối đa **2200ms** → `/cart` (www + preview_theme_id) → cart hydrate jobs từ cart attr + resume FP; checkout chặn nếu còn pending
- Jobs mirror `_myprintsy_production_jobs` cart attributes (survive myshopify→www)
- Đo DEV tumbler: ATC→add **20–24ms** | ATC→URL **~1.4–1.5s** | tổng UI **~1955ms** (trước ~4.3–5s)
- Check PASS: `check-atc-fast-cart`, `check-defer-production`, `check-atc-go-cart` (navMs **2030**), `check-checkout-print-ready` (pending→Loading ở cart; ready→checkout)
- Giới hạn Playwright: S3/FP hits thường 0 trong headless — assert timing/URL/finish.key + checkout gate, không assert item_count
- Chưa push LIVE — chờ user

## 2026-12-13 00:55 — Đo lại ATC→cart (sau fix navigate)

- ATC→add **1163ms** | ATC→URL **2498ms** | tổng UI **3345ms**
- Cold `/cart` DCL **~3.7s** (HTML ~141KB) — trang cart nặng
- Còn room: early-add ngay khi đã có preview cache (không chờ S3 lại); nhẹ HTML cart; `/cart` relative tránh redirect domain

## 2026-12-13 00:50 — ATC→cart nhanh hơn (early-add navigate)

- User: add vào cart tận 4.3s
- Nguyên nhân: fingerprint poll race — baseline lấy sau early add → đợi hijack/~product-form ~4s
- Fix: navigate ngay khi `myprintsy-early-add` / product-form cartUpdate (+ event `myprintsy:early-add`)
- Đo lại: ATC→URL **2490ms** (trước **4313ms**); tổng UI **2878ms** (trước **5065ms**); add **1057ms**
- Check PASS `check-atc-go-cart.js` (navMs ~3004)

## 2026-12-13 00:45 — Đo load vào /cart (DEV tumbler)

- Cold `/cart`: DCL **3300ms**, UI **3598ms**, TTFB **563ms**, HTML ~141KB
- ATC→cart: add **1431ms** → URL /cart **4313ms** → UI sau nav **752ms** → tổng ATC→UI **5065ms**
- Cảm giác lâu chủ yếu = chờ fingerprint/add trước khi navigate (~4.3s), không phải render cart sau nav
- Script: `scripts/measure-cart-load.js`

## 2026-12-13 00:40 — Checkout chắc print file + S3 xong (DEV)

- User: đảm bảo vào checkout thì print file/preview + S3/CDN đã xong
- Trước: gate chỉ khi có job session; timeout 25s vẫn cho vào checkout
- Giờ: luôn check `/cart.js` pending + S3 inflight; resume FP trên cart; timeout → Ở LẠI cart (không checkout)
- Check PASS `scripts/check-checkout-print-ready.js`: B pending→Loading, không /checkout; A ready→checkout
- Check defer vẫn PASS (ATC→add ~1072ms)
- Chưa push LIVE — chờ user
- Giới hạn: S3 body không resume sau unload PDP — dựa FP resume + flag S3; print URL trên line là điều kiện vào checkout

## 2026-12-13 00:35 — Fix Preview cart = Customily (không auto-open)

- User clarify: bấm Preview trên cart vẫn ra ảnh product; không muốn tự mở khi vào cart
- Revert auto-open (`myprintsy-open-cart-preview`)
- Liquid: `data-preview-src` ưu tiên props → `item.image` (Customily) → mới tới product featured
- JS: click Preview resolve từ `/cart.js` nếu stamp còn product; sync stamp khi load
- Check PASS `scripts/check-cart-preview-customily.js`: A stamp product→modal Customily; B không props→product; C không auto-open
- Chưa push LIVE — chờ user

## 2026-12-13 00:25 — Bỏ popup ATC → load nút → /cart (DEV)

- User: ATC nhanh hơn rồi → bỏ cart-notification popup; load trên Add to Cart rồi vào trang cart
- `customily-preview-atc.js`: `beginAtcGoToCart` (fingerprint gate) thay `openOptimistic`
- `product-form.js` + `cart-notification.js`: skip popup khi `__myprintsyAtcGoCart`
- Check PASS `scripts/check-atc-go-cart.js`:
  - B thiếu required: popup=false, stay PDP
  - A happy: busyAt **106ms**, vào /cart **4711ms**, popup=false
- Giới hạn: Playwright `/cart/add` có thể body `{}` — assert URL/UI, không assert số item giỏ
- Chưa push LIVE — chờ user

## 2026-12-13 00:15 — Cart X back về PDP vừa add (DEV)

- User: trang cart thêm dấu X trên → back product vừa mua
- `main-cart-items.liquid` + CSS: nút X góc title
- ATC stash `sessionStorage myprintsy-last-product-url`; click X → URL đó, không có thì fallback line product đầu (không gift box)
- Check PASS `scripts/check-cart-back-x.js`

## 2026-12-13 00:10 — Add-on Gift Box xuống dưới ATC (DEV)

- User: khi load cho add-on box xuống dưới
- `sections/main-product.liquid`: chuyển `addon-gift-box` từ trong `variant_picker` → ngay sau `buy_buttons`
- Tránh box nằm trên ATC khi PDP/Customily load

## 2026-12-12 23:55 — Early ATC: mock S3/CDN + add sớm (DEV)

- User: ATC vẫn load 4–5s (LIVE chưa có defer; DEV còn bottleneck preview+S3+JS)
- Mở rộng `customily-defer-production.js`:
  - Mock S3 upload + CDN HEAD/GET (upload S3 chạy nền)
  - Early `/cart/add.js` ngay sau S3/CDN (~1s) — không chờ ~1.5s JS Customily + FutureProduction
  - Customily `/cart/add` sau → hijack thành `/cart/change` (tránh duplicate)
  - FutureProduction vẫn mock + gắn file in sau; Checkout Loading nếu pending
- Đo tumbler DEV: ATC→`/cart/add` **1080ms** (trước ~4–5s)
- Check PASS `scripts/check-defer-production.js`

## 2026-12-12 23:44 — Đo lại ATC tumbler (user: còn lâu)

- URL user = LIVE (không preview) → `hasDefer: false`, chưa có bản defer
- DEV có defer: FutureProduction→`/cart/add` ~**141ms** (mock OK)
- Bottleneck còn lại sau ATC click (~3.8s trước FutureProduction):
  - ~1.3s preview/url API → ~1.8s S3 upload ×2 → ~3.0s thumb/preview CDN → 3.8s FutureProduction → 4.0s cart/add
- Popup optimistic ~0.4s; cảm giác “lâu” = Customily regenerate preview lúc ATC, không phải chờ production

## 2026-12-12 23:45 — Defer file in Customily → gắn trên cart (DEV)

- User: ATC không chờ production; gắn file in trên cart; Checkout loading nếu chưa xong
- `assets/customily-defer-production.js` (load trước Customily trong `layout/theme.liquid`):
  - Mock `RequestFutureProductionFile` → ATC `/cart/add` sớm + flag `_myprintsy_production_pending`
  - Gọi thật API nền → `/cart/change` gắn `_customily-production-url` / eps / personalization-id
  - Checkout (cart / drawer / notification): nếu pending → `Loading…` tới khi gắn xong (ceiling 25s)
- Đo tumbler DEV: ATC→`/cart/add` **2993ms** (trước ~3.9–4.7s); FutureProduction→add **436ms** (mock)
- Check PASS `scripts/check-defer-production.js` (A happy + B Checkout Loading)
- Giới hạn Playwright: không assert được cart cookie / line sau add

## 2026-12-12 23:30 — Đo thật ATC tumbler → vào cart (DEV)

- Product: mediterranean tumbler variant 53147235156284, Preview rồi ATC
- Bấm ATC → SP vào cart: **5241ms**
  - preview URL ~0.8s → upload preview ~2.7s → RequestFutureProductionFile **3.2→3.7s** → `/cart/add` **3.9→4.7s** → cart.js thấy item **5.2s**
- UI Loading 3s tắt sớm **không** nghĩa là add xong — Customily vẫn ~5s; gate giữ tới fingerprint đổi

## 2026-12-12 23:28 — ATC popup Loading… từ 3s, tắt sớm nếu add xong (DEV)

- User: để loading từ 3s; load xong trước thì tắt sớm
- `armPendingNavigationGate`: đếm `Loading… 3s → 2s → 1s → Loading…`; add xong → `resetCheckoutCountdownButton` clear ngay
- Vẫn không navigate khi chưa có cart change (tránh mất SP)
- Check PASS: mở = `Loading… 3s` (8ms); clear sớm → `Checkout` (0ms)

## 2026-12-12 23:25 — Fix mất SP khi View cart sớm (DEV)

- User ATC tumbler → View cart ngay → /cart không có tumbler (chỉ tree skirt + gift box)
- Nguyên nhân: unlock View cart trước `/cart/add` → rời PDP abort Customily → mất line
- Fix: nút hiện label Checkout/View cart ngay; click bị intercept tới khi `cart.js` fingerprint đổi rồi mới navigate
- Không navigate nếu 20s vẫn chưa add (tránh mất SP)
- Check PASS: labels sẵn **15ms** + gate ON; click View cart khi chưa add → `waiting=true`, không navigate

## 2026-12-12 23:20 — ATC popup: unlock Checkout/View cart ngay (DEV)

- (reverted navigate-early) — gây mất SP; xem 23:25

## 2026-12-12 23:15 — Cart thumb = featured product (không item.image) + early /cart (DEV)

- User: ảnh cart vẫn ra preview vì Customily ghi đè `item.image`; muốn vào cart sớm, file in chạy ngầm
- Thumb: `product/variant.featured_image` (main-cart + drawer) — không dùng `item.image`
- Preview: `data-preview-src` Customily + preload sau paint
- Early cart: khi `/cart/add` bắt đầu → keepalive + redirect `/cart`; cart poll `sessionStorage myprintsy-atc-pending` tới khi item_count tăng
- Ceiling: generate file in vẫn phải xong trên PDP trước khi add (rời sớm hơn = abort Customily)
- Check PASS `scripts/check-cart-thumb-product-image.js`

## 2026-12-12 23:10 — Cart thumb = ảnh product; Preview Customily lazy (DEV)

- User: ATC/cart đừng chờ load preview; ảnh trong cart = product page; bấm Preview mới show; vào cart rồi preload preview sau
- Lần 1 dùng `item.image` — Customily overwrite → vẫn ra preview (sửa ở 23:15)

## 2026-12-12 23:05 — LIVE: header Sign in 1 dòng (#183186358588)

- Push LIVE `assets/base.css` (Sign in nowrap)
- Copy → `myprintsy_github_shopify` + commit `2cf6d45` + push main
- https://github.com/KieuLoc/Myprintsy_Shopify.git

## 2026-12-12 23:00 — Header “Sign in” 1 dòng (DEV)

- User: chữ Sign in bị xuống 2 dòng (Sign / in)
- Nguyên nhân: `.header__icon` width cố định 9.4rem hẹp hơn icon+text
- `base.css`: `.header__icon--account { width:auto; white-space:nowrap }` + `.icon_text { white-space:nowrap }`
- Verify DEV: text rects=1, white-space=nowrap; screenshot `_investigations/header-signin/desktop.png`
- Push DEV #186878558524

## 2026-12-12 22:55 — Revert DEV = pull LIVE mới nhất (#183186358588 → #186878558524)

- User: header mất lại; yêu cầu pull LIVE về DEV, coi như revert từ đầu
- `shopify theme pull --theme 183186358588` → `_live_fresh_pull/`
- Mirror dirs theme (assets/config/layout/locales/sections/snippets/templates) vào workspace
- `shopify theme push --theme 186878558524 --path _live_fresh_pull` — DEV = LIVE snapshot
- Giữ local: scripts/, JOURNAL, .cursor, _* — không đụng

## 2026-12-12 22:50 — Khôi phục mobile drawer = LIVE /cart Macorner (DEV)

- User screenshot LIVE `/cart`: expiry, Shopping Cart(N), Preview, Macorner summary (Total/discount/Subtotal), checkout đỏ+khóa, payments — không phải Dawn drawer
- Mobile CSS full-bleed 100vw + Macorner chrome; ẩn Lunara count/promos/totals/wallets; desktop vẫn ẩn Macorner
- `cart-drawer.js`: refresh `.cart-drawer__macorner-summary` khi đổi qty
- `cart-preview-modal.js`: confirm xóa trên mobile drawer + trang `/cart`
- Check PASS: mobile-live drawer 390/390px checkout rgb(190,41,38) confirm=true; viewport-style mobile #be2926 14px/52px + desktop Lunara

## 2026-12-12 22:45 — ATC drawer giống LIVE: bỏ optimistic + triệt EDD overlay (DEV)

- User: bấm ATC vẫn thấy "Adding to cart…" + khung mờ spinner — không giống LIVE
- LIVE `cart-drawer.js` không có `openOptimistic`; DEV Customily gọi drawer.openOptimistic → dòng pending kẹt
- `customily-preview-atc.js`: có `cart-drawer` thì return (chỉ notification còn optimistic)
- `cart-drawer.js`: xóa openOptimistic/closeOptimistic/clearPending
- EDD `#edd_cart_loading_overlay`: CSS trong theme.liquid + MutationObserver set display:none !important
- Check `scripts/check-atc-drawer-like-live.js`

## 2026-12-12 17:15 — Revert mobile cart drawer về LIVE Dawn; desktop Lunara giữ nguyên (DEV)

- User: mobile giữ như LIVE, desktop giữ DEV hiện tại, không sửa mobile thêm
- Gỡ Macorner mobile khỏi drawer: expiry, Shopping Cart(N), Preview, payments/protection/Keep Shopping, Related, summary Macorner, checkout đỏ+khóa, full-bleed 100vw
- Mobile CSS = Dawn LIVE (40rem / calc(100vw−3rem)); ẩn count/promos/wallets/Lunara subtotal rows — chỉ Estimated total
- Qty pill Macorner chỉ `@media min-width:750px`
- `cart-preview-modal.js`: confirm xóa chỉ trên trang `/cart` (drawer xóa thẳng như LIVE)
- Chat ẩn khi mở drawer: bỏ; vẫn ẩn trên `/cart` (`.cart-page-macorner`)
- Check `scripts/check-cart-drawer-mobile-live.js`

## 2026-12-12 16:50 — Ẩn khung mờ + spinner đè Subtotal trên cart (DEV)

- User: không muốn khung mờ mờ + vòng load che Total/Subtotal khi vào cart
- Nguyên nhân: app Estimated Delivery Days (`edd_zipcode_shared.js` → `#edd_cart_loading_overlay` + `.edd_zip_spin`), không phải theme/Hulk
- CSS `display:none !important` trong `component-cart-macorner.css` + `component-cart-drawer.css` (thắng inline `display:flex` của app)
- Check `scripts/check-cart-edd-overlay-hidden.js` — inject overlay như app, assert ẩn trên /cart + drawer

## 2026-12-12 16:00 — Ẩn nút chat đen trên /cart + khi mở cart drawer (DEV)

- User: bubble Shopify Inbox che Subtotal trên cart
- Trước chỉ ẩn khi `cart-sticky-checkout-visible` → vẫn lộ khi scroll/summary
- CSS: `body:has(.cart-page-macorner)` và `body:has(cart-drawer.active)` ẩn `#ShopifyChat` / inbox / iframe (macorner + drawer + `theme.liquid` `#myprintsy-shopify-chat`)
- Pin script chat: khi /cart hoặc drawer `active` thì set `display:none !important`, rời cart thì gỡ lại
- Check `scripts/check-cart-hide-chat.js` PASS: A /cart display=none; B home block → drawer none → đóng block
- Pin: chỉ set style khi khác (tránh vòng MutationObserver); watch `.active` trên cart-drawer để gỡ inline khi đóng
- Related products trong drawer: đã push DEV trước đó; check recs còn dang dở (chưa PASS xong)

## 2026-12-12 12:30 — ATC mở cart drawer ngay (optimistic), không chờ Customily (DEV)

- Đo thật (mobile, DEV): bấm → drawer 5.9s. Customily: preview url 0.9s → upload S3 1.3s → HEAD 2.5s → RequestFutureProductionFile 4.3s → /cart/add 4.9s → drawer 5.9s. Không dời được bước Customily (file in phải gắn vào line item lúc add)
- Preview drawer vốn đã chỉ tải ảnh Customily khi bấm (data-preview-src), không ảnh hưởng tốc độ
- `cart-drawer.js`: `openOptimistic()` chèn dòng tạm (ảnh SP, tên, option, qty, giá, "Adding to cart…"), khóa Checkout, tăng tạm "Shopping Cart (N)", mở drawer; `closeOptimistic()` (lỗi / trần 15s) gỡ dòng tạm, mở khóa, trả số đếm, giỏ trống thì đóng drawer + về is-empty; `renderContents` dọn trạng thái chờ
- PDP readers dùng lại từ `CartNotification.prototype` (main-product nạp `cart-notification.js` khi cart_type=drawer — file chỉ define class); ảnh = `window.myprintsyPdpCartImage` (variant featured → product featured, 300px) = đúng ảnh dòng thật trong drawer → không nháy ảnh
- `customily-preview-atc.js`: drawer mode gọi `drawer.openOptimistic()` (giữ gate thiếu option bắt buộc); bỏ qua nút ATC trong quick-add-modal (SP khác)
- `product-form.js`: `finally` chỉ bỏ `is-empty` khi add thành công (trước đó lỗi cũng bỏ → giỏ trống mất empty state)
- CSS: `.cart-drawer__pending`, `cart-drawer.is-adding` làm mờ tổng + khóa wallets
- Bug tự bắt: closeOptimistic gọi clearPending trước khi mở khóa → giỏ có hàng + lỗi = Checkout kẹt; đã đổi thứ tự, thêm nhánh E
- `check-cart-drawer-optimistic.js` PASS (Customily thật, /cart/add mock): A mở 163–170ms, dòng tạm đủ tên + ảnh, checkout khóa → giỏ thật mở khóa; B 422 → gỡ + đóng + is-empty + lỗi PDP; C thiếu tên → không mở; D trần 15s → đóng; E giỏ có hàng + lỗi → mở khóa, giữ mở, đếm 3→2. viewport-style, qty-plus, qty-lag, lunara-atc PASS
- Lưu ý test: chạy Playwright dồn dập → Shopify/Cloudflare trả 429 cho PDP, Customily không tải; chờ ~5 phút là hết

## 2026-12-12 11:30 — Drawer mobile: đủ các phần của trang /cart LIVE (DEV)

- User gửi ảnh /cart LIVE, chọn: lấy tất cả · Subtotal + Checkout ghim đáy · thùng rác có popup xác nhận
- `cart-drawer.liquid` (mobile only): banner "Your cart will expire…" (text/10 phút copy từ `templates/cart.json`, snippet không đọc được settings của section), tiêu đề "Shopping Cart (N)" (`data-cart-title-count`, `syncCartTitleCount` có sẵn), nút Preview dưới ảnh (src: customily preview → thumb → ảnh 1400), Payment Methods + Buyer Protection + Keep Shopping trong vùng cuộn (`cart-macorner-sidebar-extras`); nạp `cart-expiry-banner.js` + `cart-preview-modal.js`
- Fix bug của lượt trước: đổi qty chỉ refresh `.cart-drawer__totals` → summary mobile đứng số cũ. `cart-drawer.js` thêm `.cart-drawer__macorner-summary` vào getSectionsToRender
- `cart-expiry-banner.js`: cập nhật mọi banner (querySelectorAll; /cart giờ có 2 banner) + guard nạp 2 lần
- `cart-preview-modal.js`: guard nạp 2 lần; popup xác nhận xóa áp dụng cả `cart-drawer-items` khi `max-width:749px` (desktop drawer vẫn xóa thẳng)
- CSS: desktop ẩn banner/tiêu đề mobile/Preview/extras (scope `cart-drawer` để thắng macorner css trên /cart); mobile ẩn "Your cart", Preview căn giữa ảnh
- Check PASS: viewport-style (banner 09:58, Preview mở/đóng + lệch tâm 0px, summary $20.00 USD + title 2 sau +, Keep = 0 request, Remove = qty 0; desktop không hỏi, không hiện phần mobile), qty-plus (sửa bước trash bấm Remove trong popup), qty-lag, lunara-atc (lần 1 timeout mạng, chạy lại pass). Probe /cart: 2 banner cùng 09:59, popup xóa gửi đúng 1 request. Liquid 0 error

## 2026-12-12 10:30 — Cart drawer mobile = giao diện trang /cart LIVE, full màn (DEV)

- User: mobile không phải drawer Dawn cũ, mà giống trang `/cart` LIVE (Macorner) + full màn 100% ngang
- Snippet mới `cart-macorner-totals.liquid` (Total / Product discount / Order discount / Subtotal / You're saving) — tách nguyên văn từ `main-cart-footer.liquid`, section giờ render snippet (truyền label section settings)
- `cart-drawer.liquid`: bỏ discount list kiểu cũ, thêm `.cart-macorner-summary.cart-drawer__macorner-summary` (discount code + snippet), icon khóa trong Checkout, link `component-cart-macorner.css` media mobile only
- CSS mobile: drawer `100vw` (`100%` bị `#CartDrawer` co theo nội dung → 374px), ẩn thead/totals Lunara/tax-note/wallets/badge/promos; item grid 38% ảnh, tên navy, giá 18px đậm; checkout đỏ #be2926 bo 14px viết hoa; pill qty dùng chung 2 viewport (block chuyển ra ngoài media desktop, giữ nguyên rule)
- Desktop: ẩn summary + icon khóa, còn lại không đổi
- `check-cart-drawer-viewport-style.js` PASS: mobile 390/390, checkout rgb(190,41,38) 14px/52px, summary #ececec, total #c60c30, pill 128; desktop 0px/52px, không đỏ/không viết hoa/không summary. qty-plus, qty-lag, lunara-atc PASS. /cart + section cart-drawer render 200, 0 Liquid error
- Giới hạn: Shopify chặn cookie cart với automation → không render được giỏ thật có hàng, test dùng fixture DOM

## 2026-12-12 09:30 — Cart drawer: desktop Lunara, mobile về giao diện cũ (DEV)

- `component-cart-drawer.css` chia 3 khối: logic chung (is-empty, giá mờ khi pending) · mobile `max-width:749px` = CSS drawer LIVE · desktop `min-width:750px` = Lunara
- Mobile ẩn: badge đếm, free-ship/BMSM, Subtotal + dòng discount mới, wallets; hiện lại discount list kiểu cũ (`.cart-drawer__legacy-discounts` trong `#CartDrawer-Totals`); qty Dawn, checkout bo như cũ, drawer rộng viewport−30
- Pill qty drawer chuyển từ `component-quantity-macorner.css` sang khối desktop; bỏ link macorner khỏi `cart-drawer.liquid`
- Checkout desktop chốt đúng cái đang hiển thị (52px, font 1.5rem): rule 64px cũ đã bị selector `.button` đè từ 00:54
- Check mới `scripts/check-cart-drawer-viewport-style.js` PASS (fail trước push): desktop radius 0 / 52px / pill 128; mobile radius 25px / 47px / drawer 360px; +/−/trash/pending 0.35/empty pass cả 2
- Snapshot desktop trước/sau push: 0 khác biệt (61 phần tử × 20 thuộc tính, 1280 + 1000px). qty-plus, qty-lag, lunara-atc PASS
- Test fix: glob `**/cart**` không bắt `/cart/change` → request thật trả giỏ trống; dùng so khớp pathname
## 2026-12-12 01:22 — Sign in 1 dòng

- Root: `.header__icon` width `9.4rem` quá hẹp cho "Sign in"
- Fix: account `width:auto` + `.icon_text { white-space: nowrap }`
## 2026-12-12 01:15 — Siết gap Shop Pay ↔ Apple Pay

- Root: wallet trong closed shadow DOM → `ul` gap không ăn; dùng `--shopify-accelerated-checkout-row-gap: 4px`
- Check out / ctas gap cũng `4px` cho đồng bộ
## 2026-12-12 01:03 — Checkout dịch xuống = gap wallet

- `margin-top: 0.8rem` trên Check out + `cart__ctas` gap `0.8rem` (= Shop Pay ↔ Apple Pay)
## 2026-12-12 00:54 — Checkout vẫn bo: fix ::before/::after

- Root: Dawn `.button` bo qua `::before`/`::after` (`--buttons-radius`), set radius trên nút không đủ
- Fix: `border-radius: 0 !important` trên button + ::before/::after + wallet [role=button]
## 2026-12-12 00:36 — Checkout drawer: chữ nhật (border-radius 0)

- `.cart-drawer .cart__checkout-button` bỏ bo góc (0.4rem → 0)
## 2026-12-12 00:24 — Qty min=1 + empty full-screen mobile

- Minus không về 0: `Math.max(1, min)` trong cart.js; liquid `min="1"` (drawer + cart page)
- Xóa chỉ qua `cart-remove-button` (thùng rác)
- Empty drawer mobile: `100dvh`, ẩn footer, center copy/CTA (Lunara)
## 2026-12-12 00:22 — Checkout button vuông như wallets

- `.cart__checkout-button` `border-radius: 0.4rem` (bỏ pill 999px)
## 2026-12-12 00:20 — Mobile cart drawer compact (Lunara)

- Drawer full-bleed; thumb 7.2rem vuông; gap/padding siết; title 2 dòng; qty pill nhỏ hơn
- Chỉ `@media max-width:749px` trong cart-drawer + quantity-macorner
## 2026-12-12 00:15 — Qty→0 drawer trắng xóa

- Root: `drawer__inner-empty` chỉ Liquid khi cart empty lúc load; qty→0 gắn `is-empty` nhưng không có HTML → trắng
- Fix: luôn render empty state; CSS ẩn khi có item; JS clear CartItems/Promos khi item_count=0
## 2026-12-12 00:10 — Qty change không remount Checkout/wallets

- Root: section replace cả `#CartDrawer-Footer` → Shop Pay/PayPal/GPay nhảy
- Fix: chỉ replace `.cart-drawer__totals`; CTAs giữ nguyên
## 2026-12-12 00:05 — Mờ cả giá gạch `<s>` khi pending

- `setPricePending` không còn skip thẻ `S` — `$359` gạch mờ giống line/subtotal
## 2026-12-11 23:58 — Sync giá gạch ngang line (359)

- Root: `syncCartLinePrices` bỏ qua `<s>` → original line ($359.96) không load khi đổi qty
- Fix: sync cả `original_line_price` (`<s>`) + `final_line_price`; delay 120/400ms thắng Hulk
## 2026-12-11 23:55 — Giá: mờ cũ → hiện đúng (bỏ nhảy sai)

- Bỏ optimistic Subtotal/line $ (hay nhảy sai vì discount)
- `setPricePending`: mờ giá cũ lúc chờ `/cart/change`, xong mới hiện $ đúng
- Qty vẫn nhảy ngay; check assert pending + không đổi $ sớm
## 2026-12-11 23:50 — Optimistic Subtotal / Estimated total

- (superseded) từng nhảy totals ngay — đổi sang dim-pending vì $ tạm sai khi có discount
## 2026-12-11 23:45 — Cart drawer qty pill GUI vỡ sau bấm +

- Root: drawer chỉ dính nửa style Macorner (`quantity-popover` màu) + Dawn border → `+` tràn ra ngoài pill
- Fix: full Macorner pill cho `.cart-drawer quantity-input`; load `component-quantity-macorner.css` trong cart-drawer
- Push DEV `#186878558524`
## 2026-12-11 23:35 — Qty +: selftest tử tế + fix đè host

- Selftest `check-cart-drawer-qty-plus.js`: assert 2→3→4→5 instant+sticky; nhánh max=2 không lên; cookie banner ăn click
- Fix: ghi `input.value` trực tiếp khi bấm +/-; `onCartUpdate` không còn `replaceWith(cart-drawer-items)`; `updateLiveRegions` null-safe
- Push DEV `#186878558524` `assets/cart.js`
## 2026-12-11 20:15 — Slide coriander: cụm từ dễ hình dung

- "Add it at the end" → "Sprinkle the leaves on top"
## 2026-12-11 20:10 — Game guess: câu nháp đổi thành nai

- Ảnh `deer.jpg`; đáp án deer (đúng) / elk / cat / dog. Bỏ dog.jpg
## 2026-12-11 20:06 — Game guess: bỏ dòng hướng dẫn tiếng Việt ở màn Start

- `guess.html` màn bắt đầu không còn đoạn “Câu đầu là câu nháp…”
## 2026-12-11 20:05 — Game guess: câu nháp con chó

- `guess.html`: vòng đầu là practice (ảnh chó, dog/cat/bird/fish), không cộng điểm; sau đó mới 6 rau, max vẫn 96
## 2026-12-11 23:20 — Qty +/- optimistic: số nhảy ngay

- Bấm +/−: `applyOptimisticQuantity` tăng số + badge ngay; line price optimistic
- `/cart/change` xong mới refresh Footer/Promos/Count + sync giá — không replace CartItems (tránh đè số)
## 2026-12-11 23:15 — Fix +/- kẹt ở 2 (không lên 3)

- Root: QI dùng `event.target.name` (click icon SVG → nhầm stepDown) + race ignore/change
- Fix: cart.js capture tự +/− qty + `stopImmediatePropagation`; QI dùng `currentTarget.name`
## 2026-12-11 23:05 — Fix cart drawer +/- qty lag

- Root: mỗi bấm +/- fire **2×** `cart/change` (click + change debounce) + replace cả `.drawer__inner`
- Fix: ignore change sau click; update surgical `#CartDrawer-CartItems` / Promos / Footer / Count
## 2026-12-11 23:00 — Cart drawer: Subtotal + BMSM upsell

- Footer: Subtotal → discount lines → Estimated total (giống mẫu Lunara)
- Top: BMSM “Add 1 more… save %” chỉ khi cart có type cloak/hoodie/… (cùng list `special-coupon`); tier 2/10 · 3/15 · 4+/20
## 2026-12-11 22:55 — Cart drawer: fix wallet lệch phải

- Shop Pay/PayPal bị `component-cart.css` (`max-width:36rem` + `justify-content:flex-end`) đẩy phải
- Override drawer: wallets full-width, `flex:1` đều dưới Check out
## 2026-12-11 22:50 — Cart drawer: Check out desktop to bự

- `.cart__checkout-button` pill + min-height desktop **6.4rem**, font 1.7rem (giống mẫu Lunara)
## 2026-12-10 23:45 — DEV: Lunara-style ATC drawer (#186878558524)

- `cart_type=drawer`; collection Choose/quick-add; Customily card → View full details / PDP
- Drawer: count badge + free-ship bar + checkout/wallets; ATC bridges ưu tiên cart-drawer
- Check `scripts/check-lunara-atc-drawer.js` PASS: drawer mở **415ms** sau ATC mock; fail ATC drawer không mở; collection 8/8 gate Customily
- Giới hạn: Playwright `/cart/add` không giữ cookie giỏ — assert UI/timing/request. Chưa push LIVE — xin phép
## 2026-12-10 23:15 — Probe Lunara Bedding ATC UX (read-only)

- Collection: CTA **Choose** → `dialog.quick-add-modal` (size + qty + ATC) → POST `/cart/add.js` → **theme-drawer** cart
- Drawer: free-ship + BMSM prompts, line item qty/remove, discount, Checkout + Shop Pay/PayPal/GPay; no “Complete your set”
- Artifacts: `_investigations/lunara-atc/` (screens + `report2.json`)
## 2026-12-08 01:30 — SPEAKER-NOTES sync với slide mới

- Cập nhật đủ 14 slide: phrases kitchen, Show Vietnamese, nút game
## 2026-12-08 01:18 — Green onion: cụm từ đa món

- Giữ trứng rán; phrases: chop / pho / eggs / garnish
## 2026-12-08 01:13 — Slide món: bỏ "Use it fresh"

- Gỡ cụm Use it fresh khỏi các slide kitchen còn dùng
## 2026-12-08 01:12 — Slide món: keyword → cụm từ

- 6 slide in the kitchen đổi chips thành phrases dễ nhìn khi nói
## 2026-12-08 01:05 — Slide vocab: che nghĩa Việt + nút hiện

- 6 slide vocabulary: `.vi` ẩn sẵn, nút Show/Hide Vietnamese
## 2026-12-08 01:00 — Game guess: điểm = 16 − số ô đã lật

- Đoán đúng sớm điểm cao (lật 1 ô = 15); max cả game 96; sai = 0
## 2026-12-08 00:52 — Slide thanks: nút vào game

- `index.html` slide cuối thêm CTA `Play guess the herb` → `guess.html`
## 2026-12-08 00:50 — Game puzzle: 4×4 + auto 1s

- `guess.html`: lưới 4×4, nút Auto every 1s, đáp án chỉ tiếng Anh
## 2026-12-08 00:45 — Game ôn rau thơm: puzzle lật mảnh

- `teaching-slides/herbs/guess.html` — ảnh lá chia mảnh, lộ dần, 4 đáp án đoán từ
## 2026-12-08 00:20 — LIVE: Today's Exclusive sát giá + XMAS26 đỏ (#183186358588)

- No-discount PDP: note ngay dưới $89.99 (2px), XMAS26 `#e50914`; check PASS rồi push LIVE + GitHub
## 2026-12-08 00:05 — PDP no-discount: Today's Exclusive sát $89.99, XMAS26 đỏ

- Note kéo sát giá sale: đo **2px**. XMAS26 `#e50914` cùng màu giá sale; `20%` giữ đen.
- Check `scripts/check-pdp-exclusive-note.js` PASS.
## 2026-12-08 00:20 — Slide rau thơm: bún bò Huế, bỏ bay leaf, hành

- Basil → bún bò Huế; bỏ lá nguyệt quế; chives → green onion (hành)
- Bỏ dòng Say it trên slide phiên âm; deck còn 14 slide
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










