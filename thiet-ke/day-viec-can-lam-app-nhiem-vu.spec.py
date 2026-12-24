# Spec BRD "Đẩy Việc cần làm lên App Nhiệm vụ eOffice" — dựng:
# python ~/.claude/mau-BRD/dung_brd.py thiet-ke/day-viec-can-lam-app-nhiem-vu.spec.py thiet-ke/day-viec-can-lam-app-nhiem-vu.html
RAIL = lambda on: ('<div class="rail"><div class="lg"></div>' + "".join(
    f'<div class="it{" on" if x == on else ""}">{x}</div>' for x in ["Tổng quan", "Việc cần làm", "Tài sản", "Vật tư", "Quản trị"]) + '</div>')

NV_APP = ('<div class="mb"><div class="top"><span>App Nhiệm vụ</span><span class="chip on">Liên kết</span></div><div style="padding:8px">'
          '<div class="nh" style="font-size:9px;color:#8e8e93;margin:4px 0">CCDC · 3 việc</div>'
          '<div class="dg"><span>🔴 <b>[3T] GN-000123</b> · Xác nhận nhận cấp phát TSCĐ<br><small>Gấp · quá 48 giờ · 1 tài sản</small></span><span class="st qua">Gấp</span></div>'
          '<div class="dg"><span><b>[NSKX] CK-000456</b> · Nhận chuyển kho<br><small>5 mặt hàng · hạn 26/12</small></span><span class="st toi">Chờ nhận</span></div>'
          '<div class="dg"><span><b>[3T] Tài sản hỏng chờ xử lý</b><br><small>gộp · 4 tài sản</small></span><span class="st chua">4</span></div>'
          '<div class="nh" style="font-size:9px;color:#8e8e93;margin:8px 0 4px">CSKH Khiếu nại · Mua hàng · …</div></div>'
          '<div class="ft"><span>Sảnh</span><span class="on">Nhiệm vụ</span><span>Trao đổi</span></div></div>')

ADMIN = ('<div class="mk">' + RAIL("Quản trị") + '<div class="menu2"><h4>Quản trị</h4><div class="mo-ta">Cấu hình hệ thống</div><div class="nh">Kết nối</div>'
         '<div class="m sub">Google Drive</div><div class="m sub on">App Nhiệm vụ</div><div class="m sub">Đồng bộ ETX</div></div><div class="main">'
         '<div class="hdr"><h2>Kết nối App Nhiệm vụ eOffice</h2><div><span class="btn">⚡ Thử khoá</span> <span class="btn p">⇪ Đẩy việc lên App Nhiệm vụ</span></div></div>'
         '<div class="kv4" style="display:grid;grid-template-columns:repeat(4,1fr)"><div><small>Trạng thái</small><b><span class="st da">Đang chạy</span></b></div>'
         '<div><small>Lần gửi gần nhất</small><b>23/12 10:15 · định kỳ</b></div><div><small>Người nhận</small><b>38 người · 61 việc</b></div><div><small>Lỗi gần nhất</small><b>—</b></div></div>'
         '<table class="lon"><tr><th>Lúc</th><th>Kiểu</th><th>Phiếu</th><th class="r">Người</th><th>Kết quả</th></tr>'
         '<tr><td>10:15</td><td>Định kỳ (toàn bộ)</td><td>—</td><td class="r">38</td><td><span class="st da">OK · 2 việc mới</span></td></tr>'
         '<tr><td>10:07</td><td>Sự kiện · duyệt</td><td>NM-000210</td><td class="r">1</td><td><span class="st da">OK · gỡ việc</span></td></tr>'
         '<tr><td>09:58</td><td>Sự kiện · lập phiếu</td><td>GN-000123</td><td class="r">1</td><td><span class="st toi">Lỗi mạng · lần sau bù</span></td></tr></table>'
         '<div class="bar"><span><span class="bt">Nhật ký gửi</span> &nbsp;Lỗi chỉ ghi ở đây, app CCDC vẫn chạy bình thường</span><span class="btn">Tải Excel</span></div></div></div>')

