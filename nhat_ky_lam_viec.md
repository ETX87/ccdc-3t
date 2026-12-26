# Nhật ký làm việc — App Quản lý công cụ dụng cụ (CCDC 3T)

> Mỗi đợt làm việc 1 mục, **mới nhất ở trên**: ngày, phiên bản, yêu cầu, đã làm gì, kiểm thử gì, việc còn dở. Chỉ ghi thêm, không xoá mục cũ.
> Không ghi tài khoản, mật khẩu, khoá hay mô tả lỗ hổng bảo mật vào file này (repo có thể công khai).

## 26/12/2026 — 3TNV-2601316 · TDH-062: v1.018 tự xác nhận phiếu trước tháng 12, App Nhiệm vụ chỉ gửi phiếu từ tháng 12

**Đã lên bản thật 13:54 26/12/2026 (giờ VN)** · v1.018 · commit 2bd96ed · Worker version d378c274 · migration 0024 (sửa dữ liệu) · sao lưu D1 trước khi ghi.

**Kiểm bản thật:** phiếu trước tháng 12 chờ xác nhận 680 → 0, 680 dòng nhật ký; từ tháng 12 giữ 237; tổng tồn 39.683 không đổi; 26 phiếu đang chuyển giữ nguyên. Lượt gửi 14:00: gỡ 587 việc, còn 229 việc / 193 người, khớp số cổng thật; hạn sớm nhất 03/12/2026, 197 việc gấp.

**Yêu cầu (nguyên văn):** "các tài sản, ccdc trước tháng 12 cho auto xác nhận, chúng ta sẽ chỉ gửi thông báo từ tháng 12" · "ghi log là đơn cũ trên hệ thống, tự xác nhận auto"

**Đã làm:** migration 0024 (sửa dữ liệu) đánh dấu đã xác nhận 680 phiếu cấp phát tiêu hao lập trước 01/12/2026, mỗi phiếu 1 dòng nhật ký đứng tên tài khoản hệ thống. `congNhiemVu.ts` không gửi phiếu trước 01/12/2026.
Tài sản cố định: không có phiếu nào trước tháng 12 còn chờ (3 phiếu đang chờ đều lập 05/12). **Không đụng 26 phiếu chuyển kho đang chuyển** (xác nhận sẽ cộng tồn kho nhận).

**Kiểm thử:** chạy trên bản xuất D1 thật ngày 26/12 (đồng thời là bản sao lưu): chờ xác nhận trước tháng 12 680 → 0, từ tháng 12 giữ 237; tồn kho 1.234 dòng, số lượng, giá trị, trạng thái phiếu không đổi; chạy lại lần 2 không thêm gì.
Danh sách gửi App Nhiệm vụ so với màn Việc cần làm (bỏ phiếu trước mốc): 72 tài khoản, 0 lệch.

**Mã việc:** chủ hệ thống quyết định dùng chung mã của nhiệm vụ đẩy thông báo: "dùng chung mã may của nhiệm vụ đẩy thông báo (đây là fix các đơn cũ để xử lý cho việc đẩy thông báo mới nhất)".

## 26/12/2026 — TDH-062: BRD bản 2 "Báo chưa nhận hàng & HCNS xác nhận thay", đã chốt 4 câu (chưa sửa code)

**Yêu cầu (nguyên văn):** "Chốt cả bốn câu B. Em ghi vào mục Đã chốt, lên bản 2; commit vẫn chờ mã TDH ／ 3TNV"

**Đã làm:** chuyển 4 câu sang mục "Đã chốt": cộng lại tồn khi kho đã kiểm · HCNS chỉ xác nhận thay người không tự bấm được · bắt buộc ghi căn cứ, ảnh tuỳ · làm tiêu hao trước. Bản 1 giữ ở `-v1.html`. Logic / SRS chưa đổi vì chưa sửa code.

**Kiểm thử:** dựng HTML, không còn mục "Còn cần chốt", link bản 1 có file.

**Mã việc:** chủ hệ thống chốt dùng `TDH-062` cho đề xuất này.

**Còn dở:** mã Mây + duyệt trước khi sửa code (đổi luồng, phân quyền).

## 26/12/2026 — TDH-062: BRD bản 1 "Báo chưa nhận hàng & HCNS xác nhận thay" (chờ chốt, chưa sửa code)

**Yêu cầu (nguyên văn):** "Soạn cả hai. Viết đề xuất nút báo chưa nhận và HCNS xác nhận thay, chưa sửa mã"

**Đã làm:** `thiet-ke/bao-chua-nhan-hcns-xac-nhan-thay.html` + `.spec.py`, 3 bước: nhân viên báo chưa nhận → kho xử lý (mời xác nhận lại / trả về kho / lập lại phiếu đúng) → HCNS xác nhận thay phiếu người nhận không tự bấm được.
Số thật sáng 26/12: 118 phiếu đủ điều kiện xác nhận thay (3T 87, NSKX 31) = 52 đã nghỉ + 39 chưa có tài khoản + 27 không gắn mã; 1 phiếu còn lại do nhân viên thiếu quyền công ty. Logic / SRS chưa đổi vì chưa sửa code.

**Kiểm thử:** dựng HTML, xem ở 1280px và 390px, không tràn ngang.

**Còn dở:** 4 câu cần chốt (lúc cộng lại tồn, phạm vi HCNS xác nhận thay, căn cứ, tài sản cố định); mã TDH / 3TNV để commit; mã Mây + duyệt trước khi sửa code (đổi luồng, phân quyền).

## 26/12/2026 — 3TNV-2601316 · TDH-062: kiểm chức năng nhân viên tự xác nhận + đính chính số (chỉ đọc, không đổi code)

**Yêu cầu (nguyên văn):** "quan trọng: các tồn đọng đó trên app CCDC có chức năng để nhân viên tự xác nhận chưa?"

**Kết quả:** đã có: màn Việc cần làm (nút Xác nhận từng dòng, tick nhiều dòng › Làm nhanh) và nút "Xác nhận đã nhận" trong chi tiết phiếu; dùng được cho cả phiếu dữ liệu cũ. Bản thật: 26 người đã bấm 55 phiếu từ 13/10, có 6 phiếu cũ.
- Chưa có: nút "Chưa nhận / nhận sai" cho cấp phát tiêu hao (chỉ phiếu chuyển kho có Từ chối nhận); người khác xác nhận thay.
- 119 / 919 phiếu chưa xác nhận không nằm trong App Nhiệm vụ: 52 nhân viên đã nghỉ, 37 đang làm nhưng hồ sơ không có email, 27 không gắn mã nhân viên, 3 có email (chưa rõ lý do).

**Đính chính mục dưới:** 32 / 338 (tháng 11) và 44 / 282 (tháng 12) gộp cả phiếu xuất vào kho tiêu hao tự xác nhận. Riêng phiếu cấp cho người: tháng 11 là 18 / 324, tháng 12 là 20 / 258.

## 26/12/2026 — 3TNV-2601316 · TDH-062: trả lời 2 điểm Mây báo chưa đạt (chỉ đọc, không đổi code, không sửa dữ liệu)

**Yêu cầu (Mây, 22:14 25/12):** (1) không có việc nào của Kế toán, HCNS; (2) 769 / 829 việc hiện đỏ, nhiều việc hạn từ 2025: phiếu thật chưa xác nhận hay phiếu cũ chưa gỡ.

**Kết quả đọc D1 thật:**
- (1) Không phải lỗi gửi. Phiếu chờ Kế toán cuối cùng (NM-2612-0018) lập 17:02 25/12, lên cổng 17:03 (1 việc mới), Kế toán duyệt 22:00:47, gỡ 22:00:57 → lúc Mây xem không còn phiếu chờ duyệt.
  HCNS: 0 phiếu thanh lý / tiêu hủy chờ hoàn tất, 0 tài sản hỏng, 0 đợt kiểm kê đang mở. Loại việc HCNS mới thử ở máy, chưa phát sinh trên bản thật.
