# V81 — Interactive format 1 (the-cursed-blood)

Nhánh git: `V81_interrative` (giữ nguyên chính tả) · tag: `interactive-format-1` (trỏ vào bản đầu, chưa cập nhật theo các commit sau).
Tên file build: `RC3_Playable_V81_<NN>_Type<A-D>_<Hook3Chapters|5Chapters>_interactive-format 1_<slug> QuangBMQuangBM.html` (3 chapter đặt tên `Hook3Chapters` theo quy ước cũ).
Thư mục output: `build/V81/<mạng>/<tên file>.html` — chia theo mạng quảng cáo (mặc định `applovin, unity, google, ironsource, mindwork, tiktok, mintegral, facebook`). Vite build **1 lần mỗi type/format**, sau đó `build-inline.cjs <mạng>` cho từng mạng.

> File này là "bộ nhớ" của V81. Khi cần làm interactive cho truyện khác, đọc mục **5. Áp dụng cho truyện mới**.

---

## 1. Interactive format 1 là gì

Trong chapter có các **điểm chọn** (card). User chọn 1 trong 3 đáp án:

| Hành vi | Chi tiết |
|---|---|
| Card | **Card đầu tiên** của truyện có UI đầy đủ; **các card sau là bản gọn, hòa vào màu nền trang** (chỉ câu hỏi + 3 đáp án mỏng, nền trong suốt + viền mảnh, không banner/header/hint/viền sáng chạy) để lặp 3–4 lần không nhàm và dịu mắt. Bản đầy đủ: dải **banner** truyện ở trên cùng + box xanh đêm bên dưới. Huy hiệu "YOUR MOVE / WHAT YOU SAY", chip tiến độ `n / tổng`, 3 nút có vòng số + mũi tên, dòng gợi ý. Viền sáng chạy chậm + quầng sáng. |
| Chọn đáp án | Nội dung đáp án **được viết thẳng vào truyện ngay dưới card như đoạn văn bình thường** (không nhãn, không vạch; chỉ fade-in nhẹ). Cốt truyện chính không đổi. |
| Cuộn sau khi chọn | Tự cuộn **chậm** (~1,2–2 s, ease-in-out, `slowScrollTo` trong `ChoiceCard.tsx`) để đoạn text kế tiếp lên khoảng 20% từ trên màn hình, khỏi bị thẻ/CTA che. Dừng nếu user chạm/lăn trang. |
| Sau khi chọn | Nút được chọn đổi sang gradient + **tích**: **trắng** ở nền tối (A), **đỏ** trên vòng trắng ở nền sáng (B, C, D). **2 đáp án còn lại bị khóa** (mờ, viền đứt, biểu tượng ổ khóa); bấm vào đáp án khóa → **gọi CTA / mở store**. Mỗi card chỉ chọn 1 lần, không đổi được. |
| Đáp án `a` | Luôn là **canon** (text rỗng) → truyện giữ nguyên. |
| Khóa theo thứ tự | Sau card **chưa chọn**: 5 mục tiếp theo bị **blur** (xem trước), phần còn lại + các chapter sau **ẩn**. Chọn xong mới mở. Vì truyện có nhiều điểm chọn nên phải đọc/chọn từ đầu. Card kế tiếp không hiện trong phần blur. |
| CTA | Chọn đáp án **không giới hạn và không bao giờ** gọi CTA. **Chỉ bấm đáp án đã khóa mới gọi CTA** (copy code + `openLinkApp()`), mỗi lần bấm đều gọi. |

Hai loại node (từ probe):
- `insert` — đáp án **thêm** đoạn mới vào trước đoạn `to_para`. Canon thêm không gì.
- `exchange_swap` — đáp án **thay** các đoạn canon `from_para..to_para_end` bằng bản của đáp án.

## 2. Dạng build

| Dạng | Chapter | Node |
|---|---|---|
| 3 chapter | 3 chapter đầu (Ch1–3) | 6 (`c001.n1-3`, `c002.n1-2`, `c003.n1`) |
| 5 chapter | 5 chapter đầu (Ch1–5) | 9 (thêm `c004.n1`, `c005.n1-2`) |

× 4 type: **A** dark, **B** white, **C** cream `#F2EADD`, **D** reader-app. Tổng 8 file.
Chỉ lấy chapter đầu, không đưa chapter sau của probe/payload vào.

## 3. Nguồn dữ liệu

- `src/assets/interactive/Cursed Blood — interactive probe.html` — chứa `const DATA = { chapters: [...], nodes: [...] }`:
  chapter đã chia đoạn mịn (`paras`) + node đã resolve (vị trí đoạn, label, prompt, 3 options, texts).
- `src/assets/interactive/payload.json` — cùng interactive, ở dạng spec gốc (`op`: `replace | insert_before | insert_after`,
  `from_para/to_para/para`, `expect`). 559 interactive cho 428 chapter; chỉ chapter 1–5 được dùng. 5 chapter đầu **khớp probe 100%**
  (chỉ khác vài dấu câu; probe là bản đã chỉnh typography → **dùng probe**).
- Chỉ số đoạn trong node **gắn với `paras` của probe** (không phải text CSV cũ). Vì vậy `data.ts` được sinh từ chính `paras` đó.
- Lưu ý: bản "Hook3Chapters" cũ trong CSV là văn bản rút gọn khác → **không** khớp chỉ số node. "3 chapter" ở V81 = 3 chapter đầu của bản đầy đủ.

## 4. File & cách hoạt động

