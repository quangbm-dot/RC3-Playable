'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    HeadingLevel,
    AlignmentType,
    ShadingType,
    BorderStyle,
} = require('docx');

function H(text, level) {
    return new Paragraph({
        heading: level,
        spacing: { before: 240, after: 120 },
        children: [new TextRun({ text, bold: true })],
    });
}

function P(text, opts = {}) {
    const runs = Array.isArray(text) ? text : [new TextRun(text)];
    return new Paragraph({
        spacing: { after: 120 },
        alignment: opts.align || AlignmentType.LEFT,
        children: runs,
    });
}

function Code(text) {
    return new Paragraph({
        spacing: { before: 80, after: 120 },
        shading: { type: ShadingType.CLEAR, fill: 'F4F4F4' },
        border: {
            left: { style: BorderStyle.SINGLE, color: 'AAAAAA', size: 12, space: 4 },
        },
        children: [
            new TextRun({
                text,
                font: 'Consolas',
                size: 20,
            }),
        ],
    });
}

function Bullet(text, level = 0) {
    return new Paragraph({
        bullet: { level },
        spacing: { after: 80 },
        children: [new TextRun(text)],
    });
}

const children = [
    new Paragraph({
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'RC2 Playable Automation — Hướng dẫn sử dụng', bold: true })],
    }),
    P('Tài liệu này hướng dẫn cách chạy công cụ tự động tạo playable HTML từ file CSV. Công cụ hỗ trợ 2 cách chạy: chạy trực tiếp bằng CLI, hoặc gọi qua Discord slash command.'),

    H('1. Chuẩn bị một lần', HeadingLevel.HEADING_1),

    H('1.1. Cài đặt dependencies', HeadingLevel.HEADING_2),
    P('Mở Git Bash (hoặc terminal) và chạy:'),
    Code('cd "D:/Quang/Works/12. RC_2/Creative/Playable_Project/red-chapters-playable/automation"\nnpm install'),
    P('Lệnh này chỉ chạy 1 lần lúc setup.'),

    H('1.2. Đặt ảnh vào folder assets', HeadingLevel.HEADING_2),
    P('Tất cả ảnh cho các story phải nằm trong:'),
    Code('red-chapters-playable/src/assets/cover/'),
    P('Với mỗi slug, cần đủ 3 file theo đúng tên:'),
    Bullet('{slug}-cover.png'),
    Bullet('{slug}-baner.png (lưu ý: "baner", không phải "banner")'),
    Bullet('{slug}-text.png'),
    P('Ví dụ cho slug "the-cursed-blood":'),
    Code('the-cursed-blood-cover.png\nthe-cursed-blood-baner.png\nthe-cursed-blood-text.png'),

    H('1.3. Chuẩn bị file CSV', HeadingLevel.HEADING_2),
    P('File CSV mặc định tại:'),
    Code('D:/Quang/Works/12. RC_2/Creative/Playable_Project/rc2_creative_playable.csv'),
    P('CSV phải có đủ các cột:'),
    Bullet('slug — tên kebab-case (ví dụ the-cursed-blood)'),
    Bullet('type — A / B / C / D (mỗi lần chạy sẽ filter theo 1 type)'),
    Bullet('blurb — đoạn mô tả ngắn (có thể trống)'),
    Bullet('contenteachchapterx — nội dung chapter 1 đến 3 (bắt đầu bằng "Chapter N: Title")'),
    Bullet('contenteachchaptery — nội dung các chapter tiếp theo (có thể trống)'),
    Bullet('name — tên file output, ví dụ: RC2_V32_01_Hook3Chapters_the-cursed-blood (QuangBM)(QuangBM)'),

    H('1.4. Bốn loại playable', HeadingLevel.HEADING_2),
    Bullet('Type A — Dark mode (nền đen, chữ trắng, blurb vàng). View: DefaultView.tsx'),
    Bullet('Type B — White (nền trắng #FFFFFF, chữ đen, CTA gradient vàng). View: LightView.tsx'),
    Bullet('Type C — Editorial magazine (nền kem #F2EADD, số chapter to 01/02, drop cap, divider). View: MagazineView.tsx'),
    Bullet('Type D — Reader app mock (search bar + tab pills + cover hero + chapter cards + inline "Click here to read more" + sticky CTA "Continue Reading for Free"). View: ReaderAppView.tsx. Tone: mô phỏng app đọc truyện (Webnovel/Wattpad), modern mobile-first, primary color #FF3B5C.'),
    P('Cả 4 type đều đã tắt gạch chân ở chữ "Chapter 1/2/3..." để clean hơn (setting trong CONFIGS.Story.isChapterHasUnderLine = false).'),
    P('Khi chạy lệnh automation tương ứng (-a / -b / -c / -d), công cụ sẽ tự động sửa CONFIGS.Layout.playableType trong src/data/configs.ts rồi build. Không cần sửa tay.'),

    H('2. Cách 1 — Chạy trực tiếp bằng CLI', HeadingLevel.HEADING_1),
    P('Nhanh nhất, không cần Discord. Phù hợp khi chạy 1 lần.'),

    H('2.1. QUAN TRỌNG — phải "cd" vào đúng folder automation trước', HeadingLevel.HEADING_2),
    P('Nếu chạy sai folder sẽ báo lỗi "Cannot find module ...automate.cjs". Luôn chạy 2 dòng dưới đây, copy cả 2 dòng cùng lúc rồi paste vào PowerShell hoặc Git Bash. Bắt buộc phải có dấu ngoặc kép "..." vì path chứa khoảng trắng.'),

    H('2.2. Build TẤT CẢ type A/B/C/D trong 1 lần (khuyên dùng)', HeadingLevel.HEADING_2),
    P('Bỏ --type là tool sẽ duyệt mọi row trong CSV. Với mỗi row, tool tự set CONFIGS.Layout.playableType theo cột type của row đó trước khi build. Không cần chạy 4 lần cho 4 type nữa.'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"'),
    P('Kết quả: các file .html được tạo trong thư mục red-chapters-playable/build/ với tên lấy từ cột name trong CSV. Mỗi file có layout đúng với type (A/B/C/D) ghi trong CSV.'),

    H('2.3. Chỉ build 1 type (A hoặc B hoặc C hoặc D)', HeadingLevel.HEADING_2),
    P('Thêm --type để filter. Dùng khi chỉ muốn test riêng 1 type:'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --type A --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --type B --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --type C --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --type D --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"'),

    H('2.4. Chỉ chạy 1 slug cụ thể (hoặc 1 list slug)', HeadingLevel.HEADING_2),
    P('Thêm --slug để filter. Có thể kết hợp với --type, hoặc bỏ --type để chạy mọi type của slug đó:'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv" --slug the-cursed-blood'),
    P('Lệnh trên: build mọi type A/B/C/D cho slug the-cursed-blood (8 file nếu CSV có cả 4 type cho slug này).'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --type D --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv" --slug the-cursed-blood'),
    P('Lệnh này chỉ build row có type=D VÀ slug=the-cursed-blood.'),
    P('Để build cho NHIỀU slug cụ thể (ví dụ 3 slug), chạy lần lượt:'),
    Code('node automate.cjs --type D --csv "...\\rc2_creative_playable.csv" --slug the-cursed-blood\nnode automate.cjs --type D --csv "...\\rc2_creative_playable.csv" --slug the-seventh-time\nnode automate.cjs --type D --csv "...\\rc2_creative_playable.csv" --slug another-slug-here'),
    P('Mỗi lệnh là 1 lần build độc lập, output sẽ tích lũy trong build/.'),

    H('2.5. Nếu PowerShell bị cắt dòng dài', HeadingLevel.HEADING_2),
    P('PowerShell thỉnh thoảng cắt path dài do khoảng trắng trong "12. RC_2". Cách giải quyết: copy nguyên cả 2 dòng cùng 1 lúc (đừng paste từng dòng), hoặc dùng Git Bash. Không được thêm dấu xuống dòng trong path.'),

    H('3. Preview trước khi build (dev:preview)', HeadingLevel.HEADING_1),
    P('Chức năng này cho phép bạn chạy Vite dev server và xem lần lượt tất cả các row trong CSV trên trình duyệt trước khi build. Phù hợp để QC nội dung, kiểm tra chính tả, thử từng type A/B/C xem đẹp chưa.'),

    H('3.1. Chạy lệnh', HeadingLevel.HEADING_2),
    P('Mở PowerShell hoặc Git Bash, chạy 2 dòng:'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable"\nnpm run dev:preview'),
    P('Lệnh này sẽ: (1) đọc CSV và tạo file src/data/devStories.ts chứa tất cả các row; (2) khởi động Vite dev server tại http://localhost:5173. Mở URL đó trên trình duyệt.'),

    H('3.2. Dev panel trên trình duyệt', HeadingLevel.HEADING_2),
    P('Ở góc trên bên trái sẽ có 1 bảng Dev Preview màu đen, hiển thị:'),
    Bullet('name — tên row hiện tại lấy từ cột name của CSV (ví dụ RC2_V32_01_typeA_Hook3Chapters_...)'),
    Bullet('slug + csv type — để bạn biết row này thuộc về truyện nào và type gì'),
    Bullet('Counter "1 / N" — bạn đang xem row thứ mấy trên tổng số'),
    Bullet('Nút ← Prev / Next → — chuyển qua row kế trước / kế sau (cycle, quay vòng về đầu khi hết)'),
    Bullet('4 nút A·Dark, B·White, C·Magazine, D·Reader — switch view ngay lập tức không cần reload'),

    H('3.3. Tính độc lập của 2 control', HeadingLevel.HEADING_2),
    P('Row navigator và type switcher hoạt động độc lập. Ví dụ:'),
    Bullet('Cố định row 1, bấm A → B → C → D để so sánh cùng 1 nội dung với 4 view khác nhau'),
    Bullet('Cố định view D, bấm Next liên tục để duyệt mọi rows nội dung khác nhau'),

    H('3.4. Khi CSV thay đổi', HeadingLevel.HEADING_2),
    P('Nếu bạn sửa CSV trong lúc dev server đang chạy, dev panel chưa tự cập nhật. Dừng dev server (Ctrl+C) rồi chạy lại npm run dev:preview, hoặc chạy riêng:'),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable"\nnode automation/prepare-dev.cjs'),
    P('Sau đó Vite sẽ tự hot-reload với danh sách row mới.'),

    H('3.5. Chế độ dev không ảnh hưởng production', HeadingLevel.HEADING_2),
    P('npm run build tự chạy automation/clean-dev.cjs trước, reset devStories.ts về stub rỗng → production bundle không bị bloat. Khi chạy automate.cjs (CLI) hoặc Discord bot, prod build luôn sạch.'),

    H('4. Cách 2 — Gọi qua Discord bot', HeadingLevel.HEADING_1),
    P('Phù hợp khi muốn gọi từ xa, qua điện thoại, hoặc chia sẻ cho team.'),

    H('4.1. Tạo Discord bot (làm 1 lần)', HeadingLevel.HEADING_2),
    Bullet('Vào https://discord.com/developers/applications → New Application → đặt tên → tab Bot → Reset Token → copy TOKEN'),
    Bullet('Tab OAuth2 → URL Generator → chọn scope "bot" và "applications.commands" → bot permissions "Send Messages", "Attach Files" → copy link → paste vào browser → invite bot vào server của bạn'),
    Bullet('Copy Application ID (CLIENT_ID) trong tab General Information'),
    Bullet('Trong Discord app, bật Developer Mode (User Settings → Advanced → Developer Mode) → right-click server → Copy Server ID = GUILD_ID'),

    H('4.2. Tạo file .env', HeadingLevel.HEADING_2),
    P('Trong folder automation/, tạo file tên .env (copy từ .env.example), điền:'),
    Code('DISCORD_TOKEN=<token từ bước trên>\nCLIENT_ID=<application ID>\nGUILD_ID=<server ID>\nCSV_PATH=D:\\\\Quang\\\\Works\\\\12. RC_2\\\\Creative\\\\Playable_Project\\\\rc2_creative_playable.csv'),

    H('4.3. Đăng ký slash command (làm 1 lần)', HeadingLevel.HEADING_2),
    Code('cd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode register-commands.cjs'),
    P('Kết quả: in ra "Slash commands registered on guild ...". Sau này bạn vào Discord, gõ dấu / sẽ thấy 4 lệnh: rc2-automate-playable-a, -b, -c, -d hiện ra. Nếu chưa thấy, thoát server rồi join lại hoặc chạy lại lệnh này.'),

    H('4.4. Khởi động bot', HeadingLevel.HEADING_2),
    Code('cd "D:/Quang/Works/12. RC_2/Creative/Playable_Project/red-chapters-playable/automation"\nnode discord-bot.cjs'),
    P('Giữ terminal mở. Khi terminal đóng → bot offline.'),

    H('4.5. Gọi lệnh trong Discord', HeadingLevel.HEADING_2),
    P('Trong channel của server — mỗi lệnh ứng với 1 type playable:'),
    Code('/rc2-automate-playable-a     # build Type A (dark mode)\n/rc2-automate-playable-b     # build Type B (light)\n/rc2-automate-playable-c     # build Type C (magazine)\n/rc2-automate-playable-d     # build Type D (reader app mock)'),
    P('Bot sẽ filter rows trong CSV theo type tương ứng, sửa configs.ts, build, rồi upload các file .html vào channel.'),
    P('Hoặc filter thêm theo slug:'),
    Code('/rc2-automate-playable-a slug:the-cursed-blood\n/rc2-automate-playable-b slug:the-cursed-blood\n/rc2-automate-playable-c slug:the-cursed-blood\n/rc2-automate-playable-d slug:the-cursed-blood'),

    H('5. Khi nào cần đổi gì?', HeadingLevel.HEADING_1),

    H('5.1. Đổi file CSV sang version mới', HeadingLevel.HEADING_2),
    Bullet('Tạo file CSV mới (ví dụ rc2_creative_v33.csv)'),
    Bullet('Sửa CSV_PATH trong .env (nếu dùng Discord) hoặc dùng --csv trong CLI'),

    H('5.2. Thêm ảnh cho story mới', HeadingLevel.HEADING_2),
    Bullet('Copy 3 ảnh (cover, baner, text) vào src/assets/cover/ với đúng tên theo slug'),
    Bullet('Không cần sửa code'),

    H('5.3. Thêm story mới vào CSV', HeadingLevel.HEADING_2),
    Bullet('Thêm 1 row mới vào CSV với đủ 6 cột'),
    Bullet('Đảm bảo nội dung chapter bắt đầu bằng "Chapter N: Title"'),
    Bullet('Đảm bảo 3 ảnh tương ứng đã có trong src/assets/cover/'),

    H('6. Xử lý sự cố', HeadingLevel.HEADING_1),

    H('Lỗi Missing asset', HeadingLevel.HEADING_2),
    P('Nghĩa là thiếu 1 trong 3 ảnh. Kiểm tra src/assets/cover/ có đủ {slug}-cover.png, {slug}-baner.png, {slug}-text.png.'),

    H('Lỗi Both chapter columns are empty', HeadingLevel.HEADING_2),
    P('Cả 2 cột contenteachchapterx và contenteachchaptery đều trống. Điền nội dung vào CSV.'),

    H('Lỗi npm run build fail', HeadingLevel.HEADING_2),
    P('Đọc stderr, thường là lỗi TypeScript. Kiểm tra nội dung trong CSV có backtick ` hoặc ${ hay không — công cụ đã tự escape nhưng nếu có ký tự lạ khác có thể làm TS lỗi.'),

    H('Bot không phản hồi trong Discord', HeadingLevel.HEADING_2),
    Bullet('Kiểm tra terminal chạy node discord-bot.cjs còn mở và in "Bot online"'),
    Bullet('Kiểm tra bot đã được invite vào đúng server (GUILD_ID)'),
    Bullet('Chạy lại node register-commands.cjs'),

    H('Bot báo "Another automation run is in progress"', HeadingLevel.HEADING_2),
    P('Đợi lần chạy trước kết thúc rồi gọi lại. Chỉ 1 run tại 1 thời điểm (vì data.ts dùng chung).'),

    H('7. Các lệnh nhanh (cheat sheet)', HeadingLevel.HEADING_1),
    P('Copy cả 2 dòng cùng lúc rồi paste vào PowerShell hoặc Git Bash:'),
    Code('# Cài deps (1 lần)\ncd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnpm install\n\n# 1) DEV REVIEW — Preview trên browser (xem từng row trước khi build)\ncd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable"\nnpm run dev:preview\n\n# 2) BUILD TOÀN BỘ — TẤT CẢ A/B/C/D trong 1 lần (khuyên dùng)\ncd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\n\n# 3a) BUILD CHỌN 1 TYPE (A / B / C / D) — toàn bộ rows của type đó\ncd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode automate.cjs --type A --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\nnode automate.cjs --type B --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\nnode automate.cjs --type C --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\nnode automate.cjs --type D --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\n\n# 3b) BUILD CHỌN 1 TYPE cho 1 SLUG cụ thể\nnode automate.cjs --type D --slug the-cursed-blood --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\n\n# 3c) BUILD CHỌN 1 TYPE cho NHIỀU slug — chạy lần lượt\nnode automate.cjs --type D --slug the-cursed-blood --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\nnode automate.cjs --type D --slug the-seventh-time --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv"\n\n# 3d) BUILD MỌI type của 1 slug (bỏ --type, chỉ --slug)\nnode automate.cjs --csv "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\rc2_creative_playable.csv" --slug the-cursed-blood\n\n# Đăng ký Discord command (1 lần, đăng ký cả 4 lệnh a/b/c/d)\ncd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode register-commands.cjs\n\n# Khởi động bot (giữ terminal open)\ncd "D:\\Quang\\Works\\12. RC_2\\Creative\\Playable_Project\\red-chapters-playable\\automation"\nnode discord-bot.cjs\n\n# Trong Discord (mỗi lệnh chỉ filter 1 type)\n/rc2-automate-playable-a\n/rc2-automate-playable-b\n/rc2-automate-playable-c\n/rc2-automate-playable-d\n/rc2-automate-playable-d slug:the-cursed-blood'),

    P('Output file .html sẽ nằm trong red-chapters-playable/build/ với đúng tên từ cột "name" trong CSV.'),
];

const doc = new Document({
    creator: 'RC2 Playable Automation',
    title: 'RC2 Playable Automation — Hướng dẫn sử dụng',
    description: 'Vietnamese user guide',
    styles: {
        default: {
            document: {
                run: {
                    font: 'Calibri',
                    size: 22,
                },
            },
        },
    },
    sections: [{ children }],
});

(async () => {
    const buffer = await Packer.toBuffer(doc);
    const outPath = path.join(__dirname, '..', 'docs', 'RC2_Playable_Automation_Huong_Dan_v7.docx');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, buffer);
    console.log('Wrote', outPath);
})();
