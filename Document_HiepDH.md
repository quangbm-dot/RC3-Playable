## Tailwind CDN
- vào đây check class của tailwind
- `https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4`


## Update 08/06/2025
- Đã fix luôn lỗi `HTML requirements` của MTG Tool Test.
- Không cần làm bước 4, 5 nữa

## Để build ra các mạng
- Chạy `npm run build` để build ra file index trong `folder dist` trước.
- Chạy tiếp lệnh `node build-inline.cjs unity` để build ra file `index-unity` trong folder `build`.
- Cầm folder này `encrypt` -> `replace các mạng` -> `Riêng MTG` thì phải mở `notepad` thêm thẻ `meta`

- <meta name="viewport" content="width=device-width,user-scalable=no,initial-scale=1.0, minimum-scale=1.0,maximum-scale=1.0"/>
- thẻ này sẽ fix lỗi `HTML requirements` của MTG Tool Test. 

## Khi `replace các mạng`
- click 1 lần vào ![alt text](image.png);
- click 2 lần vào ![alt text](image-1.png);
- sau đó export ra -> Done