```
automation/prepare-interactive.cjs   probe HTML -> src/data/interactiveData.ts + src/data/data.ts  (--chapters 3|5)
automation/build-interactive.cjs     lặp format x type: prepare -> setPlayableType -> npm run build -> rename
src/data/interactiveTypes.ts         type: InteractiveNode / Chapter / Story
src/data/interactiveData.ts          AUTO-GENERATED (đừng sửa tay)
src/data/interactiveStory.ts         buildChapterItems(): paras + card + variant (thuần, không UI)
src/components/useInteractiveStory.ts  state picked (1 lần chọn/card), chapterHidden()
src/components/ChoiceCard.tsx(.scss) ChoiceCard + InteractiveBody (blur/seal/teaser, variant)
src/components/{DefaultViewe,LightView,MagazineView,ReaderAppView}.tsx   nối InteractiveBody (theme A/B/C/D)
```

Luồng dữ liệu: `data.ts` (header, clipboard code `slug:n`, text fallback) + `interactiveData.ts` (đoạn + node).
View render `interactive.has(ci) ? <InteractiveBody …/> : (render cũ)`. Hook nhận diện truyện bằng `storyDataInApp[0]` = `the-cursed-blood:1`.

### Núm chỉnh nhanh
| Muốn | Sửa ở |
|---|---|
| CTA khi bấm đáp án khóa | `handleLockedTap` trong từng view (gọi `handleCallToAction`) |
| Số đoạn xem trước bị blur | `TEASER_ITEMS` (`ChoiceCard.tsx`) |
| Màu card / accent từng type | khối `.themeA…D` đầu `ChoiceCard.module.scss` |
| Tốc độ viền sáng / quầng sáng | `choiceSpin 8s`, `choiceGlow 4s` |
| Độ mờ đoạn xem trước | `.blurred` 7px (sau card đầu) · `.blurredSoft` 3px (sau các card sau) |
| Màu tích khi chọn | `--cc-check-color/bg/border` (`.themeA` trắng; `.themeB-D` đỏ) |
| Ảnh dải trên cùng | `story.titleImage` (`<slug>-baner.png`, tỉ lệ 4:1) |

## 5. Áp dụng cho truyện mới

1. **Asset**: `src/assets/cover/<slug>-{cover,baner,text,custom}.png` (banner 4:1 sẽ làm dải trên cùng của card).
2. **Probe HTML** mới có `const DATA = {chapters, nodes}` cùng schema. Đặt trong `src/assets/interactive/`.
   Mỗi node: `id`, `type` (`insert|exchange_swap`), `at_slug`, `from_para/to_para_end` hoặc `to_para`, `prompt`,
   `options[0]` là canon (`id:"a"`, text rỗng), `texts{a:"",b:"…",c:"…"}`, đoạn trong text cách nhau `\n\n`.
3. Chạy:
   ```bash
   cd red-chapters-playable
   node automation/prepare-interactive.cjs --chapters 5 --slug <slug> --probe "<đường dẫn probe.html>"
   node automation/build-interactive.cjs --out 82 --tag "interactive-format 1" --version RC3_Playable_V82 --slug <slug>
   ```
   `build-interactive` build đủ 3/5 chapter × A,B,C,D vào `build/<out>/<mạng>/`. Tham số: `--types A,B --formats 5 --networks applovin,unity`.
   Mạng có xử lý riêng trong `build-inline.cjs`: `google` (exitapi), `ironsource` (dapi + ironsource_api), `unity`/`applovin` (fix mraid), `mindwork`, `tiktok`. `mintegral`/`facebook` dùng bản inline chung (SDK của mạng tự cung cấp global; `openLinkApp` đã có nhánh `install`/`FbPlayableAd`).
4. `interactiveData.ts` hiện giữ **1 truyện** (slug trong file). Truyện khác chạy lại `prepare-interactive` trước mỗi lần build.
5. Sau build: `git checkout -- src/data/configs.ts` (script ghi lại `playableType` mỗi vòng).

## 6. Review UI trước khi build (dev only, không vào bundle)

Dev server `npm run dev`, rồi:
- `http://localhost:5173/all-types-preview.html?chapters=5|3` — 4 type thật trong khung 390×844. Thêm `&focus=card` (cuộn tới thẻ), `&autopick=1` (chọn đáp án 2).
- `http://localhost:5173/choice-preview.html?pick=1` — 4 theme của card trên 1 màn. Thêm `&node=c001.n1` (card đầy đủ) hoặc `&node=c004.n1` (card gọn).
- Ảnh review lưu ở `ui-review/` (không commit).
- Chụp thật bằng Edge headless + CDP (`Page.captureScreenshot`, thời gian thực). `--screenshot` + `--virtual-time-budget` làm animation vào trang chưa xong nên ảnh bị xám.

## 7. Lưu ý / bẫy đã gặp

- **Dev server reload khi build chạy**: build ghi `data.ts`, `configs.ts`, `devStories.ts`, `interactiveData.ts` trong `src/` → Vite tự reload. Đừng xem `localhost:5173` lúc build (~8 phút). Xem file trong `build/` hoặc đợi build xong. File build **không** tự reload khi cuộn (đã test bằng Edge).
- **`overflow: clip`** trên `.frame`/`.card`: `overflow:hidden` là scroll container, `scrollIntoView` làm card trượt bên trong khung và lộ nền viền.
- **`alert("Open Link App")`** ở trình duyệt thường khi gọi CTA là fallback có sẵn của `openLinkApp()`; có SDK quảng cáo thì mở store.
- **Dấu `---`** ngắt cảnh vẫn hiện nguyên chữ `---` (hành vi cũ của các view). Một vài node chèn sau dấu này (ví dụ Ch2 laundry room, Ch4 before the stairs) — vị trí lấy đúng theo probe.
- **CRLF**: các file `.tsx` trong repo là CRLF; khi sửa bằng script phải giữ CRLF.
- **Phần tử bị khóa**: chapter sau card chưa chọn dùng `style={{display:"none"}}` trên `section/article`; ref chapter vẫn tồn tại.
- Thuộc tính `to_slug` có trong node nhưng không dùng.
- `data.ts` bị `prepare-interactive` **ghi đè** (và `automate.cjs` CSV pipeline cũng ghi đè). Không sửa tay.