- (2) Hiện 818 việc, 760 gấp (quá 48 giờ): 107 phiếu dữ liệu cũ chuyển từ hệ cũ (92 cấp phát + 15 nhận chuyển kho; hệ cũ ghi "Chờ quản lý xác nhận"), 653 việc lập trên app (650 cấp phát tiêu hao, 2 cấp phát TSCĐ, 1 bị từ chối).
  Phiếu cấp phát tiêu hao lập tháng 11: 32 / 338 đã xác nhận; tháng 12: 44 / 282. Trạng thái trong app đúng là chưa xác nhận; chưa đối chiếu lại hệ cũ sau lần đồng bộ tháng 10.

**Còn dở:** chủ hệ thống chốt cách xử lý 107 phiếu cũ và 650 phiếu nhân viên chưa xác nhận (sửa dữ liệu / đổi luật → cần mã Mây).

## 26/12/2026 — 3TNV-2601316 · TDH-062: kiểm sau 2 ngày chạy thật, soạn báo hoàn thành (không đổi code)

**Yêu cầu:** mã liên kết của việc trên bảng nhiệm vụ là `TDH-062`; soạn "Kết quả" và "Cách kiểm" cho form báo hoàn thành.

**Đã làm:** gắn `TDH-062` vào nhãn BRD và nhật ký. Không cần mã Mây: không đổi luồng, quy trình.

**Kiểm bản thật (chỉ đọc):** 24/12 15:57 → 26/12 09:15: 72 lượt định kỳ + 44 lượt theo sự kiện, 0 lỗi, 0 người không rõ, 6 việc mới đã bắn thông báo. Đang giữ 818 việc / 285 người, khớp số của cổng.

**Còn dở:** người thật mở App Nhiệm vụ bấm thử 1 việc.

## 24/12/2026 — 3TNV-2601316: v1.017 Đẩy "Việc cần làm" lên App Nhiệm vụ eOffice

**Đã lên bản thật 15:45 24/12/2026 (giờ VN) và ĐÃ BẬT GỬI** (yêu cầu "deploy và bật luôn") · v1.017 · commit 2b9f52a · Worker version 54aca456 · migration 0023 · secret `TASK_FEED_KEY` đã cài · sao lưu D1 trước khi migrate.

**Kiểm bản thật:** trang chủ / `/api/health` 200, API Admin khi chưa đăng nhập 401. Lần gửi đầu 15:57 (do nhân viên xác nhận phiếu, trước cả lượt định kỳ): app gửi 846 việc / 293 người, cổng thật giữ đúng 846 việc / 293 người, 0 người không rõ, 0 lỗi;
gồm 825 cấp phát tiêu hao chờ NV xác nhận, 15 nhận chuyển kho, 3 chờ KT duyệt, 2 cấp phát TSCĐ, 1 bị từ chối. Lần đầu cổng không bắn thông báo.

**Yêu cầu (nguyên văn):** "nhiệm này này không cần mã MAY vì đã có sẵn cổng API theo yêu cầu từ giám đốc" → chủ hệ thống quyết định làm việc này không cần mã `MAY-`, theo dõi bằng mã 3TNV-2601316.

**5W1H:** Who: Kế toán, HCNS, thủ kho, nhân viên, người lập phiếu nhận việc; Admin quản lý kết nối. When: ngay khi phiếu đổi trạng thái + 15 phút / lần 7h–18h45 + 0h.
Where: App Nhiệm vụ › Liên kết › khối CCDC; Admin ở Cấu hình › App Nhiệm vụ. What: đúng danh sách Việc cần làm, mỗi phiếu một dòng, bấm mở đúng phiếu, đúng công ty; xong thì tự gỡ.
Why: trước đây phải tự mở app CCDC mới biết có việc. How: Admin Thử khoá → Bật gửi; cổng lỗi thì app vẫn chạy, chỉ ghi nhật ký, lần định kỳ sau bù.

**Đã làm:** `lib/congNhiemVu.ts` (gom việc mọi người 1 lượt truy vấn, gửi ảnh chụp đủ), route Admin `/api/cong-nhiem-vu`, gửi nền sau thao tác ghi, cron mới, màn Cấu hình › App Nhiệm vụ,
link `/?viec=…&ct=…` mở đúng phiếu (giữ được qua đăng nhập, tự đổi công ty). Tài khoản Admin không nhận việc theo vai (đúng bảng người nhận trong BRD).

**Kiểm thử (local, bản sao dữ liệu + cổng giả lập, không gọi cổng thật):** `scripts/kiem_cong_nhiem_vu.py` so danh sách gửi với màn Việc cần làm của 202 tài khoản, đủ 12 loại việc: 0 lệch;
sau khi thêm so cờ gấp: chạy lại 42 tài khoản (đủ mọi vai, đủ 12 loại): 0 lệch. Nhân viên xác nhận → việc gỡ trong 1 giây; người hết việc được gửi danh sách rỗng; cổng lỗi 500 / 401 → ghi nhật ký,
không bật được khi khoá hỏng; cron chạy; nhân viên gọi API Admin → 403; link mở đúng khi đang lọc công ty khác, khi chưa đăng nhập, kiểm kê, tài sản hỏng; 390px không tràn ngang. EN / ID thiếu 0.

**Cần biết trước khi bật (đọc D1 thật 24/12):** ngoài 3 phiếu giao nhận TSCĐ nêu trong BRD, còn **939 phiếu cấp phát tiêu hao** nhân viên chưa xác nhận (334 người; 285 người đang làm có tài khoản sẽ nhận việc).

**Còn dở:** người thật mở App Nhiệm vụ bấm thử 1 việc; kết nối lại Gmail / Drive (Cấu hình); lịch email chạy tối thứ Tư thay vì thứ Năm.

## 24/12/2026 — 3TNV-2601316: BRD bản 3, chủ hệ thống chốt 4 câu (chờ mã Mây, chưa sửa code)

**Yêu cầu (nguyên văn):** "Duyệt, theo đề xuất"

**Đã làm:** `thiet-ke/day-viec-can-lam-app-nhiem-vu.html` lên bản 3, chuyển 4 câu sang mục "Đã chốt": gửi cả nhân viên thường · mọi công ty người đó có quyền
(nhãn [3T] / [NSKX]) · không gửi Cảnh báo · mỗi phiếu một dòng (tài sản hỏng gộp một dòng). Bản 2 giữ ở `-v2.html`. Logic / SRS chưa đổi vì chưa sửa code.

**Kiểm thử:** dựng HTML, không còn mục chờ chốt.

**Còn dở:** kho chưa có issue / mã `MAY-` cho việc này. Theo luật 24/12/2026, mã `3TNV-` để xác định việc, code và deploy vẫn cần mã Mây → có mã thì làm theo BRD bản 3,
commit ghi cả hai mã.

## 24/12/2026 — 3TNV-2601316: gắn mã giao việc cho BRD Đẩy "Việc cần làm" lên App Nhiệm vụ (chờ duyệt, chưa sửa code)

**Yêu cầu (nguyên văn):** "mã giao việc \"3TNV-2601316\" thay cho mã MAY-xxxx"

**Đã làm:** việc này dùng mã giao việc `3TNV-2601316` thay cho mã `MAY-xxxxx` (dòng đầu commit, nhật ký, nhãn BRD). Gắn mã vào nhãn đầu trang BRD bản 2 và dựng lại
`thiet-ke/day-viec-can-lam-app-nhiem-vu.html`; nội dung BRD không đổi nên giữ số bản 2. Logic / SRS không đổi vì chưa sửa code.

