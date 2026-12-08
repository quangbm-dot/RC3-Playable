# RC3 Playable

Playable ads cho dòng truyện Red Chapters (RC2/RC3) — React + TypeScript + Vite. Mỗi "type" (A, B, C, D, L, M, N, O, E, F...) là một layout UI khác nhau, build ra file HTML đơn (ảnh/CSS/JS inline) để nộp trực tiếp cho các network quảng cáo.

## Cấu trúc thư mục

```
.
├── red-chapters-playable/   # Source code chính (React + Vite) — mọi lệnh dev/build chạy ở đây
├── BUILD_GUIDE.md            # Hướng dẫn chi tiết từng lệnh dev/build (đọc file này nếu cần sâu hơn README)
├── CLAUDE.md                 # Kiến trúc tổng thể (Playable Type, routing, data flow, conventions)
├── typeD.html / typeE.html   # Wrapper AppLovin load playable build sẵn từ CDN (không phải source)
├── v8/                        # Banner PNG rời (không thuộc build)
└── *.csv                      # Bảng dữ liệu creative (slug, type, nội dung từng chapter...) dùng làm input cho build
```

> `red-chapters-playable/build/`, `dist/`, `node_modules/` **không có trong repo** (quá nặng — `build/` một mình đã ~10GB vì chứa hàng ngàn file HTML đã inline ảnh base64 cho từng version/network). Các thư mục này tự sinh ra khi bạn build, xem bên dưới.

## 1. Cài đặt lần đầu

```bash
cd red-chapters-playable
npm install
```

## 2. Dev — xem preview trên browser

```bash
npm run dev            # dùng story hiện tại trong src/data/data.ts
npm run dev:preview    # tự regenerate devStories.ts từ CSV rồi mở dev server, có dropdown chọn story
```

Dev panel (góc màn hình, cần `CONFIGS.Dev.isDebug = true` trong `src/data/configs.ts`) cho phép đổi qua các Type A–O để xem nhanh.

## 3. Build cho TẤT CẢ network (lệnh chính)

```bash
cd red-chapters-playable
node automation/build-csv.cjs --csv "<đường dẫn tới file CSV>"
```

Lệnh này đọc từng dòng trong CSV và build ra **8 network mặc định** cùng lúc:
`applovin, unity, google, ironsource, mindwork, tiktok, mintegral, facebook`

Output: `build/<version>/<network>/<name>.html` (hoặc `.zip` với network cần zip: google, mintegral, tiktok, facebook, mindwork).

Ví dụ build file CSV ở thư mục gốc project:

```bash
node automation/build-csv.cjs --csv "../RC RC2 RC3 RC4 Creative - RC3-automate-playable-clipboard-V108.csv"
```

### Các option hay dùng

| Option | Ý nghĩa |
|---|---|
| `--networks a,b,c` | Chỉ build các network chỉ định, thay vì cả 8 |
| `--type A\|B\|C\|D\|L\|M\|N\|O` | Chỉ build 1 type |
| `--only 1,3,5` | Chỉ build các dòng (row) số thứ tự này trong CSV |
| `--out <tên>` | Ép tên folder output thay vì tự suy ra từ tên version trong CSV |
| `--prepare-only` | Chỉ ghi data cho dòng đầu tiên rồi dừng (để `npm run dev` xem thử, sau đó `git checkout -- src/data` để khôi phục) |
| `--keep-csv-name` | Giữ tên file đúng như cột `name` trong CSV, không rename `RC3_V..` → `RC3_Playable_V..` |

## 4. Build nhanh 1 file / build thuần (debug)

```bash
# Build toàn bộ row của CSV mặc định, chỉ build-inline cho network unity
node automation/automate.cjs

# Build 1 type + 1 slug duy nhất để test nhanh
node automation/automate.cjs --type B --slug the-bastard-heir

# Build thuần theo config đang set trong src/data/data.ts + src/data/configs.ts
npm run build
node build-inline.cjs <network>   # network: google | ironsource | unity | applovin | mindwork | tiktok
```

## 5. Interactive format (choice card) & Type L

Xem chi tiết tại `red-chapters-playable/docs/V81_interactive-format-1.md` (mục 14 có lệnh build riêng cho Type L / build/82) và `red-chapters-playable/docs/interactive-banner-style-guide.md` cho ảnh header bằng Gemini.

## 6. Lưu ý khi setup máy mới

- File `gemini_api_key.txt` (API key cho `automation/gen-interactive-banners.py`) **không có trong repo** — tự tạo file này ở project root với nội dung là API key riêng, xem comment mẫu trong script.
- Không hand-edit `src/data/devStories.ts` và `src/data/hotSearchData.ts` — cả hai được auto-generate từ CSV (`automation/prepare-dev.cjs`, `automation/prepare-hot-data.cjs`).
- Đọc `CLAUDE.md` ở root trước khi thêm Type mới hoặc sửa kiến trúc — có recipe đầy đủ các bước cần làm.