## 8. Lịch sử thiết kế (đã thử và bỏ)

1. Nhịp tim (tap theo nhịp) → bỏ, chỉ dùng chọn đáp án.
2. Card Ember tối + viền sáng; thử `cover` mờ làm nền → xám bẩn trên nền sáng → bỏ.
3. Hiện tại: banner ngang + box xanh đêm + accent hổ phách (D: hồng đỏ).
4. Luật "lần chọn thứ 4 gọi CTA" → **bỏ**: chọn không giới hạn, chỉ đáp án khóa mở store.
4. Blur-lock → bỏ rồi **đưa lại** (user: nhiều điểm chọn nên phải đọc từ đầu).
5. Bỏ "đổi đáp án" → thay bằng **khóa 2 đáp án còn lại, bấm vào mở store**; tích đổi màu theo UI sáng/tối.
6. Card lặp nhiều lần gây nhàm → card đầu đầy đủ, các card sau `compact` (`step > 1` trong `ChoiceCard.tsx`, class `.compact`).

## 9. Việc còn mở

- Chưa push `V81_interrative` lên GitLab; tag `interactive-format-1` cần dời nếu muốn trỏ vào bản cuối.
- Chưa test trên mạng quảng cáo thật (chỉ trình duyệt thường + Edge headless).
- "Hook 3 chapter" cũ (văn bản rút gọn) chưa có interactive riêng — hỏi lại user nếu cần.

## 10. Cập nhật UI lần 2 (Type A làm trước, B/C/D áp dụng sau khi duyệt)

- **Bỏ chip tiến độ** `n / tổng` khỏi card.
- **Mọi card cùng một kiểu** (nền xanh đêm, viền sáng, câu hỏi + 3 đáp án + hint; **đã bỏ nhãn "YOUR MOVE"/"WHAT YOU SAY"**), **mỗi card có ảnh header riêng theo cảnh** (map ở `src/data/interactiveBanners.ts`).
- **4 ảnh header** (`box-banner-1..4.jpg`, mỗi ảnh 23–40 KB) cho 4 card: mẹ ngửi mùi tuyết / Owen ở bữa tiệc / Cole qua sống núi / phòng giặt + dấu trăng hiện ra. Sinh bằng Gemini (`gemini-3-pro-image`) theo phong cách **bán thực (semi-real, giống `the-cursed-blood-baner.png`)**: ảnh tham chiếu = cover + phần nghệ thuật của banner gốc; prompt cấm cartoon/anime/minh họa. Cắt 4:1, nén JPEG q76. (Bản đầu sinh ra phong cách minh họa/hoạt hình nên đã bỏ.)
  Ảnh card 1 do Gemini sinh (`gemini-3-pro-image`, ảnh tham chiếu = cover), nén còn ~37 KB: `src/assets/interactive/optimized/box-banner.jpg`
  (nhân vật + dấu trăng bạc trên cổ tay + sói mắt hổ phách + căn nhà gỗ trong tuyết).
- **Tối đa 4 interactive** (`useInteractiveStory(story, { maxInteractives: 4 })`): trả lời card thứ 4 (`c002.n1` — "Put the towels away…")
  thì hiện **End card** (`EndCard.tsx`, theo `interactive/ref.png`): logo RedChapters + "Don't Miss What Happens Next!" + nút KEEP READING; chạm bất kỳ đâu = CTA.
  **Hiện ngay** khi trả lời thẻ cuối (không trễ, không cuộn tiếp tới đoạn sau) và **khóa cuộn trang** (chặn wheel/touch/phím, không đổi `overflow` vì sẽ làm nền nhảy về đầu trang). Lớp mờ `opacity.png` (5 MB) được vẽ bằng CSS gradient.
  Kích thước end card giới hạn theo cả `vw`, `px` và `vh` (`min(40vw,190px,21vh)` …) để không phình trên PC/cửa sổ thấp; điện thoại giữ nguyên theo `vw`.
- **Nén asset** (`automation/optimize-interactive-assets.py`): cover/baner/custom PNG → JPEG, 3 ảnh end card → PNG palette, gộp 2 `@font-face` Roboto trùng file.
  `prepare-interactive.cjs` tự đổi import trong `data.ts` sang bản tối ưu. **Playable Type A ≈ 2,5 MB** (trước ≈ 4,5 MB).
- Asset gốc end card (`icon/text/cta/ref/opacity.png`) để nguyên trong `src/assets/interactive/` (không commit `opacity.png`, `ref.png` vì nặng).
- **Phong cách ảnh header (semi-real) đã được lưu lại để dùng cho truyện khác**: `docs/interactive-banner-style-guide.md`
  (khối prompt STYLE, ảnh tham chiếu, thông số Gemini, quy tắc chọn/cắt), spec mẫu `docs/interactive-banner-scenes.the-cursed-blood.json`
  và script `automation/gen-interactive-banners.py` (`generate` / `finalize`).

## 11. Công tắc ảnh header trong box (mặc định: TẮT)

`CONFIGS.Interactive.showBoxImages` (`src/data/configs.ts`): **mặc định `false`** = thẻ interactive **không có ảnh header** (chỉ chữ).
- Bật ảnh khi build: `node automation/build-interactive.cjs --box-images on` (tên file thêm `BoxImg_`); script tự đặt lại `false` sau khi build.
- Xem trên dev: `type-frame.html?type=A&chapters=5` (không ảnh), thêm `&boxImages=1` để xem có ảnh.
- Lưu ý: cờ chỉ ẩn ảnh; file ảnh (~130 KB) vẫn nằm trong bundle.

## 12. End card — nội dung và font (phương án A)

