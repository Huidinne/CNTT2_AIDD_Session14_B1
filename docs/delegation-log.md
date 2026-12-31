# Nhật ký giao việc

Công cụ: Claude Code. Tôi giao cả đề bài trong một lời giao; agent chia thành các bước dưới đây. Tôi duyệt ở hai chỗ: kế hoạch giặt gấp và cách xử lý phiếu của chị Hạnh.

| STT | Lời giao (chép hoặc tóm tắt) | Agent làm gì | Tôi kiểm bằng cách | Nhận, sửa lại hay bỏ, vì sao | Commit |
|---|---|---|---|---|---|
| 1 | Hiểu app, chưa sửa. Vẽ sơ đồ. Chỉ ra chỗ README sai | Đọc toàn bộ code và lịch sử git, chạy bản gốc bằng Chrome, vẽ 3 sơ đồ, liệt kê 7 chỗ README sai | Ảnh `evidence/01`; bốn điều đối chiếu trong `handover.md` | Nhận. Bỏ thay đổi `package-lock.json` do `npm install` tự đảo thứ tự dòng. Đổi tên git của repo vì đang để tên anh Tuấn | `a1c0bdf` |
| 2 | Tái hiện lỗi #7 trên web, viết test, cho thấy test trượt | Nhập 5 kg giặt sấy, chụp trước và sau khi lưu. Viết 8 test, 3 test trượt ở đúng 5 kg | Ảnh `evidence/02`, `03`; `evidence/bug7-test-red.txt` | Nhận. Test chỉ ra cả 3 dịch vụ đều bị, không riêng giặt sấy | `5a35e07` |
| 3 | Sửa đúng nguyên nhân, ít thay đổi nhất, không sửa test | Đổi `>` thành `>=` trong `server.js` | `evidence/bug7-test-green.txt`, 8/8 xanh; ảnh `05`, `06` | Nhận. Chưa gom công thức giá ở bước này để commit sửa lỗi chỉ có việc sửa lỗi | `5a35e07` |
| 4 | Lập kế hoạch giặt gấp, chờ duyệt | Đưa kế hoạch 5 điểm, kèm hai phương án khác: không tách `pricing.js`, hoặc không báo lỗi 400 | Đọc kế hoạch, so với `change-request.md` | Duyệt nguyên kế hoạch. Bỏ phương án giữ hai bản công thức vì đó chính là nguyên nhân lỗi #7 | |
| 5 | Phiếu cũ của chị Hạnh xử lý thế nào | Đưa hai cách: giữ nguyên hoặc sửa thành 90.000 | So với mục 6 của yêu cầu đổi | Bỏ cách sửa dữ liệu. Giữ nguyên, để cô Ba quyết việc hoàn tiền | |
| 6 | Làm giặt gấp theo kế hoạch, sao lưu `shop.db` trước | Sao lưu, viết 11 test (đều trượt), viết code, thử nâng cấp trên bản chép dữ liệu, thử quay lại bản cũ | `evidence/express-test-red.txt`, `express-test-green.txt` (19/19); ảnh `04`, `07`, `08`; so 5 phiếu cũ với bản dự phòng | Nhận | `9458ea9` |
| 7 | Review hai thay đổi bằng agent mới, chỉ báo cáo | Agent review có ngữ cảnh riêng, tự chạy lại trên bản chép dữ liệu. Không thấy lỗi chặn, nêu 10 điểm | Đọc từng điểm. Hai cách làm sập máy chủ đã được chạy thử riêng và đúng như báo cáo | Không sửa thêm code: lỗi sập máy chủ có từ bản gốc, ngoài phạm vi, ghi vào nợ kỹ thuật. Có xử lý một điểm: huỷ phiếu thử #5 còn sót trong `shop.db` trên máy | |
| 8 | Viết bàn giao, nhật ký, cập nhật README | Viết `handover.md`, tệp này và README mới | Đối chiếu README với code và app đang chạy | Nhận | commit tài liệu cuối |
