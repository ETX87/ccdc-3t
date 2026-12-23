**Làn:** đầy đủ — kết nối mới sang hệ thống khác (App Nhiệm vụ eOffice), gửi việc tới từng nhân sự ở mọi pháp nhân.

# BẢN NHÁP YÊU CẦU NGHIỆP VỤ (BRD)
**Dự án:** Đẩy "Việc cần làm" của app CCDC lên App Nhiệm vụ eOffice

---

## 1. Hiện trạng
- App CCDC đã có màn **Việc cần làm** tính riêng cho từng người (chia nhóm Chờ duyệt · Cấp phát · Bàn giao · Khác), việc quá 48 giờ được tô nổi,
  có số đỏ trên menu và chuông. Nhưng người dùng **chỉ thấy khi tự mở app CCDC** — app chưa gửi việc nào lên App Nhiệm vụ eOffice.
- Khoá Cổng nhiệm vụ cho app CCDC đã được cấp nhưng chưa dùng lần nào.
- Hệ quả thấy được ngay: nhân viên ít khi mở app CCDC nên phiếu chờ họ xác nhận bị kẹt — hiện có **3 phiếu giao nhận tài sản chờ nhân viên xác nhận,
  cả 3 đã quá 48 giờ** (số liệu thật ngày 23/12/2026).
- Việc cần làm trong app chỉ hiện theo **công ty đang xem** ở thanh trên; người kiêm nhiệm nhiều pháp nhân phải đổi công ty mới thấy hết việc.
- Làn triển khai: Đầy đủ — kết nối mới sang hệ thống khác, gửi việc tới từng nhân sự ở mọi pháp nhân.

## 2. Cách làm
- **Các bước kỹ thuật & vận hành:**
  1. Kiểm tra khoá Cổng nhiệm vụ của app CCDC còn hiệu lực (thao tác "thử khoá", không ghi gì); nếu hết hạn thì xin Giám đốc cấp lại, cài vào kho bí mật của app.
  2. Dùng lại đúng danh sách Việc cần làm đang chạy trong app (cùng luật ai nhận việc gì, mốc 48 giờ, bỏ phiếu do chính mình lập) — không tính lại theo luật mới.
  3. Mỗi dòng việc có đường dẫn mở **đúng phiếu / đúng tài sản**, tự chuyển sang đúng công ty của phiếu đó.
  4. Gửi theo sự kiện khi phiếu đổi trạng thái + gửi lại toàn bộ định kỳ; thêm nút cho Admin: **"Đẩy việc lên App Nhiệm vụ"** và dòng trạng thái lần gửi gần nhất.
  5. Phương án dự phòng: Cổng nhiệm vụ lỗi thì app CCDC vẫn chạy bình thường (gửi chạy nền, lỗi chỉ ghi nhật ký); lần gửi định kỳ sau tự bù lại.
- **Quy tắc phân công và đối tượng nhận việc** (theo từng người, không theo vai — hàng chờ của Kế toán / HCNS tách ra cho từng người giữ vai ở công ty đó):
  - Kế toán (của công ty có phiếu): phiếu chờ KT duyệt — nhập mua tiêu hao, điều chỉnh tồn, chuyển công ty (vật tư / TSCĐ), báo hỏng, thanh lý, tiêu huỷ; trừ phiếu do chính mình lập.
  - Thủ kho / người nhận của kho: phiếu chuyển kho chờ nhận, phiếu thu hồi hoặc chuyển TSCĐ về kho chờ xác nhận.
  - Nhân viên: phiếu cấp phát / điều chuyển TSCĐ và cấp phát tiêu hao chờ chính mình xác nhận đã nhận.
  - HCNS: hoàn tất thanh lý / tiêu huỷ đã duyệt; tài sản hỏng chờ đề xuất xử lý (gộp thành một dòng kèm số tài sản); đợt kiểm kê đang thực hiện.
  - Người lập phiếu: phiếu bị Kế toán hoặc bên nhận từ chối, cần sửa / gửi lại.
  - Việc quá 48 giờ (mốc đang dùng trong app) đánh dấu **gấp**. Không dòng nào gửi cho Giám đốc (CCDC không có bước Giám đốc tự tay duyệt).
- **Thời điểm kích hoạt cập nhật:**
  - Cập nhật tức thời: khi lập phiếu mới, khi duyệt / từ chối / xác nhận nhận / hoàn tất phiếu, khi mở hoặc đóng đợt kiểm kê.
  - Cập nhật định kỳ: gửi lại toàn bộ danh sách mỗi 15 phút trong giờ làm việc và 1 lần mỗi đêm; các việc vừa chạm mốc 48 giờ được đánh dấu gấp trong lần gửi này.