- Chữ trong end card là **chữ thật (HTML)**, dùng đúng font đang có trong playable: tiêu đề + nút = **PaytoneOne** (như nút CTA), dòng phụ = `var(--app-font)`.
- Nút **KEEP READING!** dùng **style nút vàng bên ngoài** (`#fde047`, chữ đen, bo `rounded-xl`, nhịp scale), không dùng ảnh nút hồng nữa.
- Nội dung (props của `EndCard`, đổi theo truyện):
  - headline: *His heartbeat is already in your wrist.*
  - subline: *A year of silence. One ultimatum. Read what Cole does next.*
  - buttonLabel: *KEEP READING!*
- Chỉ còn 1 ảnh: logo `endcard-icon.png`. Ảnh chữ/nút (`text.png`, `cta.png`) không còn được dùng (file gốc vẫn ở `src/assets/interactive/`).
- Tap nút hay vùng trống đều là **một** lần gọi CTA (lớp phủ xử lý, nút không có handler riêng).

## 13. Cập nhật cuối (build 64 file: A/B/C/D × Hook3/5 × 8 mạng)

- **End card + tối đa 4 interactive áp dụng cho cả Type A, B, C, D** (`useInteractiveStory(story, { maxInteractives: 4 })`, `<EndCard>` ở mỗi view). `EndCard` z-index 100 để che cả nút sticky của Type D.
- **End card:** chữ ngắt dòng cố định bằng `
` (PC và phone giống nhau): headline `His heartbeat is / already in your wrist.`, sub `A year of silence. One ultimatum. / Read what Cole does next.`; nút KEEP READING! **cùng cỡ nút CONTINUE READING** (rộng hết cột, `text-xl` / `sm:text-4xl`); lớp phủ nhẹ để chữ truyện phía trên vẫn thấy mờ.
- **Khung blur sau card chưa chọn** giới hạn **`14vh`** (`.teaser` trong `ChoiceCard.module.scss`; các đoạn blur được gom vào 1 hộp, cắt + mờ dần) để card + header luôn nằm trong màn hình khi kéo hết cỡ. Chỉnh số này nếu cần ngắn/dài hơn.
- **Build:** `node automation/build-interactive.cjs --out V81 --types A,B,C,D --formats 3,5` → `build/V81/<mạng>/RC3_Playable_V81_0N_Type?_…html` (01–04 Hook3, 05–08 5 chapter). Tag git `V81` đặt ở commit cuối của đợt này.

## 14. V82 - thêm **Type L** (Header Banner) + build ra `build/V82`

- **Type L** = `HeaderBannerView.tsx` (+ `.module.scss`): banner cố định trên cùng (ảnh `<slug>-header.png` 2400x975 -> `optimized/<slug>-header.jpg` 1000x406, logo lockup RedChapters + "Stories Novels" `src/assets/interactive/brand-logo.png` đè góc trái dưới, **không bị lớp mờ**), trang đọc nền trắng, nút hồng **Keep Reading** (viên thuốc, `#ff5fa2 -> #ec407a`) cố định đáy.
- Khi cuộn, banner **thu thấp 20%** (giữ nguyên ảnh, hai bên lấp nền đen, cạnh ảnh mờ dần) để không che card. Tham số: `--banner-h-compact` trong `HeaderBannerView.module.scss`.
- Interactive giống A-D: tối đa 4 card, end card sau card thứ 4 (nút hồng `buttonStyle="pink"`), khung blur 14vh, không ảnh header trong box. Theme box `L` (nền xanh đêm, nhấn hồng) trong `ChoiceCard.module.scss`.
- Dữ liệu ảnh header sinh bởi `prepare-interactive.cjs` -> `src/data/headerBanner.ts` (fallback: banner `-baner.jpg` nếu không có `-header.png`). `automation/optimize-interactive-assets.py` tạo `-header.jpg`.
- Tên file: A-D vẫn 01-08 + `interactive-format 1`; **Type L tách riêng: 01 (Hook3) / 02 (5 chapter) + `interactive-format L`**, ví dụ `RC3_Playable_V82_01_TypeL_Hook3Chapters_interactive-format L_the-cursed-blood QuangBMQuangBM.html`.
- Build tất cả: `node automation/build-interactive.cjs --out V82 --version RC3_Playable_V82 --types A,B,C,D,L --formats 3,5` -> `build/V82/<mạng>/RC3_Playable_V82_NN_Type?_..._interactive-format 1_the-cursed-blood QuangBMQuangBM.html` (80 file, 8 mạng).
- Nguồn Type L trong repo cũ không có (V57 chỉ còn file HTML mẫu) nên view được dựng lại theo mẫu `RC3_V57_06_TypeL_HeaderBannerClipboard_5Chapters_the-cursed-blood`.
- **Đóng gói theo mạng:** `google`, `mintegral`, `tiktok`, `facebook`, `mindwork` xuất **.zip** (có `index.html` ở gốc; tiktok thêm `config.json`), các mạng còn lại (`applovin`, `unity`, `ironsource`) xuất `.html`. Đổi bằng `--zip-networks google,mintegral,...` (rỗng = không zip). Writer zip: `automation/lib/zip.cjs` (không phụ thuộc thư viện).

## 15. V83 - build từ CSV (ClipboardOnClick, không interactive) cho mọi mạng

