# MyPrintsy — Hướng dẫn config trên Shopify Admin

Tài liệu này liệt kê **những gì merchant / ops có thể tự chỉnh** trên Shopify Admin (Theme Editor + vài chỗ Admin ngoài theme), **không cần sửa code**.

> Theme overlays nằm trong group **Overlay** (aside). Desktop và mobile là **2 section riêng** — đổi desktop không tự sang mobile.

---

## 1. Mở đúng chỗ chỉnh

| Việc | Đường dẫn |
|------|-----------|
| Bật/tắt popup, đổi chữ, timing, ảnh, Klaviyo form ID, promo code | **Online Store → Themes → Customize** → chọn theme (LIVE hoặc DEV) → panel trái → section group **Overlay** |
| Announcement bar (Free Shipping / BFCM…) | Customize → **Header** → **Announcement bar** |
| Mã giảm giá thật (phải khớp code trên popup) | **Admin → Discounts** |
| Form email / nút GET IT NOW · MAYBE LATER (Klaviyo embed) | **Klaviyo → Sign-up forms** (form ID khớp setting theme) |
| Ẩn popup sau khi khách vừa order | **Settings → Customer events** → Custom Web Pixel (xem §7) |

**Theme IDs (tham chiếu repo):**

| Role | Theme ID |
|------|----------|
| DEV (Overlays) | `186878558524` |
| LIVE | `183186358588` |

Preview DEV: `https://myprintsy-3.myshopify.com?preview_theme_id=186878558524`

---

## 2. Bản đồ overlay (ai mở ai)

```text
Khách browse (giỏ trống)
  └─ Welcome (desktop/mobile) ──submit email──► Welcome Step2 (+ teaser sau khi đóng)

Khách đã có item trong giỏ (+ đã “visit cart” theo rule)
  └─ Cart Reminder 2 (đang bật) ──submit──► Success Opt-in 2
     (Cart Reminder 1 đang tắt trong overlay-group — giữ làm bản cũ)

Peer cooldown ~2 phút: Welcome và Cart Reminder không đè nhau ngay.
```

**Trạng thái mặc định trong `overlay-group.json` (export theme):**

| Section | Enabled |
|---------|---------|
| Cart reminder (CR1) desktop/mobile | `false` |
| Cart reminder 2 (CR2) desktop/mobile | `true` |
| Welcome desktop/mobile | `true` |
| Welcome Step2 / Success Opt-in 1 & 2 | Không có checkbox Enable — mở bằng JS sau submit |
| Exit intent / Newsletter / Privacy… | Tùy store (nhiều cái `false`) |

> CR1 và CR2 dùng chung `storageKey = cart-reminder-popup`. **Chỉ nên bật một “thế hệ”** (hiện tại: CR2). Bật cả hai dễ xung đột session/frequency.

---

## 3. Phân loại: Admin được đụng vs phải nhờ dev

### ✅ Config trên Theme Editor (không cần code)

- Bật/tắt Welcome, CR1, CR2 (`Enable …`)
- Timing: delay, inactivity, browse, after ATC, frequency cap, once/session, ẩn sau order
- Ẩn trên homepage / danh sách URL loại trừ
- Copy: heading, subtext, label nút, dismiss, countdown label
- Ảnh desktop/mobile, màu (Welcome / Step2)
- `klaviyo_form_id` / list ID
- Promo code gắn Success Opt-in (`promo_code_filled` / `promo_code_empty` / Welcome `promo_code`)
- CR2: `force_show` (preview/QA)
- Announcement bar: text block, màu scheme, auto-rotate

### ⚠️ Admin ngoài theme (vẫn “chủ động”, không sửa Liquid)

- **Discounts**: tạo/sửa code trùng với code trên popup
- **Klaviyo form builder**: label/style nút embed (GET IT NOW, MAYBE LATER, field email) khi form đang live embed
- **Customer events pixel**: ghi `localStorage` sau checkout để `order_suppression_days` có hiệu lực

### ❌ Không config bằng Admin (cần đổi code / CSS)

- Layout/spacing/radius đặc thù CR2, sticky announcement, size nút X close
- Logic giá cart (Total / Savings / gạch compare_at)
- Peer cooldown 2 phút (hard-code JS)
- Gift box pricing, ATC popup behavior
- Selector CSS “chỉ CR2” vs CR1