**Kiểm thử:** dựng lại HTML, so với bản cũ chỉ khác dòng nhãn đầu trang.

**Còn dở:** Giám đốc duyệt BRD và chốt 4 câu ở mục "Còn xin Giám đốc chốt" → mới bắt đầu làm.

## 23/12/2026 — BRD chuyển sang MẪU CHUẨN HTML (bản 2, chờ duyệt, chưa sửa code)

**Yêu cầu (nguyên văn):** "kiểm tra mẫu BRD này: rồi tiến hành thay đổi format BRD theo mẫu chuẩn và lưu lại sau này tất cả BRD theo mẫu chuẩn" + mẫu https://du-lieu-kho-ktv.web.app/thiet-ke/kiem-ke-kho.html

**Đã làm:** viết lại BRD Đẩy Việc cần làm lên App Nhiệm vụ eOffice thành trang HTML theo mẫu chuẩn (nhãn Bản · Làn · Thay bản → bảng các bước → từng bước: ai · ở đâu · hạn · trạng thái · app ghi, thao tác bấm gì, màn hình máy tính + điện thoại → phân quyền → ảnh hưởng · chi phí · nghiệm thu → còn xin Giám đốc chốt kiểu A / B). File `thiet-ke/day-viec-can-lam-app-nhiem-vu.html` (+ `.spec.py` để dựng lại bằng `~/.claude/mau-BRD/dung_brd.py`). Gỡ bản chữ cũ `BRD_day_viec_can_lam_len_App_Nhiem_vu.md` (còn trong lịch sử Git). Nội dung, số liệu, câu hỏi giữ như bản 1.

**Kiểm thử:** dựng HTML, mở xem từng màn hình (không vỡ khung). Không đổi code / dữ liệu.

**Còn dở:** chờ Giám đốc duyệt; đưa lên Mây xin mã MAY.

## 23/12/2026 — BRD: Đẩy "Việc cần làm" lên App Nhiệm vụ eOffice (chờ duyệt, chưa sửa code)

**Yêu cầu (nguyên văn):** "Tạo lại BRD cho \"Đẩy 'Việc cần làm' của app CCDC lên App Nhiệm vụ eOffice\""

**Đã làm:** soạn `BRD_day_viec_can_lam_len_App_Nhiem_vu.md` theo mẫu chuẩn "BẢN NHÁP YÊU CẦU NGHIỆP VỤ (BRD)" (dòng đầu `**Làn:** đầy đủ`): hiện trạng,
cách làm (dùng lại đúng danh sách Việc cần làm, gửi theo sự kiện + định kỳ, nút Admin, dự phòng khi cổng lỗi), người nhận theo từng vai, bảo mật tiêu đề,
4 câu xin Giám đốc chốt (gửi cho nhân viên thường? mọi công ty? cảnh báo? mỗi phiếu 1 dòng?), ảnh hưởng, chi phí ~2 ngày, cách kiểm.

**Kiểm thử:** chỉ truy vấn đọc D1 thật lấy số liệu (3 phiếu giao nhận chờ nhân viên xác nhận, cả 3 quá 48 giờ). Không đổi code / dữ liệu.

**Còn dở:** đưa BRD lên Mây xin mã MAY + Giám đốc duyệt; duyệt xong lưu vào `docs/yeu-cau/MAY-xxxxx.md` rồi mới làm.

## 14/12/2026 — v1.016: Thu gọn giao diện (mật độ gọn, tiết kiệm diện tích)

**Đã lên bản thật 14:44 14/12/2026 (giờ VN)** · v1.016 · commit 296bc36 · Worker version 2ee9c72f · không có migration · kèm 4 PDF hướng dẫn. Kiểm: trang chủ / `/api/health` 200, bundle `index-D73Y0Yej.js` chứa 1.016, CSS mới có khối mật độ gọn, PDF chưa đăng nhập → 401.

**Yêu cầu (nguyên văn):** "thu gọn giao diện lại, skill chung sửa lại, các giao diện tiết kiêm diện tích hơn" (kèm ảnh màn Tổng quan).

**Đã làm:**
- Khối `MAT DO GON` cuối `gd/bo-sung.css` (áp cả app, không sửa `demo.css` tự sinh): cột menu 228 → 208px, mục menu thấp hơn, thanh trên 68 → 60px, thanh việc đáy 53 → 43px,
  vùng nội dung lề 22 → 16px; tiêu đề mục, lưới (16 → 10px), thẻ (đệm 18×20 → 12×14), thẻ việc (130 → 94px), KPI (76 → 67px), dải trạng thái (117 → 101px), ô bảng (9×10 → 6×9).
- Thẻ KPI màn cũ (Phiếu tiêu hao, Kho…): icon nhỏ bên trái, dòng phụ gộp 1 dòng (130 → ~100px); điện thoại ẩn icon + dòng phụ thứ 2.
- Tổng quan: 4 thẻ việc trải đủ chiều ngang (auto-fit, hết cột trống bên phải).
- Skill chung: `khung-giao-dien-3t` (kit `bo-sung.css` + `Khoi.tsx`, luật "Mật độ gọn" trong SKILL.md) và `giao-dien-apple` (số KPI, bo góc, khoảng cách) sửa theo cùng số đo.

**Kiểm thử (local):** đo bằng script ở 1536px: nội dung Tổng quan tới biểu đồ ngắn hơn ~120px; màn Phiếu tiêu hao KPI thấp hơn ~30px; điện thoại 390px không tràn ngang, KPI 1 dòng phụ.
Typecheck + build xanh.

## 13/12/2026 — v1.015: Nhân viên đã nghỉ vẫn chọn được trong phiếu xuất nhập + cảnh báo

**Đã lên bản thật 19:25 13/12/2026 (giờ VN)** · v1.015 · commit f43404f · Worker version 3a2e1534 · không có migration · kèm 4 PDF hướng dẫn. Kiểm: trang chủ / `/api/health` 200, bundle `index-C6jO1ZXt.js` chứa 1.015, PDF chưa đăng nhập → 401.

**Yêu cầu (nguyên văn):** "nhân viên đã nghỉ vẫn còn phải làm hồ sơ bàn giao + cân đối tài sản nên vẫn phải hiện trong danh sách xuất nhập tài sản
(chỉ cần thêm 1 cảnh báo, đây là nhân viên đã nghỉ việc để nhắc người thao tác)".
Bối cảnh: hỏi vì sao không tìm thấy "Thị Đào" — hồ sơ NS-051 bị đồng bộ ETX chuyển nghỉ việc ngày 20/11/2026 nhưng vẫn còn giữ 3 tài sản.

**Đã làm:**
- Tên nhân viên hiển thị (hàm `TEN_NV`) tự thêm đuôi " · Đã nghỉ việc" khi hồ sơ đã nghỉ → thấy ở mọi danh sách / phiếu / báo cáo.
- Cấp phát & điều chuyển (phiếu giao nhận), Chuyển kho / cấp vật tư cho NV, Kiểm kê (người giữ thực tế): danh sách chọn nhân viên gồm cả người đã nghỉ
  (xếp sau người đang làm); chọn người đã nghỉ → khung cảnh báo cam "Nhân viên đã nghỉ việc." + câu nhắc (thu hồi / bàn giao: đối chiếu hồ sơ bàn giao;
  giao thêm: kiểm tra lại trước khi giao). Chỉ cảnh báo, không chặn.