VIEC_CAN_LAM = ('<div class="mk">' + RAIL("Việc cần làm") + '<div class="menu2"><h4>Việc cần làm</h4><div class="mo-ta">Việc của tôi</div><div class="nh">Nhóm</div>'
                '<div class="m sub">Chờ duyệt <span class="n">0</span></div><div class="m sub on">Cấp phát <span class="n">1</span></div><div class="m sub">Bàn giao <span class="n">1</span></div>'
                '<div class="m sub">Khác <span class="n">1</span></div></div><div class="main">'
                '<div class="hdr"><h2>Phiếu GN-000123 · Cấp phát TSCĐ</h2><span class="st qua">Quá 48 giờ</span></div>'
                '<div class="kv4" style="display:grid;grid-template-columns:repeat(4,1fr)"><div><small>Công ty</small><b>3T</b></div><div><small>Người lập</small><b>HCNS</b></div>'
                '<div><small>Tài sản</small><b>1 laptop</b></div><div><small>Lập lúc</small><b>19/12 14:20</b></div></div>'
                '<p class="lu">Mở từ App Nhiệm vụ ⇒ app tự chuyển sang công ty 3T và mở đúng phiếu.</p>'
                '<div class="bar"><span><span class="bt">Việc của tôi</span> &nbsp;Xác nhận đã nhận tài sản</span><span><span class="btn">Từ chối</span> <span class="btn p">Xác nhận đã nhận</span></span></div></div></div>')