---

## 4. Timing — ý nghĩa từng ô (Welcome / CR1 / CR2)

Áp dụng cùng bộ field trên Welcome và Cart Reminder (desktop + mobile mỗi bên một bản).

| Setting (Theme Editor) | Ý nghĩa |
|------------------------|---------|
| **Return visit delay** | Delay khi khách quay lại site (giây) |
| **Inactivity time** | Không tương tác đủ X giây → xét show |
| **Browse auto-show delay** | Tự hiện sau X giây browse |
| **After add-to-cart auto-show delay** | Delay riêng sau khi add to cart |
| **Frequency cap** | Không show lại trước X **giờ** (localStorage) |
| **Frequency cap (seconds, dev override)** | Override ngắn cho QA; `0` = dùng giờ ở trên |
| **Show only once per session** | Một lần / tab session |
| **Hide after completed order** | Ẩn X ngày sau order (cần pixel §7) |
| **Disable on homepage** | Không chạy trên `/` |
| **Not displayed on other pages** | Mỗi dòng một path, vd `/pages/…` |

**Cart Reminder thêm điều kiện runtime (không phải ô setting):**

- Giỏ phải có item
- Đã đánh dấu “visited cart” (vào `/cart`)
- Không show trên cart/checkout (trừ path auto-show cart nếu có)
- Peer cooldown với Welcome

**CR2 only:**

| Setting | Ý nghĩa |
|---------|---------|
| **Force show (preview / QA)** | Ép hiện để soi UI — **tắt trên LIVE** sau khi test |

---

## 5. Chi tiết từng overlay (field hay dùng)

### 5.1 Welcome — `Welcome (desktop)` / `Welcom (mobile)`

| Nhóm | Field tiêu biểu | Ghi chú |
|------|-----------------|--------|
| Power | Enable desktop/mobile welcome | Desktop ≠ mobile |
| Timing | như §4 | |
| Visibility | excluded pages, excluded product codes | |
| Images | Left/Top image, panel background | |
| Copy | Eyebrow, Heading, Subtext + màu | |
| Promo | Promo code | Code hiển thị / gắn flow Step2 |
| Klaviyo | Form ID, List ID | Default desktop `VtBEnx` / mobile `R96Af3` (kiểm tra lại trên store) |
| Buttons | Button label + màu, Dismiss label | |

Sau submit thành công → **Welcome Step2** (không có Enable riêng).

### 5.2 Welcome Step2 — desktop / mobile

| Nhóm | Field |
|------|--------|
| Images | Left/Top + nền panel |
| Content | Heading, promo code box, info, timer label, countdown hours, help text + màu |
| Buttons | 1–2 CTA + link; mobile thêm button 3; màu nút |
| Teaser (sau đóng) | Label, màu bar, icon `gift` \| `christmas` |

### 5.3 Cart Reminder 2 (đang dùng) — desktop / mobile

| Nhóm | Field | Ghi chú |
|------|--------|--------|
| Power | Enable, Force show | |
| Timing / visibility | như §4 | |
| Content | Heading line 1–2, promo banner title, Expires prefix, countdown minutes | |
| Empty cart copy | Heading khi giỏ trống | |
| Cart items | Max items shown | |
| Klaviyo | Form ID, list IDs, email placeholder | Desktop/mobile form ID có thể khác |
| Codes | Promo code (cart has items) / (empty cart) | Truyền sang Success Opt-in 2 |
| Fallback labels | Button label, Dismiss | Khi Klaviyo chưa load; **nút thật trên embed thường lấy từ Klaviyo** |

### 5.4 Cart Reminder 1 (bản cũ — đang tắt)

Cùng họ timing/Klaviyo/promo. Layout đỏ/gold cổ điển. Chỉ bật nếu cố ý rollback — nhớ **tắt CR2**.

### 5.5 Success Opt-in / Success Opt-in 2

Mở sau khi Cart Reminder (1→SOI1, 2→SOI2) submit Klaviyo thành công.

| Nhóm | Field |
|------|--------|
| Image | Product / hero |
| Copy | Eyebrow, heading parts, subtext/disclaimer, hurry label, countdown minutes |
| Buttons | Primary label + URL, dismiss label |