- Server bỏ điều kiện "đang làm việc" khi kiểm nhân viên trong phiếu giao nhận / chuyển kho (chỉ kiểm tồn tại); Quản lý vẫn thu hồi được tài sản từ cấp dưới đã nghỉ.
- Nhóm của tôi + số đếm menu: thêm cấp dưới đã nghỉ còn giữ tài sản. Báo cáo Theo nhân viên bỏ nhãn "Đã nghỉ" trùng (tên đã có đuôi).

**Kiểm thử (local, bản sao dữ liệu):** typecheck FE / BE xanh, build xanh, bản dịch EN / ID thiếu 0. API danh sách NV gồm người nghỉ (NS-640, đuôi đúng);
phiếu Cấp phát chọn NS-640 → hiện cảnh báo "giao thêm"; phiếu Thu hồi chọn NS-640 → cảnh báo "thu hồi / bàn giao" + 2 tài sản họ đang giữ hiện để chọn (không bấm lưu).

**Còn dở / lưu ý:** đuôi " · Đã nghỉ việc" do server ghép nên giao diện EN / ID vẫn thấy tiếng Việt. Tìm nhân viên chữ thường có dấu ("thị đào") ở màn
Nhân viên chưa ra (SQLite chỉ gập hoa / thường chữ không dấu) — chưa sửa, chờ quyết định.

## 13/12/2026 — v1.014: Số tổng xám cạnh mục menu + sửa tô menu ở báo cáo

**Đã lên bản thật 19:05 13/12/2026 (giờ VN)** · v1.014 · commit 9923ccc · Worker version b0a79deb · không có migration · kèm 4 PDF hướng dẫn. Kiểm: trang chủ / `/api/health` 200, bundle `index-C5XIcurM.js`, PDF chưa đăng nhập → 401.

**Yêu cầu:** "Làm tiếp" (phần còn lại sau v1.013: số tổng xám cạnh mục menu phụ như demo; lỗi menu vẫn tô "Theo bộ phận" khi chuyển sang báo cáo Theo nhân viên).

**Đã làm:**
- Số tổng màu xám cạnh mục menu phụ (khi không có số việc đỏ / cam): mỗi số gọi ĐÚNG API của màn đó với ĐÚNG bộ lọc mặc định của màn
  (`lib/demMenu.ts`) — Danh mục tài sản (tất cả), Tài sản của tôi, Nhóm của tôi, Cấp phát & điều chuyển (tháng này), Báo hỏng / Thanh lý (năm nay),
  Phiếu tiêu hao (tháng này), Tồn kho tiêu hao (Còn hàng / Tồn âm / Đang về), Danh mục vật tư, Nhân viên (đang làm), Công ty. Chỉ đếm nhóm menu đang mở,
  đếm lại khi dữ liệu thay đổi; số hiện đủ (1.403), không cắt "99+". Không gắn số cho Kiểm kê, Kho & tồn, Báo cáo (không có 1 con số tổng tương ứng).
- Báo cáo Theo bộ phận: bấm bộ phận → mở báo cáo Theo nhân viên qua điều hướng (tham số `bo_phan`) → menu tô đúng mục, nút Back quay lại đúng báo cáo trước.

**Kiểm thử (local, bản sao dữ liệu):** typecheck xanh, bản dịch EN / ID thiếu 0. Script bấm từng mục có số xám, so với "x / y dòng" của bảng khi mở: Danh mục TS
1.403 = 1.403; Thanh lý 14 = 14; Tồn kho tiêu hao 153 = 153 / 692; Danh mục vật tư 692; Nhân viên 1.810; Công ty 2; Giao nhận / Báo hỏng 0 = 0 — khớp hết.
Bấm bộ phận "CTV Telesale" → menu "Theo nhân viên", chip "Bộ phận: CTV Telesale", 28 / 110 dòng. 0 lỗi JS.

## 11/12/2026 — v1.013 (tiếp): Giao diện Apple — GĐ5 (so ảnh với demo, sửa 4 chỗ lệch, ảnh hướng dẫn mới)

**Đã lên bản thật 11:03 11/12/2026 (giờ VN)** · v1.013 · commit 671d3a6 · Worker version c6e2f36d (gồm cả đợt "sửa giao diện 2" 175c391) · không có migration · kèm 4 PDF hướng dẫn (chỉ tải khi đã đăng nhập).

**Kiểm bản thật:** trang chủ 200, `/api/health` 200, bundle mới `index-B4YwmiUr.js`, `/huong-dan/*.pdf` chưa đăng nhập → 401.

**Yêu cầu (nguyên văn):** "Chờ làm xong GĐ5" → (sau báo cáo so ảnh) "Sửa cả 4 chỗ".

**Đã làm:**
- So ảnh 24 màn với demo ở 1440 / 390 (`scripts/so_anh_demo.py`): thanh trên 1 dòng 68px, không màn nào tràn ngang; tìm ra 4 chỗ lệch và đã sửa:
  1. **Menu phụ**: nhóm **Cần xử lý** đứng đầu nhóm Tài sản (Chờ tôi nhận · Chờ KT duyệt · Báo hỏng chờ duyệt), số luôn hiện, đỏ = việc của mình, cam = chờ người khác;
     các mục còn lại dưới tiêu đề "Tài sản cố định" / "Vật tư tiêu hao". Bấm mục = mở danh sách đã lọc sẵn.
  2. **Dải trạng thái bấm lọc**: Danh mục tài sản, Cấp phát & điều chuyển (thay 4 thẻ số), Tồn kho tiêu hao, Tổng quan.
  3. **Tổng quan** dựng lại theo demo: 4 thẻ việc của bạn · 4 số chính · tài sản theo trạng thái · biểu đồ giá trị theo tháng + cảnh báo theo loại · bảng việc đang mở · thanh việc "Hôm nay".
  4. **Cột icon**: thêm Thông báo (tấm việc mới) và Hướng dẫn (PDF theo vai trò, chỉ tải được khi đã đăng nhập); bỏ chuông trùng trên thanh trên máy tính.
  Kèm: màn Kiểm kê mở thẳng đợt đang thực hiện.
- Khung lệch so với demo giảm ~1 điểm % mọi màn; phần còn lại là dữ liệu thật khác, tên người dùng, và số tổng xám cạnh từng mục menu (chưa làm).
- Chụp lại toàn bộ ảnh 4 bộ hướng dẫn (HCNS, Kế toán, Quản lý, Nhân viên) theo giao diện mới; sửa lời văn chỉ vị trí (2 cột menu, thanh trên, thanh việc dưới cùng,
  lọc trên tiêu đề cột, Thông báo, mã tài sản tự sinh, trên điện thoại); xuất lại Word + PDF (54 / 29 / 21 / 16 trang). File Word / PDF không nằm trong repo.

**Kiểm thử:** typecheck FE + BE, build xanh; bản dịch EN / ID thiếu 0. Local: menu "Chờ tôi nhận" tô đúng mục + lọc đúng (0/2 khớp số 0); bấm mốc "Trong kho"
→ 1123/1403 dòng; Tổng quan + điện thoại 390px khớp bố cục demo; `/huong-dan/*.pdf` chưa đăng nhập → 401, đã đăng nhập → 200 PDF, thiếu file → 404.
Kịch bản chụp chạy trên bản sao local `state_hd` (có ghi dữ liệu đào tạo — không đụng D1 thật).

**Còn lại:** số tổng xám cạnh mục menu như demo (cần API đếm theo đúng phạm vi); deploy v1.013 khi được duyệt (nhớ chép PDF vào `frontend/public/huong-dan/` trước khi build).

## 11/12/2026 — v1.013: Giao diện Apple — giai đoạn sửa giao diện 2 (bảng con trong popup, ma trận tồn, báo cáo tiêu hao NV)

