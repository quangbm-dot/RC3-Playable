# Style guide — ảnh header cho thẻ interactive (semi-real)

Dùng khi làm interactive cho **truyện mới** (cùng format V81). Mỗi thẻ interactive có **1 ảnh dải ngang 4:1** theo đúng cảnh của thẻ đó.
Ví dụ đã làm: `the-cursed-blood` → `src/assets/interactive/optimized/box-banner-1..4.jpg`.

## 1. Phong cách cần đạt

**Semi-real, điện ảnh** — giống `the-cursed-blood-baner.png` / cover: như bìa sách dark-fantasy cao cấp hoặc một frame phim.

| Nên có | Không được |
|---|---|
| Khuôn mặt người thật, da có texture tự nhiên | Cartoon, anime, comic, vector phẳng |
| Lông sói/thú thật, chất liệu vải/da/gỗ tin được | Tranh minh họa "painterly", 3D stylised |
| Ánh sáng điện ảnh, sương/tuyết khối (volumetric), chiều sâu trường ảnh nông | Chữ, tiêu đề, logo, watermark, viền khung |
| Bảng màu lạnh xanh-xám (night/snow) + vài điểm ấm hổ phách | Màu bão hòa chói, trông "AI sticker" |
| Film grain nhẹ | Dải đen (letterbox) ở trên/dưới ảnh |

> Bài học: lần đầu dùng chữ "painterly cinematic fantasy illustration" → ra **minh họa/hoạt hình**, bị loại.
> Phải nói thẳng *"semi-realistic, photographic, film still"* và liệt kê *"NOT cartoon / anime / painterly illustration"*.

## 2. Khối STYLE (dán đầu mọi prompt)

```
The two attached images are the EXACT art direction to match: a semi-realistic, photographic cinematic look, like a premium dark-fantasy
book cover or a film still - realistic human faces with natural skin texture, realistic wolf fur, believable lighting, volumetric snow and mist,
shallow depth of field, subtle film grain, desaturated cold blue-grey palette with a few warm amber accents. The heroine must look like the woman
in the references (dark wavy hair, pale skin, dark fur-trimmed cloak); the wolves look like the realistic black wolf with amber eyes in the references.
STRICTLY NOT cartoon, NOT anime, NOT comic, NOT flat vector, NOT painterly illustration, NOT stylised 3D.
Compose an ultra-wide panoramic frame; every important subject sits in the central horizontal band, with empty sky/ceiling/floor above and below.
No text, no letters, no title, no logo, no watermark, no border.
```

Đổi các cụm theo truyện mới: mô tả nhân vật chính / sinh vật / bảng màu / bối cảnh. Giữ nguyên phần "STRICTLY NOT…" và "central horizontal band".

## 3. Ảnh tham chiếu (quan trọng nhất)

Gửi kèm **2 ảnh** cùng prompt (tham số `inline_data`):
1. **Cover của truyện** (`src/assets/cover/<slug>-cover.png`) — giữ nhân vật/sinh vật nhất quán.
2. **Phần nghệ thuật của banner gốc**, **cắt bỏ phần chữ title** (ví dụ lấy 62% bên trái) — để khóa phong cách bán thực.
   Nếu để cả chữ title, model hay vẽ chữ vào ảnh.

## 4. Prompt từng cảnh — công thức

```
Scene: <nơi chốn + thời điểm + thời tiết>. <nhân vật chính ở đâu, đang làm gì, biểu cảm>. <nhân vật phụ / vật thể quan trọng>.
<ánh sáng + không khí>. (các chi tiết CẤM nếu cần: "no animals in the window")
```

Mỗi cảnh phải bám đúng **câu hỏi của thẻ** (prompt + tình huống), ví dụ:

| Thẻ | Cảnh đã dùng |
|---|---|
| Mẹ ngửi mùi tuyết | Cửa longhouse ngày Midwinter, người mẹ nghiêm nghị chỉnh cổ áo con gái, tuyết tan trên tóc cô, sói đen ở nền |
| Owen bên vai | Trong longhouse, cạnh trụ chạm khắc, cô cầm khay, anh trai cầm cốc mead tựa vai, lửa trại phía sau |
| Cole qua sống núi | Sống núi đêm trăng, sói nâu chạy qua đỉnh, sói xám mắt hổ phách đứng nhìn theo, hơi thở bốc khói |
| Phòng giặt, dấu trăng hiện ra | Phòng gỗ nhỏ, chồng khăn gấp, cửa sổ phủ tuyết (không có con vật), cô nhìn dấu trăng bạc phát sáng trên cổ tay |

## 5. Thông số sinh ảnh

| Mục | Giá trị |
|---|---|
| Model | `gemini-3-pro-image` (chất lượng tốt nhất; `gemini-2.5-flash-image` rẻ nhưng hay ra phong cách minh họa) |
| Endpoint | `POST /v1beta/models/<model>:generateContent`, header `x-goog-api-key` |
| Body | `contents[0].parts = [text, inline_data(cover), inline_data(banner_art)]` |
| Config | `generationConfig.responseModalities = ["IMAGE"]`, `imageConfig.aspectRatio = "21:9"` (tỉ lệ rộng nhất hỗ trợ; sau đó **cắt 4:1**) |
| Số bản | 2 phương án / cảnh, chọn bản đẹp nhất |
| Key | File `gemini_api_key.txt` ở `Playable_Project/` (dòng không bắt đầu bằng `#`). **Không** ghi key vào code/commit/log. |

## 6. Chọn ảnh & cắt

- Loại bản có **dải đen** trên/dưới, có **chữ**, có nhân vật quái (ví dụ sói người), có chi tiết thừa gây hiểu lầm.
- Cắt thành **4:1**: chiều cao = chiều rộng / 4, chọn vị trí `top` để mặt, tay, vật chính nằm trong dải.
- Resize **1000×250**, JPEG **q76**, progressive → khoảng **25–40 KB/ảnh** (4 ảnh ≈ 130 KB).

## 7. Cách chạy nhanh

```bash
# 1) sinh ảnh ứng viên theo spec (xem docs/interactive-banner-scenes.the-cursed-blood.json)
python automation/gen-interactive-banners.py generate --spec docs/interactive-banner-scenes.<slug>.json \
       --key-file ../gemini_api_key.txt --out tmp-banners

# 2) xem ảnh trong tmp-banners/, chọn bản + vị trí cắt, rồi xuất đúng chuẩn
python automation/gen-interactive-banners.py finalize --in tmp-banners/scene1_b.png --top 0.14 \
       --out src/assets/interactive/optimized/box-banner-1.jpg
```

Sau đó map `node id -> ảnh` trong `src/data/interactiveBanners.ts`.

## 8. Checklist cho truyện mới

- [ ] Có `<slug>-cover.png` và `<slug>-baner.png` trong `src/assets/cover/`.
- [ ] Viết spec JSON: khối STYLE (đổi nhân vật/sinh vật), 4 cảnh theo 4 thẻ đầu của truyện.
- [ ] Sinh 2 bản/cảnh, chọn bản bán thực, không chữ, không dải đen.
- [ ] Cắt 4:1, xuất `box-banner-N.jpg` (≤ 40 KB).
- [ ] Cập nhật `interactiveBanners.ts`, chạy `tsc -b`, xem thẻ trên `type-frame.html?type=A`.