**Promo code trên SOI:** ưu tiên code từ Cart Reminder (`promo_code_filled` / `empty`) lúc submit; copy trên SOI mobile (`heading_prefix`…) là hiển thị — giữ đồng bộ với Discounts.

CTA checkout có thể đi qua `/discount/{CODE}?redirect=/checkout` khi link trỏ checkout.

---

## 6. Announcement bar (Header)

**Customize → Header → Announcement bar**

| Có thể làm trên Admin | Cách |
|----------------------|------|
| Đổi nội dung dòng chữ | Sửa block **Announcement** (text) |
| Màu nền / chữ | Color scheme của section |
| Nhiều dòng + xoay | Bật auto-rotate + tốc độ |
| Highlight mã (vd BFCM26 vàng gạch chân) | Theme đã bọc class `.announcement-bar__code` — **giữ nguyên pattern mã trong text** (BFCM26 / BFCM) |

Sticky bar + khoảng cách logo: đã xử lý trong CSS theme — không có ô setting riêng.

---

## 7. Order suppression (pixel)

Setting **Hide after completed order (days)** chỉ hoạt động nếu Custom Web Pixel ghi đúng key localStorage mà theme đọc (thường dạng liên quan `cart-reminder-…` / order timestamp — xem note trong schema section Cart Reminder).

Checklist:

1. Settings → Customer events → pixel đang publish  
2. Pixel fire trên `checkout_completed`  
3. Test: hoàn tất order thử → refresh storefront → Welcome/CR không hiện trong cửa sổ ngày đã set  

---

## 8. Checklist đổi campaign (ops)

Khi đổi mùa sale (đổi % / mã):

1. **Discounts** — tạo code mới, tắt code cũ  
2. Theme Overlay — Welcome `promo_code`, CR2 `promo_code_filled` / `empty`, Step2 `promo_code`  
3. SOI copy nếu hardcode mã trên mobile heading  
4. **Klaviyo form** — copy/offer trong form nếu có  
5. Announcement bar text + mã  
6. Preview **DEV** → hard refresh → test desktop + mobile  
7. Mới publish / push **LIVE**  

---

## 9. Desktop vs mobile — quy tắc vàng

1. Mỗi overlay “cặp” = 2 section. Sửa một bên phải soi bên kia.  
2. Form Klaviyo ID desktop/mobile thường **khác nhau**.  
3. Theme Editor preview: chọn đúng viewport hoặc mở preview URL trên điện thoại.  
4. `Force show` CR2: chỉ QA — tắt trước khi coi LIVE xong.

---

## 10. File schema nguồn (cho dev)

| Section file | Tên trên Editor (ước lượng) |
|--------------|----------------------------|
| `sections/overlay-welcome-popup.liquid` | Welcome (desktop) |
| `sections/overlay-welcome-popup-mobile.liquid` | Welcom (mobile) |
| `sections/overlay-welcome-step2.liquid` | Welcome-Step2 |
| `sections/overlay-welcome-step2-mobile.liquid` | Welcome-Step2 (mobile) |
| `sections/overlay-cart-reminder-2-popup.liquid` | Cart reminder 2 |
| `sections/overlay-cart-reminder-2-popup-mobile.liquid` | Cart reminder 2 (mobile) |
| `sections/overlay-cart-reminder-popup.liquid` | Cart reminder (desktop) |
| `sections/overlay-cart-reminder-popup-mobile.liquid` | Cart reminder (mobile) |
| `sections/overlay-success-opt-in*.liquid` | Success opt-in / 2 |
| `sections/overlay-group.json` | Thứ tự + enabled defaults |
| `sections/announcement-bar.liquid` | Announcement bar |

Khi nghi ngờ “ô này có trên Admin không?” → mở `{% schema %}` cuối file section tương ứng.

---

## 11. Giới hạn nên nói rõ với team

- Đổi **label nút** trên CR2 đang embed Klaviyo: sửa trên **Klaviyo**, không chỉ `button_label` theme (label theme = fallback).  
- Frequency / once-per-session lưu **trình duyệt khách** (localStorage / sessionStorage) — clear storage khi QA.  
- Automation Playwright **không** tin được số item cart cookie từ `/cart/add.js` (Shopify chặn) — test UI bằng Theme Editor / tay.  

---

*Cập nhật theo schema theme export MyPrintsy Overlays. Nếu schema section đổi, cập nhật lại file này.*