**Đã lên bản thật 11:03 11/12/2026** cùng đợt GĐ5 (xem mục trên) · v1.013 · không có migration.

**Yêu cầu (nguyên văn):** "tiếp tục giai đoạn sửa giao diện 2" (phần còn lại sau v1.012: bảng con trong popup / modal, ma trận tồn theo kho, báo cáo tiêu hao cấp NV).

**Đã làm:**
- Bảng phụ `BangLoc` (popup phiếu, hồ sơ tài sản, hồ sơ nhân viên) chạy bằng bảng dùng chung kiểu Apple: lọc + sắp xếp trên tiêu đề, chip đang lọc, Cột ▾,
  ☆ Bộ lọc, ↓ Excel đủ cột, phân trang, thẻ trên điện thoại. Ô lọc / tấm chọn cột nổi trên popup; Esc chỉ đóng ô lọc, không đóng popup.
- Chuyển sang bảng dùng chung: Thẻ kho; Nhập xuất tồn 1 kho (ô tìm + "chỉ mặt hàng có phát sinh" thành cột lọc, dòng tổng giá trị theo các dòng đang lọc);
  Hồ sơ vật tư (Tồn theo kho · Lịch sử phiếu · Người nhận — bấm kho / người nhận vẫn tự lọc lịch sử); Tồn tối thiểu TSCĐ; Tồn 1 vật tư ở từng kho.
- Ma trận **Tồn theo từng kho**: bảng dùng chung (lọc / sắp xếp mọi cột kho, Excel), nút "Kho hiển thị (n) ▾" lên thanh trên, mở tấm trượt chọn kho
  kèm "Chỉ kho có hàng" và "Gồm tồn ≤ 0".
- Báo cáo **Tiêu hao cấp cho NV**: 3 chế độ thành tab thanh trên (Phòng ban / Nhân viên / Vật tư), bỏ ô tìm riêng (lọc trên tiêu đề cột), dòng tổng theo
  các dòng đang lọc, bấm phòng ban → bảng nhân viên lọc sẵn phòng ban; cột phụ (mã NV, chức vụ, kho xuất, mức nhận…) ẩn sẵn nhưng có trong Excel.
- Giữ bảng cũ có chủ đích: bảng nhập liệu trong form (sửa phiếu, nhập Excel, đổi mã NV, điều chỉnh tồn, quản lý nhóm) và bảng tóm tắt 2–3 dòng theo công ty.

**Kiểm thử (local, bản sao dữ liệu):** typecheck + build xanh; bản dịch EN / ID thiếu 0. Bấm thử ở 1440px: popup phiếu (ô lọc nổi trên popup, Esc chỉ đóng
ô lọc), Kho & tồn → Nhập xuất tồn (dòng tổng) → Thẻ kho (popup chồng), hồ sơ vật tư (bấm người nhận → lịch sử lọc "Cấp phát NV" + tên, 1/19 dòng),
Tồn tối thiểu TSCĐ, ma trận Tồn theo từng kho (thanh trên 1 dòng không tràn, tấm chọn kho), báo cáo Tiêu hao cấp NV (bấm phòng ban → 85/216 NV).
390px: popup hồ sơ vật tư thành thẻ, không tràn ngang, ô lọc thành tấm đáy nổi trên popup. 0 lỗi JS mới. Không bấm nút ghi dữ liệu.

**Còn lại:** so ảnh với demo + ảnh hướng dẫn sử dụng theo giao diện mới (GĐ5); deploy khi được duyệt.

## 11/12/2026 — v1.012: Giao diện Apple — giai đoạn 3–4 (bảng dùng chung + thanh việc đáy)

**Đã lên bản thật 02:18 11/12/2026 (giờ VN)** · v1.012 · commit 905aeed · Worker version e6059e64 (gồm cả v1.011 khung 3 cột — chưa deploy riêng). Không có migration.

**Yêu cầu:** "Chờ xong GĐ 3–4" (deploy một lần sau khi xong giai đoạn 3–4).

**Đã làm (cập nhật dần):**
- Bảng dùng chung `gd/Bang.tsx` (`BangDemo`): bọc `t()` + bản dịch EN / ID; thêm chế độ lọc PHÍA SERVER (`ngoai`: báo bộ lọc + sắp xếp lên màn, phân trang server, Excel lấy toàn bộ dòng khớp lọc) và `locBanDau` (bấm KPI / link đặt bộ lọc).
- `components/MaCopy.tsx`: mã / ID có nút sao chép ⧉.
- API `GET /phieu-chuyen-kho`: lọc nhiều giá trị nối "|" (loại, trạng thái, kho, kho nguồn theo tên, người lập), ô tìm chữ (mã, ghi chú, kho, người nhận, tên vật tư), khoảng ngày, sắp xếp theo cột (danh sách cột cho phép); link 1 giá trị cũ vẫn chạy.
- Màn **Phiếu cấp phát & chuyển kho**: bảng kiểu Excel lọc phía server (13.567 phiếu), mặc định tháng này, bấm KPI = đặt lọc; nút lập phiếu chuyển xuống thanh việc đáy; bảng "Hàng đang chuyển tới kho của tôi" dùng bảng dùng chung.
- Màn **Danh mục tài sản**: tải cả danh sách (~1,4 nghìn TS) và lọc / sắp xếp trên tiêu đề cột (nhóm, kho, người giữ, trạng thái chọn nhiều; ngày, nguyên giá theo khoảng), phân trang trên trình duyệt, cột phụ ẩn sẵn nhưng có trong Excel; bấm KPI = đặt lọc trạng thái; tick dòng → thanh đáy "In tem QR (n)"; Nhập tài sản / Tồn tối thiểu / Quản lý nhóm ở thanh đáy.
- Màn **Cấp phát & điều chuyển TSCĐ**, **Báo hỏng**, **Thanh lý & tiêu hủy**, **Kiểm kê** (danh sách đợt + chi tiết đợt): bảng dùng chung (mặc định lọc tháng / năm này, bấm KPI = đặt lọc), nút lập phiếu / báo hỏng / đề xuất / quét QR / ghi nhận / hoàn tất đợt xuống thanh đáy; chi tiết đợt kiểm kê đưa 3 tab (Đã kiểm · Chênh lệch · Chưa kiểm) lên thanh trên.
- Màn **Tồn kho tiêu hao** (2 chế độ xem thành tab trên thanh trên, ô chọn kho cạnh tab; "Ẩn tồn 0" / "Chỉ tồn âm" thành cột lọc "Tình trạng tồn") và **Danh mục vật tư** (nhóm / có giá / đánh giá tồn tối thiểu lọc trên tiêu đề cột): bảng dùng chung + thanh đáy (Điều chỉnh tồn, Thêm vật tư, Nhập tồn tối thiểu, Quản lý nhóm).
- Màn **Tài sản của tôi** (3 tab lên thanh trên; bảng "Cần xác nhận đã nhận" giữ nút Đã nhận từng dòng; thanh đáy mở phiếu chờ nhận / Quét QR — không làm nút "xác nhận tất cả" để tránh nhận khi chưa kiểm) và **Nhóm của tôi** (2 bảng cạnh nhau: thành viên → tài sản đang giữ; Cấp phát tiêu hao / Tồn kho nhóm ở thanh đáy).
- Màn **Kho & tồn** (chọn kỳ đưa lên thanh trên; loại kho / số liệu lọc trên tiêu đề cột, mặc định ẩn kho quản lý chưa có hàng; dòng tổng giá trị theo các kho đang lọc) và **Kho & thủ kho** (gán thủ kho ngay trong ô bảng; Thêm kho mới ở thanh đáy; kho quản lý ẩn mặc định qua lọc cột Loại kho).
- `ViecTable` (Tổng quan + Việc cần làm) dùng bảng dùng chung; màn **Việc cần làm**: 5 tab lên thanh trên, tick nhiều dòng → thanh đáy "Làm nhanh n việc" (chỉ việc 1 chạm: duyệt / nhận / xác nhận, dừng ở phiếu lỗi đầu tiên; từ chối vẫn nhập lý do từng phiếu). Màn **Cảnh báo**: bảng chi tiết dùng bảng dùng chung, tick → "Bỏ qua n mục" (loại theo dõi, có hoàn tác), "Áp dụng đề xuất sửa giá" ở thanh đáy, lọc kho lên thanh trên.
- Màn **Nhân viên & sơ đồ quản lý**: bảng lọc phía server (cột chữ → tìm, bộ phận / chức vụ chọn nhiều, sắp xếp theo cột); API `GET /nhan-vien` nhận `bo_phan` / `chuc_vu` nhiều giá trị nối "|" + `sap/chieu` (danh sách cột cho phép), `/nhan-vien/thong-ke` trả thêm danh sách chức vụ; 4 nhóm (Tất cả / Quản lý / Chưa có QL / Giữ TS) thành tab thanh trên; Thêm nhân viên / Đồng bộ ETX ở thanh đáy.
- Màn **Tài khoản & phân quyền** (5 nhóm trạng thái thành tab; vai trò / công ty / trạng thái lọc chọn nhiều; đổi vai trò / khoá / duyệt vẫn trong bảng, qua hộp xác nhận), **Công ty**, **Báo cáo email định kỳ** (nhật ký gửi dùng bảng dùng chung; Gửi ngay / Gửi thử / Tải Excel ở thanh đáy).
- Màn **Báo cáo** (9 báo cáo): bảng dùng chung cho mọi bảng (bỏ ô tìm riêng — lọc trên tiêu đề cột), bộ lọc riêng từng báo cáo (kho, số ngày, năm, kỳ, tháng, đợt) lên thanh trên; bấm bộ phận → báo cáo Theo nhân viên lọc sẵn bộ phận; "NV đã nghỉ còn giữ TS" → lọc Tình trạng = Đã nghỉ; dòng tổng theo các dòng đang lọc; "Xuất Excel báo cáo" (toàn bộ) ở thanh đáy.
- Trùng tên class cũ `.tabs` (flex-wrap) làm tab thanh trên rớt dòng → chặn trong `gd/apple-cu.css`; màn có tab và < 1700px ẩn ô chọn công ty khỏi thanh trên (vẫn trong tấm Tài khoản) để giữ 1 dòng.

