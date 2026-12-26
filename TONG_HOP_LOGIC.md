# Tổng hợp logic — App CCDC 3T (quản lý công cụ, dụng cụ)

> Mô tả logic **đang chạy thật** (theo code + `CLAUDE.md` tới 17/11/2026). `CLAUDE.md` giữ chi tiết kỹ thuật (tên hàm, bảng,
> lý do từng quyết định); file này là bản tóm tắt nghiệp vụ. Logic đổi thì sửa đè đúng mục; lịch sử ở `nhat_ky_lam_viec.md`.
> Không ghi tài khoản, mật khẩu, khoá.

## 1. Hệ thống là gì

- Quản lý **tài sản cố định (TSCĐ, theo từng chiếc)** và **vật tư tiêu hao (theo số lượng tồn)** của công ty 3T và các pháp nhân
  khác (NSKX…). Worker `ccdc` (Hono) + D1 `ccdc-db` + giao diện React; Google OAuth dùng chung với các app QLBH khác.
- Chứng từ đính kèm (hoá đơn, ảnh bằng chứng) lưu Google Drive; báo cáo email gửi qua Gmail API.

## 2. Đa pháp nhân (công ty)

- Bảng `cong_ty` (3T mặc định, NSKX…). Kho, danh mục vật tư, nhóm TS, tài sản, nhân viên, đợt kiểm kê đều RIÊNG từng công ty.
- Người dùng xem công ty: Admin = mọi công ty; còn lại = công ty được gán ∪ công ty hồ sơ NV ∪ công ty kho mình làm thủ kho.
  Đang xem công ty nào thì **mọi dữ liệu (cả việc cần làm) theo công ty đó** (chọn ở thanh trên).
- Nhân viên có 1 công ty chính + công ty **kiêm nhiệm**. Chuyển giao cho NV công ty khác: người có quyền ở công ty nhận
  (HCNS/Admin hoặc thủ kho / phụ trách kho của công ty đó) thêm kiêm nhiệm ngay trong form.
- Chuyển hàng / TS giữa 2 công ty phải qua **Kế toán công ty nguồn duyệt** trước khi trừ tồn / chuyển TS; vật tư được ghép
  theo tên + ĐVT trong danh mục công ty nhận (thiếu thì tạo mới).
- Tên kho / NV hiển thị kèm nhãn công ty: "[3T] Kho …", "[3T·NSKX] Tên".

## 3. Vai trò & quyền

| Vai trò | Quyền chính |
|---|---|
| Admin | Toàn quyền mọi công ty |
| Kế toán | Duyệt nhập mua, báo hỏng, thanh lý, tiêu huỷ, điều chỉnh tồn, chuyển giữa công ty |
| HCNS | Danh mục, kho, lập nhập mua, đề xuất xử lý TS, quản lý nhân viên, báo cáo email |
| Quản lý | Kho QL của mình (tự là thủ kho), cấp cho nhóm cấp dưới |
| Nhân viên | Tài sản / vật tư của chính mình, xác nhận nhận hàng |
| Thủ kho | Gán theo kho (`kho_thu_kho`), độc lập vai trò |
| Quyền thêm "Xem tồn toàn công ty" | Chỉ ĐỌC tồn mọi kho của công ty được xem |

- **Xuất ≠ nhận**: kho được lập phiếu xuất (`khoPhuTrach`) khác kho được xác nhận / từ chối nhận (`khoNhanHang`).
- **Không tự duyệt**: người lập / đề xuất không được Kế toán-duyệt phiếu của chính mình (kể cả Admin).
- Mọi kiểm quyền theo kho / nhóm làm ở server, không tin `kho_id` client gửi.

## 4. Mô hình kho

`Mua hang` (nguồn ảo, không tính tồn) → `HCNS` (kho tổng) → `Mien` / `Trung chuyen` (văn phòng nhận rồi phát) → `Quan ly`
(1 kho / QL / công ty) → Nhân viên. Loại `Tieu hao` = điểm tiêu dùng văn phòng (VPP, vệ sinh…), không tính tồn.
Đổi loại kho QL ↔ Miền ↔ Trung chuyển giữ nguyên id, tồn, lịch sử. Tồn vật tư tính động qua view `v_ton_kho`.

## 5. Chứng từ & luồng

| Phiếu (mã) | Luồng |
|---|---|
| Nhập mua (NM) | HCNS lập → Kế toán duyệt → vào kho |
| Chuyển kho (CK) / Cấp phát NV (CP) | Kho nguồn lập → (khác công ty: KT công ty nguồn duyệt) → trừ tồn "Đang chuyển" → kho / NV nhận xác nhận hoặc từ chối |
| Xuất tiêu dùng VP | Vào kho Tiêu hao → giao + xác nhận ngay |
| Giao nhận TSCĐ (GN) | Cấp phát / điều chuyển / thu hồi tài sản → bên nhận xác nhận |
| Báo hỏng (BH), Thanh lý (TL), Tiêu huỷ (TH) | Đề xuất → Kế toán duyệt (tiêu huỷ có mã EO) |
| Điều chỉnh (DC) | Nhập tồn thực tế → server tính chênh lệch → Kế toán duyệt (cách chuẩn sửa tồn âm) |
| Kiểm kê (KK) | Đợt kiểm kê theo công ty, quét QR / nhập mã |

