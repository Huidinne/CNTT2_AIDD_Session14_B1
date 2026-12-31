# Quản lý tiệm giặt

Phần mềm ghi phiếu cho tiệm Giặt Là Cô Ba. Giao diện React, máy chủ Node, dữ liệu SQLite.

## Chạy

Cần Node.js 22.13 trở lên.

    npm install
    npm run build
    npm start

Mở http://localhost:4310

Mỗi lần sửa `src/` hoặc `pricing.js` phải chạy lại `npm run build` rồi khởi động lại `npm start`.

| Biến môi trường | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `4310` | Cổng máy chủ |
| `DB_PATH` | `shop.db` trong thư mục dự án | Tệp dữ liệu |

Khi sửa giao diện: chạy `npm start`, mở thêm cửa sổ lệnh chạy `npm run dev`, rồi vào http://localhost:4311.

## Kiểm thử

    npm test

Test chạy máy chủ thật trên cổng trống và dữ liệu tạm, không đụng tới `shop.db`.

## Chức năng

- Nhập phiếu: tên khách, số điện thoại, số kg, dịch vụ, ô Giặt gấp. Có số tạm tính trước khi lưu.
- Giá mỗi kg: giặt 15.000, giặt sấy 20.000, giặt ủi 30.000.
- Giảm 10% cho phiếu từ 5 kg.
- Giặt gấp: cộng 30% sau khi giảm giá, hẹn trả trong ngày, danh sách hiện chữ **GẤP**. Phiếu thường hẹn trả sau 2 ngày.
- Trạng thái: mới nhận → đang giặt → chờ trả → đã trả. Phiếu mới nhận có thể huỷ.
- Tìm theo tên hoặc số điện thoại, lọc theo trạng thái.
- Xem số phiếu đã trả và tiền thu trong hôm nay.

Công thức giá nằm ở một chỗ duy nhất: `pricing.js`.

## API

| Đường dẫn | Việc |
|---|---|
| `GET /api/orders?q=&status=` | Danh sách phiếu |
| `POST /api/orders` | Tạo phiếu: `customer`, `phone`, `service` (`wash`, `wash_dry`, `wash_iron`), `weight`, `express` (`true`/`false`, bỏ trống là `false`) |
| `POST /api/orders/:id/status` | Chuyển trạng thái: `status` |
| `GET /api/report?date=YYYY-MM-DD` | Số phiếu đã trả và tiền thu trong ngày |

## Dữ liệu

Lưu trong tệp `shop.db` (SQLite), không nằm trong git. **Đừng xoá tệp này**: mất hết phiếu, và lần chạy sau máy tự tạo lại 4 phiếu mẫu.

Sao lưu: tắt máy chủ, rồi chép `shop.db` sang chỗ khác.

## Việc còn lại

- [ ] In phiếu
- [ ] Xuất CSV doanh thu (chưa có)

Xem thêm [tài liệu bàn giao](docs/handover.md).