- Luồng mốc ngang trong popup chi tiết (`LuongNgang`) đổi sang mốc kiểu Apple (đã qua ✓ xanh lá, đang xử lý cam nhấp nháy, bỏ qua nét đứt).

**Kiểm thử tổng (local, bản sao dữ liệu production):** build + typecheck xanh, bản dịch EN / ID thiếu 0; script bấm lần lượt 27 mục menu ở 1440px:
thanh trên cao 68px ở mọi màn (1 dòng), không tràn ngang, 0 lỗi JS; ở 390px: không màn nào tràn ngang, bảng thành thẻ, thanh đáy luôn sát đáy (đo = chiều cao màn), 0 lỗi JS.
Không bấm thử các nút ghi dữ liệu thật (duyệt / nhận / làm nhanh hàng loạt / bỏ qua cảnh báo) — chỉ kiểm hiển thị và tham số gửi server.

**Còn lại (làm tiếp sau khi deploy):** bảng con trong popup / modal và ma trận tồn theo kho, báo cáo tiêu hao cấp NV vẫn là bảng cũ (đã kiểu Apple, chưa lọc trên tiêu đề cột);
so ảnh với demo; ảnh hướng dẫn sử dụng theo giao diện mới.

**Kiểm thử từng bước:** typecheck xanh; local bản sao dữ liệu: mở từ menu có số đỏ → tự lọc "Chờ KT duyệt" (3 phiếu); bỏ lọc → 13.567 phiếu phân trang; sắp xếp Giá trị giảm gửi `sap=tong_tien&chieu=desc`; lọc 2 loại gửi `loai=Chuyen kho|Nhap mua` → 3.298 phiếu.

## 11/12/2026 — v1.011: Giao diện Apple — giai đoạn 0–2 (demo, CSS, khung 3 cột)

**Yêu cầu (nguyên văn):** "phân tích skill giao diện apple áp dụng vào app này có vấn đề gì không? dự kiến mất bao lâu" → "Làm trọn bộ 3 cột" → "Sếp duyệt, làm tiếp".

**Đã làm:**
- Giai đoạn 0: demo HTML `docs/demo-apple/demo-ccdc-apple.html` (30 màn theo menu thật, dữ liệu giả, màu teal CCDC) — sếp đã duyệt.
- Giai đoạn 1: `gd/demo.css` tự sinh từ demo; lớp phủ `gd/apple-cu.css` đổi thẻ, nút, ô nhập, bảng, huy hiệu, popup của các màn cũ sang kiểu Apple.
- Giai đoạn 2: khung 3 cột `layout/AppShell.tsx` thay sidebar cũ + thanh điều hướng đáy điện thoại; tiêu đề màn lên thanh trên; tài khoản / công ty / ngôn ngữ trong tấm trượt avatar.
- Sửa luật `CLAUDE.md`, `DESIGN_SYSTEM.md` (ghi rõ đã thay), thêm mục chi tiết `CLAUDE-full.md`, `SRS_tong_hop.md`. Nghiệp vụ / quyền / dữ liệu không đổi → `TONG_HOP_LOGIC.md` giữ nguyên.

**Kiểm thử:** typecheck + build xanh; chạy local trên bản sao dữ liệu: Tổng quan, Danh mục tài sản, popup Nhập tài sản đúng kiểu, không lỗi console;
điện thoại 390px không tràn ngang. Demo: 30 màn không tràn ngang ở 390px, thanh đáy luôn sát đáy.

**Còn dở (giai đoạn 3–5):** ~50 bảng cũ chưa chuyển sang bảng dùng chung; nút tác vụ còn nằm trong trang (chưa xuống thanh đáy); thẻ điện thoại cho bảng; EN / ID cho chữ mới của khung; so ảnh với demo.

## 01/12/2026 — v1.010: File Excel tải từ chi tiết phiếu có Ghi chú

**Yêu cầu:** "tab có hiện ghi chú, nhưng tải về thì lại không hiện" (ảnh: bảng phiếu cấp phát có cột ghi chú; file tải từ popup phiếu chỉ có Mã, Tên vật tư, SL, Đơn giá, Thành tiền).

**Đã làm:** nút "Xuất Excel" trong popup chi tiết phiếu (tiêu hao / giao nhận TSCĐ / xử lý TS) giờ thêm vào MỖI dòng thông tin chung của phiếu: Mã phiếu, Loại phiếu, Ngày lập, Từ, Đến, Trạng thái, Người lập, **Ghi chú phiếu** (phiếu xử lý: lý do + ghi chú); giao nhận TSCĐ thêm Ghi chú dòng. Các cột này chỉ có trong file, bảng trên màn hình không đổi (`BangLoc` thêm thuộc tính cột `chiXuat`).

**Kiểm thử:** typecheck + build xanh, kiểm i18n không thiếu bản dịch mới.

## 25/11/2026 — v1.009: Nút Xuất Excel ở Cấp phát & điều chuyển TSCĐ

**Yêu cầu:** "Thêm nút Xuất" (tiếp theo v1.008 — màn giao nhận TSCĐ chưa có nút tải danh sách).

