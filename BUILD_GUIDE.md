# RC Playable — Hướng dẫn lệnh Build & Dev

Tổng hợp các lệnh hay dùng để dev preview và build playable HTML.

---

## 0. Thư mục làm việc

Mọi lệnh chạy trong thư mục:

```bash
cd "D:/Quang/Works/12. RC_2/Creative/Playable_Project/red-chapters-playable"
```

Lần đầu tiên trên máy mới:

```bash
npm install
```

---

## 1. Dev — Xem trước playable trên browser

### 1.1. Dev nhanh (dùng story hiện tại đang set trong `src/data/data.ts`)

```bash
npm run dev
```

- Mở URL Vite in ra (mặc định `http://localhost:5173`)
- Hot reload — sửa code là tự refresh
- Có dev panel để switch giữa các Type A/B/C/D/E/F (góc màn hình, chỉ hiện khi `CONFIGS.Dev.isDebug = true` trong `src/data/configs.ts`)

### 1.2. Dev preview tất cả story từ CSV (rotate qua nhiều story để QA)

```bash
npm run dev:preview
```

- Tự chạy `automation/prepare-dev.cjs` để regenerate `src/data/devStories.ts` từ CSV (`CSV_PATH` trong `automation/.env`)
- Sau đó mở Vite dev server như `npm run dev`
- Dev panel có thêm dropdown chọn story trong CSV

### 1.3. Type-check riêng (không cần khởi động dev server)

```bash
./node_modules/.bin/tsc -b
```

---

## 2. Build — Tạo playable HTML hoàn chỉnh

### 2.1. Build tất cả row trong CSV mặc định (`rc2_creative_playable.csv`)

```bash
node automation/automate.cjs
```

- Đọc CSV từ `CSV_PATH` trong `automation/.env` (đã set sẵn)
- Lọc row có `type ∈ {A, B, C, D, G, H}`
- Mỗi row → ghi `src/data/data.ts` → `npm run build` → copy ra `build/<name>.html`
- Tiến độ in dạng `[i/total]` từng row, kết thúc `Done. built=N skipped=M`
- Thời gian: ~10–15s mỗi row

### 2.2. Build CSV khác (override `.env`)

```bash
node automation/automate.cjs --csv ../rc2_creative_playable_V40.csv
```

Đường dẫn `--csv` là tương đối từ `red-chapters-playable/`. CSV ở project root thì dùng `../<tên>.csv`.

### 2.3. Build chỉ 1 type

```bash
node automation/automate.cjs --type B
```

Type hợp lệ: `A`, `B`, `C`, `D`, `G`, `H`.

### 2.4. Build chỉ 1 slug

```bash
node automation/automate.cjs --slug the-bastard-heir
```

### 2.5. Build 1 file duy nhất (kết hợp filter)

```bash
node automation/automate.cjs --type C --slug blood-deep
```

### 2.6. Build thử CSV test

```bash
node automation/automate.cjs --csv ../rc2_creative_playable_V37_test_build.csv
```

---

## 3. Build "thuần" (không qua CSV — debug nhanh)

Khi muốn build file hiện tại đang config trong `src/data/data.ts` và `src/data/configs.ts`:

### 3.1. Build ra `dist/index.html`

```bash
npm run build
```

### 3.2. Inline thành file đơn cho ad network

```bash
node build-inline.cjs <network>
```

`<network>` là một trong: `google`, `ironsource`, `unity`, `applovin`, `mindwork`, `tiktok`.

Ví dụ:

```bash
node build-inline.cjs unity
```

Output: `build/index_<network>.html`.

> Khi dùng `automate.cjs` thì bước này đã được gọi tự động bên trong với network `unity` (xem `automation/lib/run-build.cjs`).

---

## 4. Output

| Thư mục | Nội dung |
|---|---|
| `red-chapters-playable/dist/` | Output trung gian của Vite — file `index.html` (~4MB) |
| `red-chapters-playable/build/` | Output cuối — file HTML đặt tên theo cột `name` trong CSV |

File output là **single HTML**, không cần file phụ — upload thẳng lên Mintegral / AppLovin / Unity / Facebook là chạy.

---

## 5. Một số sự cố hay gặp

### 5.1. Lỗi CORS trên Mintegral (`Do not use crossorigin, type="module"…`)
Đã fix trong `vite.config.ts` (format `iife`) và `build-inline.cjs` (strip attribute). Rebuild là hết.

### 5.2. Build báo "Missing asset" cho 1 row
Kiểm tra cover trong `src/assets/cover/`:
- `<slug>-cover.png` (bắt buộc)
- `<slug>-baner.png`, `<slug>-text.png`, `<slug>-custom.png` (theo type/yêu cầu)

### 5.3. Sau khi build, `data.ts` bị ghi đè
Đó là cơ chế bình thường của `automate.cjs`. Muốn quay lại dev với story khác → chạy `node automation/clean-dev.cjs`, hoặc đơn giản là set lại trong `src/data/data.ts` tay.

### 5.4. Type E/F build lỗi/thiếu cover
Type E/F đọc từ `src/data/hotSearchData.ts` (auto-gen). Regenerate:

```bash
node automation/prepare-hot-data.cjs --csv ../rc2_creative_playable.csv
```

---

## 6. Tóm gọn — 3 lệnh hay dùng nhất

```bash
# Dev xem trước
npm run dev

# Build tất cả từ CSV mặc định
node automation/automate.cjs

# Build 1 file duy nhất để test nhanh
node automation/automate.cjs --type B --slug the-bastard-heir
```