- Truyện `my-fiance-was-paid-to-love-me`, 5 type (A, B, C, D, **L**) x (5 chapter + Hook 3 chapter) = 10 dòng CSV x 8 mạng = 80 file.
- Lệnh: `node automation/build-csv.cjs --csv "<file.csv>" --out V83` -> `build/V83/<mạng>/<cột name của CSV>.html|zip` (tên file đổi `RC3_V83_` thành **`RC3_Playable_V83_`**; thêm `--keep-csv-name` để giữ nguyên tên CSV). Zip: google, mintegral, tiktok, facebook, mindwork (tiktok kèm `config.json`); html: applovin, unity, ironsource.
- `--only 1,5,10` build một vài dòng, `--type L` chỉ một type, `--prepare-only` chỉ nạp dữ liệu truyện (dòng đầu) để chạy `npm run dev` (khôi phục: `git checkout -- src/data`).
- Ảnh đổi sang JPG tối ưu (`automation/optimize-interactive-assets.py <slug>` tạo `optimized/<slug>-{cover,baner,custom,header}.jpg`), mỗi file ~2,6 MB. Tắt lớp interactive bằng stub (`interactiveData.ts` rỗng). Type L cần `src/assets/cover/<slug>-header.png`.
- Sửa lỗi cụt tên truyện trên điện thoại (Type A/B/C): `src/components/useTitleBottom.ts` đo khoảng trong suốt ở đáy `<slug>-text.png` và nâng tên lên vừa đủ; ảnh không có kênh trong suốt (The Cursed Blood) giữ nguyên -60px.

## 16. V84 + V85 - build từ một CSV có nhiều truyện

- CSV `...clipboard-V84-85.csv`: V84 = `my-twin-sister-stole-my-future`, V85 = `the-omega-he-left-behind`; mỗi truyện 10 dòng (A, B, C, D, L x 5 chapter / Hook 3 chapter) -> 160 file.
- `node automation/build-csv.cjs --csv "<file.csv>"`: `--out` mặc định `auto` = số version trong cột `name`, nên V84 ra `build/V84/<mạng>/`, V85 ra `build/V85/<mạng>/`. `--out <n>` ép một folder.
- Chạy `python automation/optimize-interactive-assets.py <slug>` cho từng truyện mới trước khi build (tạo ảnh JPG nhẹ + header Type L).
- CSV ghi `V84_010_` / `V85_010_` ở dòng thứ 10: script tự sửa thành `10` (`fileName()` trong `build-csv.cjs`).

## 17. V86 + V87 - build từ CSV (2 truyện)

- CSV `...clipboard-V86-87.csv`: V86 = `the-child-my-wife-buried-in-lies`, V87 = `the-heiress-they-kept-prisoner`; mỗi truyện 10 dòng (A, B, C, D, L x 5 chapter / Hook 3 chapter) -> 160 file, `build/V86/<mạng>/` và `build/V87/<mạng>/`.
- Quy trình giống mục 16: `python automation/optimize-interactive-assets.py <slug>` cho từng truyện, rồi `node automation/build-csv.cjs --csv "<file.csv>"`.
- Bản này đã có bản sửa Type D cho màn hình hẹp (`min-width` của body bỏ, `StorySelection`/`ReaderAppView` không cho trang rộng hơn màn hình).

- **Tên folder build** (từ V83 trở đi): `build/V<số>/<mạng>/` (V28...V88); file cũ loose trong `build/` đã được chia vào `build/V<số>/`, bản nháp/backup vào `build/_old/`.

## 18. V88 + V89 - event tracking (mọi Type A/B/C/D/L)

- Code: `src/data/trackEvent.ts` (hàm `trackEvent(name, params)`), `src/components/useReadingEvents.ts` (đo đọc), gọi từ `useStoryTracker` (nên mọi view đều có) + `cta_click` ở `handleCallToAction(source)`.
- **Đầu ra:** mỗi event vào `window.__playableEvents` (QA gõ ở console), bắn DOM event `playable:event`, và gọi `window.playableTrack(name, params, event)` nếu trang định nghĩa. **Mặc định không gửi đi đâu**; muốn gửi tới endpoint/GA thì định nghĩa `window.playableTrack` (hoặc chèn qua plugin của mạng). `CONFIGS.Dev.isDebug` bật thì log console.
- **% đọc** = vị trí đáy màn hình trong truyện: 0% = đầu chương 1, 100% = cuối chương cuối (bản Hook = 3 chương, bản full = 5 chương); không tính phần đệm trống và nút CTA.
- Tham số chung mỗi event: `story` (slug), `type` (A/B/C/D/L), `chapters` (3 hoặc 5), `format` (`hook3` | `full5`); `t` = ms từ lúc tải.
- Events: `playable_ready`, `first_touch`, `chapter_view` (chapter, of, read_pct), `read_progress` (pct 10..100 mỗi 10%, một lần/mốc, kèm chapter), `skip_scroll` (cuộn quá 2 màn hình trong 1s: from_pct, to_pct), `time_10s/30s/60s`, `idle_5s` (tối đa 5 lần), `exit` (max_read_pct, max_chapter), `cta_click` (source = cta_button | sticky_button | search_bar | end_card | locked_option, read_pct, max_read_pct, chapter, copied).
- Kiểm tra: `scratchpad/events_test.mjs` (mở trang, đọc, lướt nhanh, bấm CTA rồi in danh sách event).
- **AppLovin** (`CONFIGS.Analytics.appLovinPlayableAnalytics`, mặc định bật): AppLovin KHÔNG nhận custom event, chỉ nhận tên có sẵn qua `window.ALPlayableAnalytics.trackEvent('<TÊN>')` (SDK của họ tự định nghĩa; code chỉ gọi khi có). Ánh xạ: `playable_ready` -> `DISPLAYED`; `first_touch` -> `CHALLENGE_STARTED`; đọc 25 / 50 / 75 % -> `CHALLENGE_PASS_25 / 50 / 75`; đọc tới cuối -> `CHALLENGE_SOLVED`; `endcard_shown` (bản có box interactive) -> `ENDCARD_SHOWN`; `cta_click` -> `CTA_CLICKED`. Mỗi event gửi một lần, không bao giờ gửi `CHALLENGE_FAILED`. Nguồn: https://support.applovin.com/en/app-discovery/creatives/playable-analytics-integration
- **Lưu ý chính sách AppLovin:** họ khuyên KHÔNG dùng Playable Analytics cho playable không có "thử thách" (chỉ demo/đọc, không thắng/thua) và cho playable dưới 3 tương tác. Playable đọc truyện của mình thuộc loại đó; việc map % đọc thành CHALLENGE_PASS_* là cách dùng "mượn" ngữ nghĩa. Tắt bằng cách đặt cờ `false`.
- Các mạng khác (TikTok, Mintegral, Mindwork, Unity, Google, Facebook, ironSource): chưa có tài liệu kênh event tùy ý nên chưa nối; event vẫn có ở `window.__playableEvents` / `playableTrack`.