- Phiếu chờ KT: người lập / HCNS sửa hoặc huỷ; bị từ chối thì sửa xong tự gửi lại. Phiếu bị bên nhận từ chối: gửi lại hoặc đánh dấu đã xử lý.
- Chống xuất vượt tồn khi 2 phiếu cùng lúc (`batch_guard` ép rollback cả lô).
- Import Excel phiếu tiêu hao: kiểm quyền + tồn cộng dồn cả file; có lỗi thì không tạo phiếu nào.
- Ghi chú người lập (nhập tay / cột Ghi chú khi import) hiện ở cột Ghi chú của danh sách phiếu tiêu hao, phiếu giao nhận TSCĐ, danh mục TSCĐ, lịch sử hồ sơ vật tư và có trong file Excel xuất của các danh sách đó (màn Cấp phát & điều chuyển TSCĐ xuất đúng các dòng đang lọc).
- Mã tự sinh: vật tư `TS<công ty>-000123`; TSCĐ `TS<công ty>-<dòng hàng 6 số>-<chiếc 3 số>` (cùng tên = cùng dòng hàng).

## 6. Tồn tối thiểu, cảnh báo, việc cần làm

- Tồn tối thiểu so với **tổng tồn công ty** (vật tư theo mặt hàng, TSCĐ theo dòng hàng): hết / dưới / sắp chạm (≤ 120%) / đảm bảo.
- Cảnh báo: quá hạn 48 giờ (bàn giao / nhận / KT duyệt), tồn âm, đơn giá bất thường (so giá đa số các lần nhập), sắp hết bảo
  hành, dưới tồn tối thiểu. Loại "theo dõi" bỏ qua được (có hoàn tác); loại cần hành động thì không.
  Bỏ qua được nhiều mục một lần (tick trong bảng chi tiết) — mỗi mục vẫn ghi khoá bỏ qua riêng, hoàn tác được.
- Việc cần làm theo người: nhận hàng (theo kho được nhận), KT duyệt (bỏ phiếu chính mình lập), phiếu bị từ chối cần xử lý.
- Số trên menu (`menu_badges` của `GET /dashboard/viec-can-lam`, cùng nguồn với Việc cần làm): nhóm **Cần xử lý** — `gn-cho-toi` = phiếu giao nhận TS chờ chính mình
  xác nhận (danh sách: Cấp phát & điều chuyển lọc "Việc của tôi"; nhân viên không mở được màn giao nhận thì mở Tài sản của tôi), `gn-cho-kt` = giao nhận chờ KT duyệt,
  `bh-cho-duyet` = báo hỏng chờ KT duyệt (2 mục sau chỉ hiện cho Admin / Kế toán để số = đúng danh sách khi bấm). Số cột 1 không cộng lặp các mục "Cần xử lý".
- Tổng quan: `GET /dashboard/tong-quan` trả thêm `theo_trang_thai` (số TS theo trạng thái, cùng phạm vi tài sản của người xem) cho dải "Tài sản theo trạng thái".
- Tài liệu hướng dẫn `/huong-dan/*.pdf`: Worker chỉ trả cho người đã đăng nhập (ảnh chụp có dữ liệu thật); file không nằm trong repo.
- Làm nhanh hàng loạt (màn Việc cần làm, tick nhiều dòng): chỉ các việc 1 chạm (KT duyệt, nhận hàng, xác nhận cấp phát / giao nhận) — gọi đúng
  API từng phiếu như bấm tay, server kiểm quyền từng phiếu; dừng ở phiếu lỗi đầu tiên. Từ chối luôn nhập lý do từng phiếu; việc cần nhập
  thông tin (hoàn tất xử lý, xử lý hỏng, kiểm kê) phải mở phiếu.

## 7. Nhân sự từ ETX

Đồng bộ 1 chiều từ ETX hằng ngày (0h VN) + nút "Đồng bộ ETX": tự tạo / duyệt tài khoản Nhân viên cho hồ sơ đang làm có Gmail;
nghỉ việc → tự khoá. Nguyên tắc 1 nhân sự = 1 tài khoản; công cụ "Đổi mã / gộp hồ sơ" chuyển đủ mọi tham chiếu (xem trước rồi mới làm).
- Nhân viên đã nghỉ vẫn giữ trong danh sách chọn của phiếu giao nhận (cấp phát / thu hồi / điều chuyển), chuyển kho cấp NV, kiểm kê —
  để làm bàn giao / cân đối tài sản. Tên hiển thị có đuôi " · Đã nghỉ việc"; chọn người đã nghỉ thì hiện cảnh báo, KHÔNG chặn (cả server).
  Quản lý thu hồi được từ cấp dưới đã nghỉ; "Nhóm của tôi" gồm cấp dưới đã nghỉ còn giữ tài sản.

