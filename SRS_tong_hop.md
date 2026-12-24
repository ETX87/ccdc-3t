# SRS tổng hợp — App CCDC 3T

> Đặc tả yêu cầu **đã chốt** (theo code + `CLAUDE.md` tới 17/11/2026). Logic chi tiết: `TONG_HOP_LOGIC.md`.

## 1. Mục tiêu

Quản lý tập trung công cụ dụng cụ của nhiều pháp nhân: biết tài sản nào đang ở đâu / ai giữ, tồn vật tư từng kho, mọi lần
nhập – xuất – điều chuyển có chứng từ và người chịu trách nhiệm, cảnh báo kịp thời khi chậm xử lý hoặc tồn thấp.

## 2. Người dùng

Admin, Kế toán, HCNS, Quản lý, Thủ kho, Nhân viên (quyền ở `TONG_HOP_LOGIC.md` §3). Đăng nhập Google; tài khoản nhân viên
tự tạo từ ETX.

## 3. Màn hình (menu 2 lớp)

| Nhóm | Màn hình | Yêu cầu chính |
|---|---|---|
| Trên cùng | Tổng quan | Bố cục demo (v1.013): 4 thẻ việc của tôi · 4 số chính (tổng TS, đang dùng, sắp hết bảo hành, vật tư dưới tối thiểu) · dải TS theo trạng thái (bấm = mở Danh mục TS lọc sẵn) · biểu đồ giá trị theo tháng + cảnh báo theo loại · bảng việc đang mở; số thật từ dữ liệu |
| | Việc cần làm | Việc theo người (nhận hàng, duyệt, xử lý từ chối), quá 48 giờ nổi bật |
| | Cảnh báo | Danh sách cảnh báo, bỏ qua / hoàn tác với loại theo dõi |
| Tài sản cố định | Danh mục TS, Giao nhận TS, Xử lý TS (báo hỏng / thanh lý / tiêu huỷ), Kiểm kê, Tài sản của tôi | Mã tự sinh, QR, lịch sử từng tài sản |
| Vật tư tiêu hao | Danh mục vật tư, Nhập mua, Cấp phát tiêu hao (chuyển kho / cấp NV / tiêu dùng VP, import Excel), Điều chỉnh | Tồn tối thiểu, đơn giá tham khảo |
| Kho | Kho & tồn, Tồn theo kho (ma trận), Thẻ kho, Nhập – xuất – tồn theo kỳ | Chọn kỳ ngày / tháng / năm |
| Báo cáo | Tiêu dùng văn phòng, Theo công ty, Báo cáo email định kỳ | Xuất Excel |
| Cấu hình | Công ty (pháp nhân), Kho, Nhân viên (đồng bộ ETX, đổi mã / gộp), Tài khoản & phân quyền, Kết nối Drive / Gmail, App Nhiệm vụ | App Nhiệm vụ (Admin): thử khoá, bật / tắt, đẩy tay, nhật ký gửi; việc cần làm của từng người tự hiện trên App Nhiệm vụ eOffice, bấm mở đúng phiếu (BRD `thiet-ke/day-viec-can-lam-app-nhiem-vu.html`) |

- Popup chi tiết (phiếu, tài sản, vật tư, nhân viên) 95% màn hình, mở chồng nhau; có **luồng quy trình ngang** + nút "Xem chi tiết";
  mọi tên người / mã phiếu / tài sản trong popup bấm được.
- Tìm kiếm trên cùng: nhân viên, tài sản, vật tư, phiếu.
- Menu phụ nhóm Tài sản có nhóm **Cần xử lý** đứng đầu (Chờ tôi nhận · Chờ KT duyệt · Báo hỏng chờ duyệt — 2 mục sau chỉ Admin / Kế toán), số luôn hiện,
  đỏ = việc của chính mình, cam = chờ người khác; bấm = mở danh sách lọc sẵn. Màn danh sách TS, giao nhận, tồn kho tiêu hao có dải "Theo trạng thái" bấm lọc.
- Cuối cột 1: **Thông báo** (việc mới) và **Hướng dẫn** (PDF theo vai trò, chỉ người đã đăng nhập tải được). Màn Kiểm kê mở thẳng đợt đang thực hiện.

## 4. Yêu cầu chung

- Giao diện phong cách Apple khung 3 cột (sếp duyệt 11/12/2026, bản gốc `docs/demo-apple/demo-ccdc-apple.html`): cột icon teal theo nhóm menu, cột menu con có số việc,
  thanh trên chứa tiêu đề + tab + công cụ tìm / lọc / Excel (1 dòng), mật độ gọn (14/12/2026: thẻ / KPI / khoảng cách nhỏ, ưu tiên diện tích cho bảng), nút tác động ở thanh đáy cố định, mọi mã có nút sao chép; điện thoại < 980px: thanh teal + lưới menu, bảng thành thẻ.

- Mọi bảng danh sách dùng bảng dùng chung `gd/Bang` (`BangDemo`): lọc + sắp xếp trên tiêu đề cột (chữ tìm không dấu, giá trị chọn nhiều, ngày / số
  theo khoảng), chip đang lọc + ×, "x / y dòng", ☆ bộ lọc lưu trên máy, Cột ▾, Excel mọi cột đúng dòng đang lọc, điện thoại thành thẻ.
  Danh sách lớn (phiếu tiêu hao, nhân viên) lọc / sắp xếp / phân trang PHÍA SERVER (50 dòng / trang); còn lại tải đủ rồi lọc trên trình duyệt.
  Bảng con trong popup chi tiết (dòng phiếu, lịch sử, thẻ kho, nhập xuất tồn, hồ sơ vật tư / nhân viên, tồn tối thiểu) cũng theo kiểu này (v1.013);
  ô lọc / chọn cột nổi trên popup, Esc chỉ đóng ô lọc. Ngoại lệ: bảng nhập liệu trong form, bảng tóm tắt vài dòng.
- Menu phụ: số đỏ / cam = việc đang chờ (của mình / của người khác); không có việc thì hiện số tổng xám = đúng số dòng danh sách khi mở (theo bộ lọc mặc định).
- Nút tác động / xác nhận ở thanh việc đáy (1 nút chính + nút phụ / ⋯); tick nhiều dòng → thao tác hàng loạt (in tem, làm nhanh việc, bỏ qua cảnh báo).
- Không dùng hộp thoại trình duyệt (`prompt/alert/confirm`), dùng Modal.
- Đa ngôn ngữ VI / EN / ID; PWA cài được lên điện thoại; quét QR cần HTTPS, luôn có ô nhập mã tay.
- Mọi thời gian theo giờ Việt Nam; nút Back đóng popup trước rồi mới về màn trước.
- Nhân viên đã nghỉ việc vẫn chọn được trong phiếu xuất nhập tài sản / vật tư và kiểm kê (bàn giao, cân đối tài sản) — có cảnh báo nhắc người thao tác, không chặn.
- Thay đổi chứng từ đã duyệt không tự sửa — chỉ qua phiếu điều chỉnh có duyệt.