## 19. V91 - build từ CSV (the-blind-surrogate)

- CSV `...clipboard-V91.csv`: 1 truyện `the-blind-surrogate`, 10 dòng (A, B, C, D, L x 5 chapter / Hook 3 chapter) -> 80 file trong `build/V91/<mạng>/`.
- Quy trình: kiểm tra ảnh đúng tên truyện (header / baner / text) -> `python automation/optimize-interactive-assets.py <slug>` -> `node automation/build-csv.cjs --csv "<file.csv>"`.
- Có sẵn event tracking (mục 18), bản sửa Type D màn hình hẹp, bản sửa cụt tên truyện.

## 20. V92 / V93 - build từ CSV (2 truyện)

- CSV `...clipboard-V92-93.csv`: 20 dòng. V92 = `the-wife-he-kept-in-the-shadows`, V93 = `the-surgeon-he-divorced`; mỗi truyện 10 dòng (A, B, C, D, L x 5 chapter / Hook 3 chapter) -> 80 file mỗi version trong `build/V92/<mạng>/` và `build/V93/<mạng>/`.
- Quy trình giống mục 19: kiểm tra ảnh header / baner / text đúng tên truyện -> `python automation/optimize-interactive-assets.py <slug>` (cho từng truyện) -> `node automation/build-csv.cjs --csv "<file.csv>"`.
- Build script để lại `src/data/{configs,data,headerBanner,interactiveData}.ts` ở trạng thái của lần build cuối: chạy `git checkout -- src/data` trước khi commit.

## 21. Type M (BrandHeadView) + V94

- Type M = giao diện đọc truyện theo mẫu `GoodNovel - Booktok, Stories` (playable AppLovin do user cung cấp), dùng icon/tên **RedChapters**, không dùng brand của mẫu: head dính trên cùng (icon + tên app + tên truyện), cover cắt vuông (không có dải chữ), chữ truyện font mặc định (serif) không in đậm/nghiêng/đỏ, nút hồng "Continue reading" + mũi tên đôi chỉ xuống (SVG) ở góc dưới phải. Màn ngang/desktop: chữ ở cột trái (10-50%), head + nút cố định bên phải (60-100%), cả trang vẫn cuộn bằng window.
- Không có interactive card / end card. Vẫn có event tracking như A-D/L (`useStoryTracker` -> `useReadingEvents`, `cta_click` source `cta_button`) và phần AppLovin ALPlayableAnalytics.
- Tên truyện: ưu tiên cột CSV `title` (giữ dấu nháy), thiếu thì lấy từ slug (`Story.displayName`, thêm trong `types.ts` + `AppData.ts` vì `Story.name` để trống có chủ ý).
- Dùng: dòng CSV `type = M` -> `node automation/build-csv.cjs --csv "<file>.csv" [--type M]`. Dev: `node automation/build-csv.cjs --csv ... --prepare-only` rồi `npm run dev` (nút `M · Brand Head`); xong `git checkout -- src/data/data.ts src/data/interactiveData.ts src/data/headerBanner.ts` và đưa `playableType` trong `configs.ts` về `'A'`.
- **V94** (`...clipboard-V94.csv`, 11 dòng type M, 8 mạng -> `build/V94/<mạng>/`, 88 file; số thứ tự 11 và 12 bỏ trống): lấy nội dung của V68_01, V57_06, V34_02, V50_01, V50_10, V31_01, V42_02, V41_03, V44_31, V53_05, V41_01, V41_02, V35_05, đánh số 01..13 theo thứ tự đó. V94_11 (V41_01) và V94_12 (V41_02) đã bỏ: ở Type M chúng giống hệt từng byte V94_08 (V41_03) nên Axon từ chối vì trùng file. Tên file có hậu tố `Clone V<gốc>_<nn>`, ví dụ `RC3_Playable_V94_09_ClipboardOnClick_TypeM_5Chapters_the-wife-isnt-me Clone V44_31 QuangBMQuangBM`.
  - V44_31 là bản Type K trong build V44: dùng dòng Highlight 5 chapter của `the-wife-isnt-me` (dòng `V43_13` trong `rc2_creative_playable_V44.csv`).
  - V31_01 và V35_05 là bản 3 chapter -> `Hook3Chapters`. V53_05 là bản Rewrite một khối (không có tiêu đề chapter) -> `Rewrite`.
  - Ảnh `the-wife-he-lost`, `the-cull-order`, `the-betrayers-love-song` chép lại từ `D:\Quang\Works\RC3\Book\<slug>\Done\` (project chỉ còn `-header.png`), rồi `optimize-interactive-assets.py <slug>`.

## 22. Type N (AppBarView) + V95

- Type N = giao diện theo mẫu `Dreame - Read Best Romance` (playable AppLovin do user cung cấp), dùng icon/tên **RedChapters**: thanh app xám dính trên cùng (icon + tên + "Read the full story" + nút **Install**), tên truyện dính ngay dưới, cover vuông, chữ truyện sans-serif lớn, nút gradient to "What happens next? Click here to continue reading" cố định ở đáy (pulse). Kích thước theo `--w = min(100vw, 480px)` như mẫu (đơn vị vw).
- Desktop (>= 740px): thanh xám tràn hết chiều ngang (nền đổ bằng `box-shadow` 100vmax + `clip-path`, vì khung cha co theo nội dung), cột đọc 720px, cover 16:10.
- Không interactive. Tracking như các type khác: nút Install = `cta_click` source `sticky_button`, nút dưới = `cta_button`; cả hai chạy `handleCallToAction` -> `openLinkApp()`.
- Bỏ khác mẫu: không `text-transform: capitalize` cho chữ truyện; màu nút đỏ-hồng thay vì tím-hồng; tiêu đề chapter lấy từ truyện (mẫu có câu hook riêng).
- Dùng: dòng CSV `type = N` -> `node automation/build-csv.cjs --csv "<file>.csv"`.
- **V95** (`...clipboard-V95.csv`, 11 dòng type N, 8 mạng -> `build/V95/<mạng>/`, 88 file): cùng danh sách V94 (V68_01, V57_06, V34_02, V50_01, V50_10, V31_01, V42_02, V41_03, V44_31, V53_05, V35_05), đánh số lại 01..11, hậu tố `Clone V<gốc>_<nn>`. Bỏ V41_01 / V41_02 vì giống hệt V41_03 (Axon chặn trùng file).
- Sửa kèm cho Type M (màn ngang): hero có `margin-top` nhưng head `position: fixed` nên margin đó dồn ra ngoài, trang bị đẩy xuống 24px và lộ nền tối `#242424` ở trên cùng. Sửa bằng `display: flow-root` cho `.app` (`BrandHeadView.module.scss`).

