# Tài liệu bàn giao: Giặt Là Cô Ba

Người bàn giao: Huidin                     Ngày: 31/12/2026

## App làm gì

Web nhỏ cho nhân viên quầy ghi phiếu giặt: nhập khách, số kg, dịch vụ, xem tạm tính, lưu phiếu, chuyển trạng thái cho tới khi trả đồ, xem tiền thu trong ngày. Chạy trên một máy, không có đăng nhập.

| Phần | Tệp |
|---|---|
| Giao diện (React) | `src/App.jsx`, `src/style.css` |
| Máy chủ và API (Node) | `server.js` |
| Công thức giá, dùng chung cho hai bên | `pricing.js` |
| Dữ liệu (SQLite) | `shop.db`, tự tạo khi chạy lần đầu, không nằm trong git |
| Test | `test/` |

## Cách chạy và kiểm

Cần Node.js 22.13 trở lên.

    npm install
    npm run build
    npm start        # http://localhost:4310
    npm test         # 19 test, dùng dữ liệu tạm, không đụng shop.db

Đổi cổng bằng `PORT`, đổi tệp dữ liệu bằng `DB_PATH`. Sửa `src/` hoặc `pricing.js` thì phải build lại và khởi động lại máy chủ.

Kiểm nhanh sau khi cài: nhập 5 kg giặt sấy phải ra 90.000; đánh dấu Giặt gấp phải ra 117.000, hẹn trả hôm nay, có chữ GẤP.

## Sơ đồ

Các phần của app:

```mermaid
flowchart LR
  staff["Nhân viên quầy"] --> ui["Giao diện React<br/>src/App.jsx"]
  ui -->|"GET, POST /api/orders<br/>POST /api/orders/:id/status<br/>GET /api/report"| server["Máy chủ Node<br/>server.js, cổng 4310"]
  server -->|"phục vụ tệp trong dist/"| ui
  server --> db[("SQLite<br/>shop.db, bảng orders")]
  pricing["pricing.js<br/>công thức giá"] -->|"tạm tính"| ui
  pricing -->|"số lưu vào phiếu"| server
```

Lưu một phiếu:

```mermaid
sequenceDiagram
  actor S as Nhân viên
  participant U as Giao diện
  participant A as Máy chủ
  participant D as shop.db
  S->>U: Nhập khách, dịch vụ, số kg, giặt gấp
  U->>U: Tính tạm tính bằng pricing.js
  S->>U: Bấm Lưu phiếu
  U->>A: POST /api/orders
  A->>A: Kiểm dữ liệu, tính tiền bằng pricing.js
  A->>D: INSERT vào bảng orders
  A-->>U: 201 và phiếu đã lưu
  U-->>S: Báo số phiếu, thành tiền
```

Vòng đời một phiếu:

```mermaid
stateDiagram-v2
  state "Mới nhận (received)" as received
  state "Đang giặt (washing)" as washing
  state "Chờ trả (ready)" as ready
  state "Đã trả (delivered)" as delivered
  state "Đã huỷ (cancelled)" as cancelled
  [*] --> received
  received --> washing
  received --> cancelled
  washing --> ready
  ready --> delivered
  delivered --> [*]
  cancelled --> [*]
```

Ba điều agent giải thích mà tôi đã tự đối chiếu:

| Điều agent nói | Tôi kiểm bằng cách | Đúng hay sai |
|---|---|---|
| Bản cũ: tạm tính ở giao diện và số lưu ở máy chủ là hai công thức riêng, khác nhau ở đúng 5 kg | Nhập 5 kg giặt sấy trên web bản cũ: ảnh `02` hiện 90.000, ảnh `03` lưu 100.000 | Đúng |
| App chạy ở cổng 4310, không phải 3000 như README; lệnh `npm run server` không tồn tại | Chạy `npm run server`: báo `Missing script: "server"`. Chạy `npm start`: web mở ở 4310 (ảnh `01`) | Đúng |
| Dữ liệu nằm trong `shop.db`, không phải `data.json`; tệp trống thì app tự tạo 4 phiếu mẫu | Chạy lần đầu: thư mục có thêm `shop.db`, không có `data.json`, màn hình có 4 phiếu #1 đến #4 (ảnh `01`) | Đúng |
| Chỉ phiếu Mới nhận mới huỷ được | Ảnh `01` và `03`: chỉ phiếu Mới nhận có nút Huỷ; `server.js` cũng chặn các trường hợp khác | Đúng |