BRD = {
    "ten": "Đẩy “Việc cần làm” của app CCDC lên App Nhiệm vụ eOffice",
    "ban": 2, "ngay": "23/12/2026", "lan": "đầy đủ", "ma_may": "3TNV-2601316", "thay": "Thay bản 1 (chữ)", "trang_thai": "Chờ Giám đốc duyệt",
    "phu": "App CCDC 3T ⇒ Cổng nhiệm vụ ⇒ App Nhiệm vụ eOffice (tab Liên kết, khối “CCDC”). Mỗi bước: thẻ đầu (ai · ở đâu · khi nào · kết quả · app ghi), "
           "thao tác theo thứ tự, màn hình máy tính và điện thoại. Mã phiếu, tên minh hoạ; số tổng là số thật ngày 23/12/2026.",
    "hien_trang": [
        "App CCDC đã có màn <b>Việc cần làm</b> tính riêng từng người (Chờ duyệt · Cấp phát · Bàn giao · Khác), quá 48 giờ tô nổi, có số đỏ trên menu / chuông — "
        "nhưng <b>chỉ thấy khi tự mở app CCDC</b>; chưa gửi việc nào lên App Nhiệm vụ. Khoá Cổng nhiệm vụ cho CCDC đã cấp, chưa dùng lần nào.",
        "Nhân viên ít mở app CCDC ⇒ phiếu chờ họ bị kẹt: hiện có <b>3 phiếu giao nhận tài sản chờ nhân viên xác nhận, cả 3 quá 48 giờ</b>.",
        "Việc cần làm trong app chỉ hiện theo <b>công ty đang xem</b>; người kiêm nhiệm nhiều pháp nhân phải đổi công ty mới thấy hết.",
    ],
    "khung_chung": "<b>Khung chung:</b> App CCDC <b>không đổi luật</b> ai làm việc gì — dùng lại đúng danh sách Việc cần làm đang chạy (cùng mốc 48 giờ, bỏ phiếu do chính mình lập), "
                   "nhưng gom <b>mọi công ty</b> người đó có quyền, mỗi dòng có nhãn công ty “[3T]”, “[NSKX]”.<br><b>Hai cách gửi chạy song song:</b> gửi ngay khi phiếu đổi trạng thái "
                   "(sự kiện) + gửi lại toàn bộ định kỳ (bù lần lỗi, đánh dấu gấp khi chạm 48 giờ). <b>Cổng lỗi ⇒ app CCDC vẫn chạy bình thường</b>, chỉ ghi nhật ký.<br>"
                   "<b>Tiêu đề việc chỉ có</b> nhãn công ty · mã phiếu · việc cần làm · số tài sản / mặt hàng — không giá tiền, ghi chú, lý do từ chối, serial.",
    "cot_buoc": ["#", "Bước", "Ai", "Ở đâu", "Khi nào", "Kết quả"],
    "buoc": [
        {"so": 1, "ten": "Bật kết nối", "mo_ta": "Admin thử khoá, bật gửi, xem trạng thái",
         "ai": "<b>Admin</b>", "o_dau_ngan": "Quản trị › App Nhiệm vụ", "han": "1 lần khi triển khai",
         "o_dau": "Quản trị › Kết nối › <b>App Nhiệm vụ</b>", "khi_nao": "Ngày triển khai; khi Giám đốc cấp lại khoá",
         "trang_thai": "N1 Đang chạy", "app_ghi": "Ai bật, lúc nào · kết quả thử khoá · (khoá nằm trong kho bí mật, không hiện trên màn)",
         "thao_tac": ["Admin mở <kbd>Quản trị</kbd> › <kbd>App Nhiệm vụ</kbd> ⇒ bấm <kbd>⚡ Thử khoá</kbd> (không ghi gì sang cổng).",
                      "Thử khoá đạt ⇒ <kbd>Bật gửi</kbd>. Lần gửi đầu cổng <b>không bắn thông báo</b> (tránh báo dồn việc cũ).",
                      "Thử khoá lỗi ⇒ màn báo “Khoá hết hiệu lực — xin Giám đốc cấp lại”, không bật được."],
         "ghi_lai": ["Trạng thái kết nối, người bật, lúc bật.", "Log: “Admin bật gửi App Nhiệm vụ · thử khoá đạt”."],
         "man_hinh": [{"tieu_de": "Màn hình bước 1 & 5 — máy tính", "html": ADMIN,
                       "chu_thich": "Admin: thẻ trạng thái + nhật ký gửi; nút Đẩy việc lên App Nhiệm vụ để gửi tay toàn bộ khi cần."}]},
        {"so": 2, "ten": "Gửi việc khi phiếu đổi trạng thái", "mo_ta": "tự động, theo từng người nhận",
         "ai": "<b>App tự làm</b> (người lập / duyệt / nhận phiếu thao tác như cũ)", "o_dau_ngan": "chạy nền", "han": "ngay khi thao tác",
         "o_dau": "Không có màn mới — chạy nền sau mỗi thao tác phiếu", "khi_nao": "Lập phiếu, duyệt / từ chối, xác nhận nhận, hoàn tất, mở / đóng đợt kiểm kê",
         "trang_thai": "N2 Việc đã lên App Nhiệm vụ", "app_ghi": "Mỗi lần gửi: phiếu, người nhận, kết quả, lỗi (nếu có)",
         "thao_tac": ["Người dùng thao tác phiếu trong app CCDC như hiện nay.",
                      "App tính lại người phải xử lý tiếp (bảng “Loại việc & người nhận” bên dưới) ⇒ gửi việc mới cho họ, gỡ việc cũ khỏi người vừa làm xong.",
                      "Việc mới ⇒ điện thoại người nhận có thông báo của App Nhiệm vụ."],
         "ghi_lai": ["Log: “Gửi GN-000123 · Xác nhận nhận cấp phát · 1 người · OK”, “Gỡ NM-000210 khỏi 2 Kế toán · đã duyệt”."]},
        {"so": 3, "ten": "Người nhận bấm việc", "mo_ta": "mở đúng phiếu, đúng công ty, làm xong việc tự gỡ",
         "ai": "<b>Kế toán · HCNS · Thủ kho · Nhân viên · Người lập phiếu</b>", "o_dau_ngan": "App Nhiệm vụ ⇒ app CCDC", "han": "theo mốc 48 giờ đang dùng",
         "o_dau": "App Nhiệm vụ › tab <b>Liên kết</b> › khối <b>CCDC</b> ⇒ app CCDC › phiếu", "khi_nao": "Khi có thông báo / mở App Nhiệm vụ đầu ngày",
         "trang_thai": "N3 Việc đã gỡ", "app_ghi": "Thao tác phiếu như cũ; việc trên App Nhiệm vụ tự gỡ",
         "thao_tac": ["Mở App Nhiệm vụ › <kbd>Liên kết</kbd> ⇒ khối <b>CCDC</b>: việc gấp 🔴 nằm đầu.",
                      "Bấm dòng ⇒ app CCDC mở <b>đúng phiếu</b>, tự chuyển sang đúng công ty của phiếu (đăng nhập Google như mọi app).",
                      "Xác nhận / duyệt / từ chối như hiện nay ⇒ dòng việc biến mất khỏi App Nhiệm vụ (hoặc giảm số ở dòng gộp)."],
         "ghi_lai": ["Không thêm dữ liệu ngoài nhật ký gửi."],
         "man_hinh": [{"tieu_de": "Màn hình bước 3 — điện thoại (App Nhiệm vụ)", "html": NV_APP,
                       "chu_thich": "Khối CCDC trong App Nhiệm vụ: tiêu đề chỉ có nhãn công ty, mã phiếu, việc, số lượng; dòng gộp cho tài sản hỏng."},
                      {"tieu_de": "Màn hình bước 3 — máy tính (app CCDC mở từ App Nhiệm vụ)", "html": VIEC_CAN_LAM,
                       "chu_thich": "Bấm dòng việc ⇒ mở đúng phiếu, thanh đáy là việc của tôi; xác nhận xong ⇒ dòng trên App Nhiệm vụ tự gỡ."}]},
        {"so": 4, "ten": "Gửi lại toàn bộ định kỳ", "mo_ta": "bù lần lỗi, đánh dấu gấp khi chạm 48 giờ",
         "ai": "<b>App tự làm</b>", "o_dau_ngan": "chạy nền", "han": "15 phút / lần trong giờ làm việc + 1 lần mỗi đêm",
         "o_dau": "Không có màn — chạy nền", "khi_nao": "Mỗi 15 phút giờ làm việc · 1 lần ban đêm",
         "trang_thai": "N4 Danh sách khớp app", "app_ghi": "Số người, số việc, số việc mới, lỗi",
         "thao_tac": ["App gửi ảnh chụp đủ việc của <b>mọi người</b> (người hết việc ⇒ danh sách rỗng, cổng xoá hết việc CCDC của họ).",
                      "Việc vừa quá 48 giờ ⇒ đánh dấu gấp, xếp đầu.",
                      "Lần gửi theo sự kiện bị lỗi mạng ⇒ lần định kỳ này bù đủ."],
         "ghi_lai": ["Log: “Định kỳ 10:15 · 38 người · 61 việc · 2 việc mới”."]},
        {"so": 5, "ten": "Admin theo dõi & đẩy tay", "mo_ta": "xem nhật ký, bấm Đẩy việc khi cần",
         "ai": "<b>Admin</b>", "o_dau_ngan": "Quản trị › App Nhiệm vụ", "han": "khi có báo lỗi / nghiệm thu",
         "o_dau": "Quản trị › Kết nối › <b>App Nhiệm vụ</b>", "khi_nao": "Nhân viên báo thiếu việc; sau sự cố mạng",
         "trang_thai": "N4 Danh sách khớp app", "app_ghi": "Ai bấm đẩy tay, lúc nào, kết quả",
         "thao_tac": ["Xem thẻ trạng thái + nhật ký gửi (lọc theo lỗi).",
                      "Bấm <kbd>⇪ Đẩy việc lên App Nhiệm vụ</kbd> ⇒ gửi toàn bộ ngay, không chờ 15 phút.",
                      "Cần tắt tạm ⇒ <kbd>Tắt gửi</kbd> (việc cũ trên App Nhiệm vụ giữ tới khi bật lại và gửi toàn bộ)."],
         "ghi_lai": ["Log: “Admin đẩy tay · 38 người · OK”."]},
    ],
    "muc_them": [{"tieu_de": "Loại việc & người nhận (dùng lại đúng Việc cần làm đang chạy)",
                  "html": '<div class="bang"><table><tr><th>Loại việc</th><th>Người nhận</th><th>Tiêu đề mẫu trên App Nhiệm vụ</th><th>Gỡ khi</th></tr>'
                          '<tr><td>Chờ KT duyệt: nhập mua tiêu hao, điều chỉnh tồn, chuyển công ty (vật tư / TSCĐ), báo hỏng, thanh lý, tiêu huỷ</td><td><b>Từng Kế toán</b> của công ty có phiếu (trừ người lập)</td><td>[3T] NM-000210 · Duyệt nhập mua · 12 mặt hàng</td><td>Duyệt / từ chối</td></tr>'
                          '<tr><td>Nhận chuyển kho · thu hồi / chuyển TSCĐ về kho</td><td><b>Thủ kho / người nhận</b> của kho</td><td>[NSKX] CK-000456 · Nhận chuyển kho · 5 mặt hàng</td><td>Nhận / từ chối</td></tr>'
                          '<tr><td>Nhận cấp phát / điều chuyển TSCĐ · cấp phát tiêu hao</td><td><b>Nhân viên</b> được cấp (chờ chốt câu 1)</td><td>[3T] GN-000123 · Xác nhận nhận cấp phát TSCĐ · 1 tài sản</td><td>Xác nhận / từ chối</td></tr>'
                          '<tr><td>Hoàn tất thanh lý / tiêu huỷ đã duyệt · đợt kiểm kê đang làm</td><td><b>Từng HCNS</b> của công ty</td><td>[3T] XL-000031 · Hoàn tất thanh lý · 3 tài sản</td><td>Hoàn tất / đóng đợt</td></tr>'
                          '<tr><td>Tài sản hỏng chờ đề xuất xử lý</td><td><b>Từng HCNS</b></td><td>[3T] Tài sản hỏng chờ xử lý (gộp · 4 tài sản)</td><td>Hết tài sản hỏng</td></tr>'
                          '<tr><td>Phiếu bị từ chối</td><td><b>Người lập phiếu</b></td><td>[3T] CK-000450 · Phiếu bị từ chối · sửa / gửi lại</td><td>Gửi lại / đánh dấu đã xử lý</td></tr>'
                          '<tr><td colspan="4" style="color:#8e8e93;background:#fafafa">Quá 48 giờ ⇒ 🔴 gấp. Không dòng nào gửi cho Giám đốc (CCDC không có bước Giám đốc tự tay duyệt). Mỗi người tối đa 20 dòng, dư thì cổng gộp “+N việc khác”.</td></tr></table></div>'}],
    "phan_quyen": {"tieu_de": "Phân quyền", "cot": ["Vai", "Làm gì", "Cài thế nào"],
                   "dong": [["<b>Admin</b>", "Thử khoá, bật / tắt gửi, đẩy tay, xem nhật ký gửi", "Không đổi (vai Admin sẵn có)"],
                            ["Kế toán · HCNS · Thủ kho · Nhân viên", "Nhận việc của mình trên App Nhiệm vụ", "Tự động theo vai + kho + công ty đang có; email đăng nhập / mã nhân sự sẵn có"]]},
    "anh_huong": [
        ("Không thay đổi", "Luật ai được duyệt / nhận / xác nhận, mốc 48 giờ, phân quyền theo công ty, màn Việc cần làm, cảnh báo, chuông, báo cáo tuần."),
        ("Hệ thống liên quan", "Kết nối mới sang App Nhiệm vụ eOffice (chỉ gửi đi). Thêm 1 bảng nhỏ ghi nhật ký gửi. Cổng lỗi không làm gián đoạn app CCDC."),
        ("Chi phí", "Không phát sinh dịch vụ ngoài (Cổng nhiệm vụ của công ty, lịch chạy nằm trong gói Cloudflare đang dùng). 1 người làm + 4 người thử (KT, HCNS, thủ kho, NV)."),
        ("Thời gian", "~2 ngày làm việc sau khi duyệt: 1 kết nối + gửi sự kiện / định kỳ · 0,5 màn Admin + link mở đúng phiếu · 0,5 thử người thật, triển khai, tài liệu."),
        ("Cách kiểm", "Số việc trên App Nhiệm vụ của từng người thử = màn Việc cần làm của họ (cộng mọi công ty) · làm xong ⇒ dòng tự gỡ · quá 48 giờ ⇒ gấp, nằm đầu · "
                      "bấm thông báo mở đúng phiếu, đúng công ty · ngắt cổng ⇒ app vẫn chạy, nối lại thì lần định kỳ bù đủ · tiêu đề không có tiền / ghi chú / lý do."),
    ],
    "xin_chot": [
        "<b>Nhân viên thường có nhận việc trên App Nhiệm vụ không?</b>" + ab(
            "A · Chỉ Kế toán / HCNS / thủ kho", "Phiếu cấp phát laptop chờ NV xác nhận ⇒ NV <b>không</b> có nhắc, phải tự mở app CCDC.",
            "Đang có 3 phiếu kẹt quá 48 giờ đúng vì lý do này.",
            "B · Gửi cả nhân viên", "Phiếu cấp phát ⇒ NV có 🔔 trên điện thoại, bấm là mở phiếu, xác nhận 1 chạm.",
            "Hết kẹt phiếu chờ nhân viên; mỗi NV chỉ vài việc / tháng.")
        + "Em đề xuất <b>B</b>. Chị chọn A hay B?",
        "<b>Gửi việc của mọi công ty</b> người đó có quyền (có nhãn [3T] / [NSKX]) hay chỉ công ty đang chọn trong app? Em đề xuất mọi công ty — App Nhiệm vụ không có ô chọn công ty.",
        "<b>Có gửi Cảnh báo</b> (tồn âm, dưới tồn tối thiểu, đơn giá bất thường, sắp hết bảo hành) không? Em đề xuất không — chỉ gửi việc có người phải làm; cảnh báo xem trong app.",
        "<b>Mỗi phiếu một dòng</b> hay gộp theo loại? Em đề xuất mỗi phiếu một dòng (bấm mở đúng phiếu); riêng tài sản hỏng gộp một dòng; quá 20 dòng cổng tự gộp.",
    ],
    "ban_cu": ['bản 1 (dạng chữ, 23/12/2026 — file BRD_day_viec_can_lam_len_App_Nhiem_vu.md, xem lịch sử Git commit ca692d5)'],
}