- **Vị trí hiển thị:** App Nhiệm vụ eOffice, tab Liên kết, khối **"CCDC"**. Bấm dòng việc mở đúng phiếu trong app CCDC; dòng gộp (tài sản hỏng) mở đúng danh sách.
  Việc mới có thông báo về điện thoại.
- **Yêu cầu bảo mật:** Tiêu đề chỉ ghi nhãn công ty + mã phiếu + việc cần làm + số tài sản / số dòng hàng (vd "[3T] CK-000123 · Nhận chuyển kho · 5 mặt hàng");
  không gửi đơn giá, giá trị tiền, ghi chú, lý do từ chối hay số serial. Khoá chỉ nằm trong kho bí mật của app.
- **Nội dung xin ý kiến Giám đốc chốt:**
  1. Nhân viên thường (người nhận cấp phát / điều chuyển) có nhận việc trên App Nhiệm vụ không, hay chỉ Kế toán / HCNS / thủ kho? (Đề xuất: Có gửi cho nhân viên — đây là
     nhóm hay quên xác nhận nhất, đang có 3 phiếu kẹt quá 48 giờ.)
  2. Gửi việc của mọi công ty người đó có quyền, hay chỉ công ty đang chọn trong app? (Đề xuất: Gửi đủ mọi công ty, có nhãn công ty ở đầu dòng — App Nhiệm vụ không có ô chọn công ty.)
  3. Có gửi Cảnh báo (tồn âm, dưới tồn tối thiểu, đơn giá bất thường, sắp hết bảo hành) không? (Đề xuất: Không — chỉ gửi việc có người phải làm; cảnh báo vẫn xem trong app.)
  4. Mỗi phiếu một dòng hay gộp theo loại việc? (Đề xuất: Mỗi phiếu một dòng để bấm mở đúng phiếu; riêng tài sản hỏng gộp một dòng; người có quá 20 dòng thì cổng tự gộp phần dư.)

## 3. Ảnh hưởng
- **Phạm vi không can thiệp/không thay đổi:** Luật ai được duyệt / nhận / xác nhận, mốc 48 giờ, phân quyền theo công ty, màn Việc cần làm, cảnh báo, chuông và báo cáo tuần trong app CCDC.
- **Hệ thống liên quan:** Kết nối mới sang App Nhiệm vụ eOffice (chỉ gửi đi, không nhận về); dùng email đăng nhập / mã nhân sự sẵn có để chỉ người nhận. Không đổi cơ sở dữ liệu
  ngoài một bảng nhỏ ghi lần gửi gần nhất. Cổng lỗi không làm gián đoạn app CCDC.

## 4. Chi phí
- Không phát sinh chi phí dịch vụ ngoài (Cổng nhiệm vụ của công ty, lịch chạy của Cloudflare nằm trong gói đang dùng); 1 người làm (Chuyên gia AI) + 1 Kế toán, 1 HCNS, 1 thủ kho, 1 nhân viên thử.
- Thời gian dự kiến: ~2 ngày làm việc sau khi Giám đốc duyệt (1 ngày kết nối + gửi theo sự kiện / định kỳ, 0,5 ngày nút Admin + đường dẫn mở đúng phiếu, 0,5 ngày thử với người thật, triển khai, tài liệu).

## 5. Cách kiểm
- Kiểm tra đối soát số lượng công việc: số việc trên App Nhiệm vụ của từng người thử (Kế toán, HCNS, thủ kho, nhân viên) khớp với màn Việc cần làm của họ trong app CCDC (cộng đủ mọi công ty).
- Kiểm tra xử lý phiếu: khi duyệt / từ chối / xác nhận nhận / hoàn tất xong, dòng việc tương ứng tự biến mất khỏi App Nhiệm vụ; phiếu bị từ chối hiện ngay cho người lập.
- Kiểm tra gấp: phiếu quá 48 giờ hiện dấu gấp và nằm đầu danh sách.
- Kiểm tra thông báo và điều hướng: phiếu mới → điện thoại người nhận có thông báo; bấm vào mở đúng phiếu, đúng công ty.
- Kiểm tra dự phòng: tạm làm hỏng kết nối cổng → app CCDC vẫn lập / duyệt phiếu bình thường; nối lại thì lần gửi định kỳ sau bù đủ việc.
- Kiểm tra bảo mật: tiêu đề trên App Nhiệm vụ không có giá trị tiền, ghi chú hay lý do từ chối.