## 23. Type O (BlurHeadView) + V96

- `BlurHeadView.tsx` / `.module.scss` (mẫu BestNovel): header ảnh bìa làm mờ + bìa nhỏ + tên truyện + 3 chỉ số, tờ trắng bo góc chứa chữ Arial thường, nút đỏ `#E12121` "Continue" cố định đáy (vòng sáng + bàn tay, ảnh ở `src/assets/typeO/`), tracking `cta_button`. Desktop: cột 560px, header / nền trắng tràn mép màn hình.
- Dùng: dòng CSV `type = O` -> `node automation/build-csv.cjs --csv "<file>.csv"`. Dev: `--prepare-only` (CSV type `A`, vì `prepare-dev` chưa nhận O) rồi đặt `playableType: 'O'` trong `configs.ts`; xong đưa về `'A'`.
- **V96** (`...clipboard-V96.csv`, 11 dòng type O, 8 mạng -> `build/V96/<mạng>/`, 88 file): cùng danh sách V94/V95, số 01..11, hậu tố `Clone V<gốc>_<nn>`.

## 24. V101 / V102 - build từ CSV (2 truyện, 7 type)

- CSV `...clipboard-V101-102.csv`: 28 dòng. V101 = `carrying-the-billionaires-heir`, V102 = `the-bride-who-knew-last`; mỗi truyện 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file mỗi version trong `build/V101/<mạng>/` và `build/V102/<mạng>/`.
- Slug dòng V102 trong CSV có dấu cách đầu: build từ bản CSV đã `trim` slug (file CSV gốc không sửa).
- Quy trình giống mục 19/20: kiểm tra ảnh -> `python automation/optimize-interactive-assets.py <slug>` -> `node automation/build-csv.cjs --csv "<file.csv>"`; xong `git checkout -- src/data` và `playableType` về `'A'`.

## 25. V103 - build từ CSV (they-married-me-to-a-dying-alpha)

- CSV `...clipboard-V103.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V103/<mạng>/`.
- Quy trình giống mục 24: `optimize-interactive-assets.py <slug>` -> `build-csv.cjs --csv ...`; xong `git checkout -- src/data`, `playableType` về `'A'`.

## 26. V104 - build từ CSV (the-lycan-kings-wolfless-bride)

- CSV `...clipboard-V104.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V104/<mạng>/`. Quy trình giống mục 25.

## 27. V105 - build từ CSV (the-lycan-kings-unexpected-heir)

- CSV `...clipboard-V105.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V105/<mạng>/`. Quy trình giống mục 25.

## 28. V108 - build từ CSV (the-billionaires-mistress-clause)

- CSV `...clipboard-V108.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V108/<mạng>/`. Quy trình giống mục 25.

## 29. V109 - build từ CSV (the-wife-he-regretted-losing)

- CSV `...clipboard-V109.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V109/<mạng>/`. Quy trình giống mục 25.
- Cover (`-cover.png`) phải là ảnh KHÔNG có chữ (chỉ hình nền): playable tự chồng tiêu đề lên cover, nếu cover có sẵn chữ sẽ bị chồng 2 lớp chữ. Đã thay bằng `notext.png`.

## 30. V110 - build từ CSV (no-girls-after-midnight)

- CSV `...clipboard-V110.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V110/<mạng>/`. Quy trình giống mục 25.
- CSV V110 chia nội dung 5 chapter ra 2 cột (`contenteachchapterx` + `contenteachchaptery`); script ghép 2 cột nên vẫn ra đúng 5 / 3 chapter.

## 31. V111 - build từ CSV (the-enemy-alphas-christmas-truce)

- CSV `...clipboard-V111.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V111/<mạng>/`. Quy trình giống mục 25.
- Hiệu ứng Noel (chỉ truyện này): bật qua `src/data/seasonalEffects.ts` (slug -> "snow"). Type A (dark mode): tuyết rơi chỉ trong cover header và chỉ lúc mở đầu, cuộn > 60px để đọc thì tuyết mờ dần rồi tắt hẳn. Type O: tuyết trong header tối. Nút CTA Type A + O (`ChristmasCtaButton`) dựng nhiều lớp từ ảnh mẫu: nền nút + tuyết + chữ (`xmas-cta-base-yellow/red.png`), cây thông (`xmas-tree.png`) và hộp quà (`xmas-gift.png`, từ 2.png) tách riêng để chuyển động: cây thông lắc, hộp quà nhún/nảy/lắc, nút đập nhịp, vệt sáng lướt, viền sáng vàng, lấp lánh, vài bông tuyết rơi trên nút. Tạo lại asset: `python automation/make-xmas-cta.py <buttton.png> <gift.png>`. Type O giữ ring + hand. Muốn bật cho truyện khác: thêm slug vào file đó.
- Cover bị cắt mất mặt ở Type A/B/C (header cắt giữa ảnh, mặt nằm ở 1/4 trên): sửa bằng `src/data/coverFocus.ts` (slug -> object-position "50% 0%", giữ phần trên ảnh). Truyện khác bị cắt mặt: thêm slug vào file đó.