Các bước chạy thử trên trình duyệt do Claude Code điều khiển Chrome thật; ảnh gốc nằm trong `docs/evidence/`.

## README cũ sai ở đâu

| README cũ nói | Thực tế | Bằng chứng (bản gốc `e4b4927`) |
|---|---|---|
| Chạy `npm run server` | Không có lệnh này. Phải `npm run build` rồi `npm start` | `package.json:5-9` |
| Mở cổng 3000 | Cổng 4310 | `server.js:9` |
| Giảm 10% từ 10 kg | Từ 5 kg, theo bảng giá ở quầy | `App.jsx:28`, phiếu lỗi #7 |
| Trạng thái: đang nhận, đang giặt, đã trả | Thiếu Chờ trả và Đã huỷ | `App.jsx:4`, `server.js:98-100` |
| Có xuất CSV doanh thu | Đã bỏ, chỉ còn chú thích | `server.js:115-117` |
| Dữ liệu trong `data.json` | SQLite, tệp `shop.db` | `server.js:10` |
| Muốn xoá dữ liệu thì xoá tệp | Xoá xong, lần chạy sau app tạo lại 4 phiếu mẫu | `server.js:24-30` |

README cũ cũng thiếu: phiên bản Node, `PORT`, `DB_PATH`, tìm và lọc phiếu, báo cáo trong ngày. README mới đã sửa các điểm này.

## Phiếu lỗi #7

- Cách tái hiện: chạy bản gốc, nhập giặt sấy 5 kg. Tạm tính 90.000 (`evidence/02-bug7-preview-90000.png`), bấm lưu ra 100.000 (`evidence/03-bug7-saved-100000.png`). Lần nào cũng bị.
- Nguyên nhân (lời của tôi): giá được tính ở hai nơi. Màn hình hiểu "từ 5 kg" là 5 kg trở lên (`>= 5`), máy chủ lại hiểu là phải hơn 5 kg (`> 5`). Vì vậy chỉ đúng 5 kg mới lệch; 4,9 kg hay 5,1 kg vẫn đúng. Màn hình đúng, máy chủ sai.
- Còn bị ở đâu nữa: cả ba dịch vụ đều bị ở đúng 5 kg. Khách bị tính dư 7.500 (giặt), 10.000 (giặt sấy), 15.000 (giặt ủi).
- Đã sửa gì: một ký tự trong `server.js`, `>` thành `>=` (commit `5a35e07`).
- Test đỏ trước, xanh sau (`npm test`, bản đầy đủ: `evidence/bug7-test-red.txt`, `evidence/bug7-test-green.txt`):

```text
TRƯỚC KHI SỬA                                SAU KHI SỬA
✔ wash 4.9 kg is saved as 73500              ✔ wash 4.9 kg is saved as 73500
✖ wash 5 kg is saved as 67500                ✔ wash 5 kg is saved as 67500
    75000 !== 67500
✔ wash 5.1 kg is saved as 68850              ✔ wash 5.1 kg is saved as 68850
✔ wash_dry 3 kg is saved as 60000            ✔ wash_dry 3 kg is saved as 60000
✖ wash_dry 5 kg is saved as 90000            ✔ wash_dry 5 kg is saved as 90000
    100000 !== 90000
✔ wash_dry 7 kg is saved as 126000           ✔ wash_dry 7 kg is saved as 126000
✖ wash_iron 5 kg is saved as 135000          ✔ wash_iron 5 kg is saved as 135000
    150000 !== 135000
✔ wash_iron 10 kg is saved as 270000         ✔ wash_iron 10 kg is saved as 270000
pass 5, fail 3                               pass 8, fail 0
```

- Phiếu đã lưu sai trước đó: phiếu #4 của chị Hạnh vẫn ghi 100.000, đúng ra là 90.000. Tôi quyết định **không sửa dữ liệu**, vì yêu cầu đổi mục 6 của cô Ba nói phiếu cũ giữ nguyên giá. **Cô Ba cần quyết** có hoàn 10.000 cho chị Hạnh không. Trên máy của tiệm, tìm các phiếu khác cũng bị bằng câu lệnh sau (chỉ đọc; chỉ có nghĩa với phiếu lưu trước khi sửa):