**Đã làm:** nút "Xuất Excel" cạnh "Lập phiếu giao nhận": xuất đúng các phiếu đang hiện theo bộ lọc tháng / loại phiếu / tab xác nhận, cột Mã phiếu, Loại, Từ, Đến, Số TS, Tài sản, Người lập, Ngày lập, Xác nhận, Ghi chú. Không có phiếu → nút mờ.

**Kiểm thử:** typecheck + kiểm i18n 0 lỗi mới; local tháng 10/2026: file `Giao_nhan_TSCD_2026-10.xlsx` 2 phiếu, đủ 10 cột, ghi chú đúng.

## 25/11/2026 — v1.008: Cột Ghi chú trong các bảng phiếu / tài sản

**Yêu cầu (nguyên văn):** "trong danh sách import tiêu hao hoặc tài sản đều có ghi chú => bổ sung các cột ghi chú này trong các table liên qua, tương tự khi tải file danh sách về cũng phải có cột ghi chú".

**Đã làm:** thêm cột "Ghi chú" (cắt 2 dòng, rê chuột xem đủ — component `GhiChuO`) vào bảng: Phiếu cấp phát & chuyển kho (tiêu hao), Danh mục tài sản, Cấp phát & điều chuyển TSCĐ, Lịch sử trong hồ sơ vật tư. File Excel lịch sử vật tư thêm cột Ghi chú (Excel phiếu tiêu hao và danh mục tài sản đã có sẵn). Backend không đổi (các API đã trả `ghi_chu`).

**Kiểm thử:** typecheck 0 lỗi; chạy local trên bản sao dữ liệu: 4 bảng hiện cột Ghi chú, phiếu tiêu hao / tài sản hiện đúng nội dung ghi chú cũ, không lỗi console.

**Còn dở:** màn Cấp phát & điều chuyển TSCĐ chưa có nút Xuất Excel (không thuộc yêu cầu lần này).

## 24/11/2026 — Tách CLAUDE.md thành bản rút gọn + CLAUDE-full.md (không đổi code)

- Yêu cầu (Trợ lý Mây theo lời Giám đốc): CLAUDE.md ~47 KB làm phiên Claude đám mây nặng bộ nhớ → rút dưới ~10 KB, chi tiết sang tệp riêng.
  Anh Thái: *"tạo riêng 1 file claude.md rút gọn cho đối tác, 1 file claude-full.md để dành cho việc lưu chi tiết các công việc sau này"*.
- Đã làm: `git mv CLAUDE.md CLAUDE-full.md` (giữ nguyên nội dung, thêm đầu đề); `CLAUDE.md` mới ~8,4 KB: hệ thống + vai trò, lệnh, gotcha wrangler,
  10 luật, giao diện, tài liệu, mục Trợ lý Mây. Từ nay chi tiết ghi vào `CLAUDE-full.md`.
- Kiểm thử: `wc -c CLAUDE.md` = 8.417 byte. Không đổi mã nguồn, không deploy.

## 24/11/2026 — v1.007: Cửa sổ thông tin eOffice (popup Giám đốc)

**Yêu cầu (nguyên văn):** "làm luôn cho toàn bộ hệ thống app dvbh: đặt lk, đổi trả, ông thợ, vi phạm, tiếp nhận..." (+ "thêm cả muahang", "cả ccdc") — tài liệu "API Cửa sổ thông tin — dành cho app ngoài (ETX87)".

**Đã làm:** chép nguyên bộ mã mẫu từ linh-kien-app v1.556: `backend/src/lib/cuaSoThongTin.ts` + `GET /api/cua-so` (không cần đăng nhập; Worker gọi `csApi` eOffice bằng secret `CUA_SO_KHOA`, đệm 60 giây, kèm tranh SVG) và `frontend/src/components/CuaSoThongTin.tsx` (gắn ở điểm render gốc, ngoài App → hiện cả màn đăng nhập, phủ trên mọi popup). Hiện mỗi lần mở app + khi quay lại sau ≥ 10 phút ẩn; nút "Vào app" khoá `khoaNutGiay` giây; Esc / Back chỉ đóng sau khi hết khoá. API lỗi / chậm / chưa đặt khoá → không hiện, vào app bình thường.

**Kiểm thử:** build 0 lỗi; sau deploy gọi `/api/cua-so` trên production trả đúng cửa sổ đang bật. Giao diện đã xem trên linh-kien-app (cùng 1 component).

**Còn dở:** đang dùng chung mã khoá với các app khác — nên xin mã riêng cho app này ở eOffice › Quản trị › Cửa sổ thông tin › Kết nối app ngoài rồi đặt lại secret `CUA_SO_KHOA`.

## 17/11/2026 — Tạo bộ tài liệu tổng hợp

- Yêu cầu: "dựa theo nguyên tắc tạo 3 file bắt buộc, rà soát toàn bộ các repo và tạo 3 file rồi đẩy lên repo etx87".
- Tạo `nhat_ky_lam_viec.md` (file này), `TONG_HOP_LOGIC.md`, `SRS_tong_hop.md`.
- Phần "Lịch sử dựng lại từ Git" bên dưới sinh tự động từ commit (bỏ commit gộp nhánh + commit tự động Workflow Mây). Từ nay ghi tay mục mới ở trên.

## Lịch sử dựng lại từ Git (62 commit, 2026-09-30 → 2026-11-17)

### 2026-11-12
- Bo dai tab trung voi menu con o Bao cao / Kho / Vat tu tieu hao (tieu de trang = muc dang xem) - v1.006 (`0453a95`)
- Ho so nhan vien: tab 'Danh sach nhan su' dang quan ly (truc tiep + gian tiep, TS dang giu, phieu tieu hao) - v1.005 (`14bab28`)
- UI chi tiet thong nhat 95%: phieu (luong quy trinh ngang + xem chi tiet), tai san (vong doi + lich su gop giao nhan/xu ly/kiem ke), vat tu, nhan vien; ma phieu / tai san / vat tu / ten nhan vien bam mo chi tiet lien quan - v1.004 (`bd3f9e0`)
- Menu 2 lop (menu me xo menu con); ho so nhan vien popup 95% tu tim kiem (tai san, tieu hao, lich su, loc/sap xep cot kieu Excel, xuat Excel) - v1.003 (`e9d5350`)
- Nhan cong ty truoc ten kho / nhan vien + cot Ghi chu khi xuat Excel phieu tieu hao, v1.002 (`876ad07`)

### 2026-11-07
- Giao dien mobile + so phien ban v1.001 (`d19d431`)

### 2026-11-06
- perf: Viec can lam chi tu tai lai khi tab dang hien + cache so canh bao badge 2 phut trong isolate (~230M rows read/ngay) (`dc56e46`)

### 2026-11-03
- Sua nhanh ton toi thieu vat tu (Admin/HCNS, tu danh muc + ho so vat tu); import phieu tieu hao them cot Don gia / Thanh tien, bo trong lay gia danh muc (`297e2e0`)

### 2026-10-30
- Bao cao email dinh ky + ket noi Gmail: cho HCNS thao tac (chi cong ty tai khoan duoc gan); Drive van chi Admin (`1c3fecc`)
- Ho so vat tu tieu hao: popup 1 click (ton tung kho ca kho da het, gia tri, lich su moi phieu, nguoi nhan cap phat) tu tim kiem / danh muc / ton kho / canh bao; popup chong; tim vat tu uu tien mat hang phat sinh gan nhat (`25349a7`)
- Ton kho toi thieu (vat tu + TSCD theo dong hang, nhap tu Excel, canh bao) + bao cao email dinh ky qua Gmail (toi thu 5 20h, gui tay, dinh kem Excel) - migration 0021 (`1c5e690`)