## 32. V112 - build từ CSV (the-ceos-secret-son)

- CSV `...clipboard-V112.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V112/<mạng>/`. Quy trình giống mục 25.
- Cột `name` trong CSV V112 đã có sẵn tiền tố `RC3_Playable_V112_`; script giữ nguyên, vẫn ra folder `build/V112`.
- Cover không chữ. Mặt nhân vật nằm ở nửa trên ảnh -> thêm slug vào `src/data/coverFocus.ts` ("50% 0%") để Type A/B/C không cắt mất mặt người mẹ.
- Bị reject "Adult Content" (A/B/C Hook do blurb hiện ngay màn đầu, và Type O): nội dung bỏ thuốc + qua đêm với người lạ. Đã build lại từ `src/assets/csv/...clipboard-V112-safe.csv` (bản sửa nhẹ: bỏ chi tiết bỏ thuốc/drugged/spiked, "slept together" -> "stayed together until morning", bỏ "stripped naked", "heat started in me", "skin was burning"). Sheet gốc vẫn là text cũ.

## 33. V113 - build từ CSV (the-mafia-wife-walked-away)

- CSV `...clipboard-V113.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V113/<mạng>/`. Quy trình giống mục 25.
- Cover không chữ. Thêm `coverFocus` "50% 25%" để Type A/B/C thấy trọn mặt 2 nhân vật mà tiêu đề không che miệng.

## 34. V114 - build từ CSV (the-three-alphas-who-begged-for-me)

- CSV `...clipboard-V114.csv`: 1 truyện, 14 dòng (A, B, C, D, L, N, O x 5 chapter / Hook 3 chapter) -> 112 file trong `build/V114/<mạng>/`. Asset lấy từ `Desktop\Phần mềm\Ảnh bìa truyện RC\<slug>\` (bỏ qua tinified.zip).
- Chương 1 gốc có cảnh quan hệ tả chi tiết -> build từ `src/assets/csv/...clipboard-V114-safe.csv`: giữ cảnh nhưng viết gợi tả (hôn, hỏi ý, cảm xúc), bỏ tả cơ thể/cởi đồ/tư thế; blurb bỏ "plied with alcohol", "abort"; câu mở đầu "plied me with heather mead" -> "shared their heather mead with me". Sheet gốc vẫn là text cũ.
- Thêm `coverFocus` "50% 0%" để Type A/B/C thấy đủ mặt 4 nhân vật.

## 35. V116 - build từ CSV (the-alphas-daughter-he-discarded) + Type M mới

- Branch `RC3-V116` tạo từ `RC3-V115` (đồng nghiệp quangbm, tạo từ V113) và merge thêm `RC3-V114`.
- CSV `...clipboard-V116.csv`: 16 dòng (A, B, C, D, L, N, O, M x 5 chapter / Hook 3 chapter) -> 128 file trong `build/V116/<mạng>/`. Đánh số 01-16 (Type M = `_08_` 5 chapter và `_16_` Hook).
- **Type M định nghĩa lại**: = Type A (DefaultView tối) + tự cuộn chậm (`src/components/useAutoScroll.ts`): lúc đầu không tự cuộn, để người đọc tự cuộn; sau lần cuộn đầu tiên của họ mới bật tự cuộn 20px/s; từ đó trở đi, mỗi lần người đọc chạm / giữ tay / tự cuộn (kể cả quán tính) thì nhường, bỏ tay ra (~0.4s) là tự cuộn tiếp, lặp lại bao nhiêu lần cũng được; listener ở capture phase, nếu mất sự kiện touchend thì sau 1.5s tự coi như đã bỏ tay; tới cuối trang thì dừng, cuộn ngược lên lại tự cuộn tiếp; cuộn mượt: mỗi khung hình nhích một phần nhỏ của pixel (scrollTo vị trí lẻ) thay vì 1px mỗi 3 khung hình (gây giật); cách làm hiện tại (sau khi iPhone 13 vẫn giật): trang chỉ cuộn theo pixel tròn (WebKit làm tròn `scrollTo`, bug 242189/133436), phần lẻ vẽ bằng translate3d trên khối chữ (không chứa phần tử fixed); trong lúc tự cuộn không đọc `window.scrollY` mỗi khung hình (iOS có thể trả vị trí cũ trong rAF, bug 238616/236312), việc người đọc giành quyền được nhận biết qua sự kiện chạm/lăn/phím; BrandHeadView (Type M cũ, V94/V115) không còn được dùng.
- Text: build từ `...clipboard-V116-safe.csv` (chương 1 bỏ chi tiết tình dục cảnh bắt gặp ngoại tình, chương 4 "warm run between my thighs" -> "a sharp cramp tear through my belly"). Sheet gốc vẫn là text cũ.
- Bị reject "Shocking or Disturbing Content / Violence" ở Hook A/B/C/M (các type hiện blurb ngay màn đầu): blurb có câu "he had given their twelve-year-old daughter's heart to his mistress…" -> sửa trong `-safe.csv` thành "a secret about their late daughter that he had kept from her for a whole year"; build lại cả 128 file.
- Asset lấy từ `src/assets/Cover_RC1/Creative_VuNQ/` (chép sang `src/assets/cover/`, sửa tên `" -text.png"`, `"(1).jpg"`). Cover không chữ, mặt nhân vật không bị cắt -> không cần coverFocus.