## 8. Báo cáo

Tồn theo kho (ma trận + thẻ kho), nhập – xuất – tồn theo kỳ, tiêu dùng văn phòng, theo công ty (gộp), hồ sơ vật tư / tài sản /
nhân viên, báo cáo email tuần (HTML + Excel) gửi 20h tối thứ 5.

## 9. Lịch chạy tự động

| Lịch (UTC) | Việc |
|---|---|
| `0 17 * * *` (0h VN) | Chụp số liệu ngày (`thong_ke_ngay`) + đồng bộ ETX |
| `0 13 * * 4` (20h VN thứ 5) | Gửi báo cáo email định kỳ (nếu bật) |

## 10. Tài liệu liên quan

`CLAUDE.md` (chi tiết kỹ thuật), `AGENT_INSTRUCTIONS.md`, `DESIGN_SYSTEM.md`, `DEPLOY.md`, `SRS_tong_hop.md`, `nhat_ky_lam_viec.md`.

## Đẩy "Việc cần làm" lên App Nhiệm vụ eOffice (3TNV-2601316, v1.017)

Gửi việc của từng người sang Cổng nhiệm vụ (mã app `ccdc`, secret `TASK_FEED_KEY`) khi Admin đã **bật** ở Cấu hình › App Nhiệm vụ (mặc định tắt).

- **Luật ai làm việc gì = màn Việc cần làm** (`layViecCanLam`), bản gom chung ở `lib/congNhiemVu.ts` `gomViec` — đổi một bên phải đổi bên kia, kiểm bằng `scripts/kiem_cong_nhiem_vu.py`. Khác có ý:
  gộp mọi công ty người đó có quyền (nhãn `[3T]` / `[NSKX]`…); **Admin không nhận việc theo vai** Kế toán / HCNS, chỉ việc cá nhân, thủ kho, phiếu mình lập; tài sản hỏng 1 dòng / công ty.
- Chỉ gửi phiếu lập từ **01/12/2026** (chủ hệ thống chốt 26/12/2026); phiếu cũ hơn vẫn hiện trong màn Việc cần làm. Phiếu cấp phát tiêu hao trước mốc này đã được hệ thống tự xác nhận
  (migration 0024, nhật ký phiếu ghi "Đơn cũ trên hệ thống, tự xác nhận auto"); phiếu chuyển kho đang chuyển không tự xác nhận vì sẽ cộng tồn kho nhận.
- Chỉ gửi cho tài khoản đã duyệt, không khoá. Không gửi Cảnh báo. Không dòng nào đánh dấu cho Giám đốc.
- Tiêu đề chỉ có nhãn công ty, mã phiếu, việc, số lượng — không giá tiền, ghi chú, lý do. Gấp = cờ quá hạn của màn Việc cần làm (mốc 48 giờ; phiếu tiêu hao bị từ chối luôn gấp; hoàn tất thanh lý, tài sản hỏng, kiểm kê không tính).
- Luôn gửi ảnh chụp đủ mọi người (`toanBo`): ngay sau mỗi thao tác ghi thành công trên phiếu / tài sản / kiểm kê (danh sách không đổi thì bỏ qua) và định kỳ 15 phút từ 7h đến 18h45, thêm 0h. Người hết việc được gửi danh sách rỗng.
- Cổng lỗi: thử tối đa 3 lần, ghi `cong_nhiem_vu_log` (giữ 30 ngày), không ảnh hưởng thao tác phiếu. Tắt gửi: việc đã gửi vẫn nằm trên App Nhiệm vụ tới khi bật lại.
- Link `/?viec=<loại>:<id>&ct=<công ty>`: mở đúng phiếu, tự đổi công ty đang xem, giữ được qua đăng nhập (30 phút).

## Cửa sổ thông tin eOffice (popup Giám đốc)

`GET /api/cua-so` (không cần đăng nhập) → Worker gọi `csApi` eOffice bằng secret `CUA_SO_KHOA`, đệm 60 giây, kèm tranh SVG. Frontend `CuaSoThongTin` hiện mỗi lần mở app (và khi quay lại sau ≥ 10 phút ẩn), nút "Vào app" khoá theo `khoaNutGiay`. Lỗi / chậm / chưa có khoá → không hiện, vào app bình thường. Cùng 1 bộ mã ở mọi app hệ DVBH (bản gốc ở linh-kien-app).