### 2026-10-28
- Import Excel phieu tieu hao: ma NV cong ty khac -> tu them kiem nhiem cong ty kho xuat (cung batch, ghi nguoi them; xem truoc bao truoc) (`54a42f7`)
- Danh muc vat tu tieu hao: nut 'Quan ly nhom' (them / doi ten / tat nhom - dung chung popup voi TSCD) (`620ace2`)
- Chuyen giao tai san: Admin/HCNS/thu kho kho HCNS-Mien-Trung chuyen-QL chon duoc NV cong ty khac (popup xac nhan -> tu them kiem nhiem cong ty kho, ghi nguoi them - migration 0020) (`3e0ece0`)
- Tim nhan vien khong thay: goi y ho so o cong ty khac + them kiem nhiem nhanh; o chon NV loc theo ca cong ty kiem nhiem, tim khong dau (`fdaa0c3`)

### 2026-10-19
- Tao tai san co dinh: tu sinh ma TS<cong ty>-<dong hang>-<chiec> (trung ten -> chiec tiep theo cung dong hang) (`1f68f41`)
- Phieu dieu chinh ton: cot 'Den' ghi 'Tai chinh kho nay (khong chuyen di)' thay vi '-' (`cadc987`)
- Danh muc vat tu tieu hao: tu sinh ma vat tu (TS<ma cong ty>-000001...) khi them moi (`e875bbd`)
- Ton theo tung kho: o tich 'Gom ca ton <= 0' de tim ca vat tu het hang (`72c22b2`)

### 2026-10-18
- Sua: trung khoa CONG_TY_NOT_FOUND trong nhan.ts (loi build) (`eee3bc1`)
- Nhan vien kiem nhiem nhieu cong ty (migration 0019): kho QL rieng tung cong ty, cap phat cheo cong ty, gop ho so khac cong ty, bao cao 'Kho tong tat ca cong ty' (`8f2f6f0`)

### 2026-10-16
- Import Excel phieu tieu hao (chuyen kho / cap phat NV / xuat tieu dung VP) tu kho HCNS, Mien, Trung chuyen, QL (`35bcd36`)

### 2026-10-15
- Ghi chu import du lieu NSKX (`94eb704`)
- Script import du lieu cu cong ty NSKX (nhan su, TSCD, tieu hao) tu Google Sheet (`f145c99`)

### 2026-10-14
- Kho & ton: nhap - xuat - ton tieu hao theo ky (ngay/thang/nam) tung kho + popup tung mat hang; phieu tieu hao them cot SL (`5c87791`)
- Ton tieu hao: xem ton tung kho cua 1 vat tu (popup), ma tran them cot 'Kho khac' + nut 'Chi kho co hang', vat tu ton o kho an van hien (`3d02cf0`)

### 2026-10-13
- Tieu huy tai san bat buoc nhap ma EO (migration 0018) (`d0649a6`)
- Quyen them 'Xem ton kho toan cong ty' (users.xem_ton, chi doc, theo cong ty duoc phep) (`c09d023`)
- Sua: Viec can lam / phieu xu ly loc theo cong ty dang xem (phieu bi tu choi, viec ca nhan khong con lan cong ty khac) (`0ccdb5c`)
- Sidebar chia nhom: Tai san co dinh / Vat tu tieu hao / Kho / Bao cao (TSCD, tieu hao) / Cau hinh (`19af362`)
- Bao cao Tieu hao cap cho nhan vien: theo phong ban / nhan vien / vat tu, tan suat, trung binh, khoang cach giua 2 lan nhan (`59b72bd`)
- UI: lam noi bat du lieu bang - chip loai phieu, icon kho, tuoi cho (vang >24h, do >48h), ton am, vien do dong can xu ly (`1aaf6b6`)
- UI: so lieu bam duoc co dau hieu link (so-link, mui ten KPI, > cuoi dong); o chon > 5 lua chon co tim nhanh (ChonLoc thay moi select) (`5ba024a`)
- Kho trung chuyen (= kho mien khac ten), doi loai qua lai Mien <-> Trung chuyen <-> QL (`d7bb841`)

### 2026-10-12
- Chan vuot quyen xac nhan nhan hang + tu duyet phieu (`099b6d9`)

### 2026-10-09
- Kho tieu hao van phong, sua/huy/gui lai phieu, dieu chinh ton, ton theo kho + the kho, nut Back (`ae3362b`)

### 2026-10-07
- Da phap nhan: cong ty rieng (3T, NSKX), quyen xem theo cong ty, chuyen kho lien cong ty can KT duyet (`d48c91c`)
- Đổi loại kho quản lý <-> kho miền (`463a5d2`)
- Đa ngôn ngữ VI / EN / ID cho toàn bộ giao diện (`cbedea5`)
- Cap phat tieu hao: dua bang phieu chinh len tren, 'Hang dang chuyen toi kho cua toi' xuong duoi (`9a1a6d6`)

### 2026-10-06
- Sidebar: so do hien o dung menu con (Cap phat -> Phieu cap phat & chuyen kho), bam vao loc san phieu cho KT duyet (`9676717`)
- dong_bo_tieu_hao_cu: phan loai theo cot 'Phan loai' he cu, nhan dien kho 'Ten - ptdv', cap nhat trang thai theo production (`dfb8bbc`)

### 2026-10-03
- Tai lieu huong dan Quan ly + Nhan vien; sua giao dien phat hien khi chup (`1128850`)

### 2026-10-02
- Dinh kem hoa don, chung tu, anh bang chung luu Google Drive (migration 0013) (`9979f53`)
- Tai lieu huong dan vai tro Ke toan; canh bao don gia: bo phieu da tu choi, bang khong tran ngang, dau cham hang nghin (`ce228c4`)

### 2026-10-01
- Tai lieu huong dan su dung vai tro HCNS (chup man hinh that + DOCX); sua o so dien thoai thieu kieu (`fc4cca1`)
- Sua chup so lieu hang ngay vo tu 2026-09-29: danh sach pham vi truyen 1 tham so json_each (D1 gioi han 100 tham so) (`00126f4`)
- Luu moi thoi gian theo gio VN (UTC+7): INSERT ghi nowVN(), migration 0012 doi du lieu cu +7h (`a2fb92e`)
- Dong bo giao dich tieu hao moi tu he thong cu (AppSheet) - chi phan chenh lech (`55a8e60`)
- Docs: doi ma / gop ho so nhan vien + trien khai ghep dot 2 (51b1c9f6) (`bc2fa82`)
- Ghep nhan su dot 2: sinh SQL bang chinh lib/gopNhanVien.ts (chay thu tren ban sao production) (`6edb9d6`)
- Doi ma / gop ho so / gan ma ETX chuan cho nhan vien - khong anh huong ton kho (`c9380a9`)
- Tai san cua toi: rut gon danh sach kho phu trach + Admin/HCNS tu lien ket ho so nhan vien (`6ddbc5c`)
- DEPLOY: ghi nhan trien khai 2026-10-01 (ghep nhan su ETX, migrate 0009+0010, deploy 8b4667cf) (`bffc123`)
- Ghep nhan su ETX: chuan hoa vi tri dau thanh (Thuý == Thúy) khi so ten (`6e431e2`)

### 2026-09-30
- Canh bao: bo qua / hoan tac + de xuat va tu sua don gia tham khao (`c1e43f3`)
- Phan trang moi bang (50 dong/trang), phan trang server cho bang lon (`0893c7c`)
- Logo nen trong suot + icon tab/app + cai dat PWA toan man hinh (`ae2328f`)
- CCDC 3T: ma nguon hien tai + ghep nhan su ETX (buoc 2) + sua giao dien "Tai san cua toi" (`3dc90eb`)