```sql
SELECT id, customer, phone, service, total, total * 0.1 AS overcharged
FROM orders
WHERE weight = 5 AND status <> 'cancelled'
  AND total = 5 * CASE service WHEN 'wash' THEN 15000 WHEN 'wash_dry' THEN 20000 ELSE 30000 END;
```

## Yêu cầu đổi: giặt gấp

- Đã đổi gì (commit `9458ea9`):
  - Ô **Giặt gấp** khi nhập, chữ **GẤP** trong danh sách (ảnh `07`, `08`).
  - Cộng 30% sau khi giảm giá: 3 kg giặt sấy gấp = 78.000, 5 kg = 117.000.
  - Phiếu gấp hẹn trả trong ngày, phiếu thường vẫn sau 2 ngày.
  - `POST /api/orders` nhận `express` (`true`/`false`, bỏ trống là `false`; giá trị khác trả lỗi 400). Phiếu trả về có `express`.
  - Công thức giá gom vào `pricing.js`, cả màn hình và máy chủ cùng dùng, nên tạm tính luôn bằng số lưu.
- Dữ liệu cũ được giữ bằng cách nào, tôi đã thử ra sao:
  - Khi khởi động, máy chủ thêm cột `express` mặc định 0 nếu chưa có. Không sửa dòng nào đang có.
  - Trước khi chạy bản mới đã chép `shop.db` ra `shop.backup-before-express.db`.
  - Chạy bản mới trên bản chép, rồi trên `shop.db`: 5 phiếu cũ giống hệt bản dự phòng ở mọi cột, không phiếu nào thành gấp (ảnh `04`). Khởi động lại lần hai vẫn đúng (có test).
  - 12 phiếu nhập qua trình duyệt, cả thường và gấp: tạm tính bằng số lưu ở mọi phiếu.
- Cách quay lại bản trước:
  1. Tắt máy chủ.
  2. `git checkout 5a35e07` (đã sửa lỗi #7, chưa có giặt gấp), rồi `npm run build` và `npm start`.
  3. Giữ nguyên `shop.db`: đã thử, bản cũ đọc và ghi được trên dữ liệu đã nâng cấp. Phiếu gấp vẫn giữ giá, chỉ không hiện chữ GẤP.
  4. Chỉ chép lại bản dự phòng nếu `shop.db` hỏng, vì các phiếu nhập sau lúc sao lưu sẽ mất.

## Rủi ro và nợ kỹ thuật (chưa làm)

Cần cô Ba biết hoặc quyết:

- Phiếu gấp không được đẩy lên đầu danh sách, chỉ có chữ GẤP. Danh sách vẫn xếp phiếu mới nhất trước, nên phiếu gấp nhận sáng có thể trôi xuống dưới.
- Phiếu gấp nhận lúc sát giờ đóng cửa vẫn hẹn trả trong ngày. App không có giờ chốt nhận.
- App không có đăng nhập. Ai vào được mạng của tiệm đều xem và sửa được phiếu, kể cả số điện thoại khách.
- Không có sao lưu tự động cho `shop.db`.

Nợ kỹ thuật:

| Mức | Vấn đề | Chỗ |
|---|---|---|
| Vừa | Một yêu cầu lạ làm sập cả máy chủ, phải chạy lại bằng tay. Đã thử: mở `/assets`, hoặc gửi `phone` dạng mảng. Dùng form bình thường không gặp. Có từ bản gốc | `server.js`, phần `createServer` không bắt lỗi |
| Vừa | `shop.db` trống hoặc `DB_PATH` gõ sai thì app tự tạo 4 phiếu mẫu, trông như mất dữ liệu | `server.js`, đoạn chèn phiếu mẫu |
| Thấp | Bấm Lưu hai lần thật nhanh có thể tạo hai phiếu; mất mạng thì không báo gì | `src/App.jsx`, hàm `save` |
| Thấp | API nhận số kg lạ như `true` hoặc 0,0001 | `server.js`, chỗ kiểm `weight` |
| Thấp | Chưa có test tự động cho giao diện. Nếu ai chép lại công thức giá vào `App.jsx` thì test không phát hiện | `test/` |
| Thấp | Test ngày hẹn trả có thể trượt nếu chạy đúng lúc nửa đêm | `test/express-orders.test.js` |
