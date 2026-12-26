# Spec BRD "Báo chưa nhận hàng & HCNS xác nhận thay" — dựng:
# python ~/.claude/mau-BRD/dung_brd.py thiet-ke/bao-chua-nhan-hcns-xac-nhan-thay.spec.py thiet-ke/bao-chua-nhan-hcns-xac-nhan-thay.html
RAIL = lambda on: ('<div class="rail" style="background:#007482"><div class="lg"></div>' + "".join(
    f'<div class="it{" on" if x == on else ""}">{x}</div>' for x in ["Tổng quan", "Việc cần làm", "Tài sản", "Vật tư", "Kho"]) + '</div>')


def menu(on, thay=""):
    m = lambda t, n: f'<div class="m sub{" on" if t == on else ""}">{t} <span class="n">{n}</span></div>'
    return ('<div class="menu2"><h4>Việc cần làm</h4><div class="mo-ta">Việc của tôi</div><div class="nh">Nhóm</div>'
            + m("Chờ duyệt", 0) + m("Cấp phát", 2) + m("Báo chưa nhận", 1) + (m("Xác nhận thay", thay) if thay else "") + '</div>')


KV = lambda *o: ('<div class="kv4" style="display:grid;grid-template-columns:repeat(4,1fr)">'
                 + "".join(f'<div><small style="display:block">{a}</small><b>{b}</b></div>' for a, b in o) + '</div>')

MB_BAO = ('<div class="mb"><div class="top"><span>‹ CP-2612-0123</span><span class="st toi">Chờ xác nhận</span></div><div style="padding:8px">'
          '<div class="dg"><span><b>Áo đồng phục size L</b><br><small>Kho vận Miền Bắc cấp</small></span><b>2 cái</b></div>'
          '<div class="dg"><span><b>Mũ bảo hộ</b><br><small>Kho vận Miền Bắc cấp</small></span><b>1 cái</b></div>'
          '<div style="border-top:1px solid #e5e5ea;margin-top:8px;padding-top:8px"><b>Báo chưa nhận / nhận sai</b>'
          '<div>◉ Chưa nhận được hàng</div><div>○ Nhận thiếu số lượng</div><div>○ Nhận sai hàng / sai cỡ</div><div>○ Không phải phiếu của tôi</div>'
          '<div class="in">Ghi rõ thêm (bắt buộc)…</div></div>'
          '<div style="display:flex;gap:6px;margin-top:8px"><span class="btn">Đóng</span><span class="btn p">Gửi báo</span></div></div>'
          '<div class="ft"><span>Tổng quan</span><span class="on">Việc</span><span>Tài sản</span></div></div>')

MK_NV = ('<div class="mk">' + RAIL("Việc cần làm") + menu("Cấp phát") + '<div class="main"><div class="hdr"><h2>Phiếu CP-2612-0123 · Cấp phát tiêu hao</h2><span class="st toi">Chờ xác nhận</span></div>'
         + KV(("Công ty", "3T"), ("Kho xuất", "Kho vận Miền Bắc"), ("Lập lúc", "22/12 10:37"), ("Mặt hàng", "2")) +
         '<table class="lon"><tr><th>Vật tư</th><th class="r">Số lượng</th></tr><tr><td>Áo đồng phục size L</td><td class="r">2</td></tr><tr><td>Mũ bảo hộ</td><td class="r">1</td></tr></table>'
         '<div class="bar"><span><span class="bt">Việc của tôi</span> &nbsp;Xác nhận đã nhận hàng</span><span><span class="btn">Báo chưa nhận / nhận sai</span> <span class="btn p">Xác nhận đã nhận</span></span></div></div></div>')

MK_KHO = ('<div class="mk">' + RAIL("Việc cần làm") + menu("Báo chưa nhận") + '<div class="main"><div class="hdr"><h2>Phiếu CP-2612-0123 · Cấp phát tiêu hao</h2><span class="st qua">NV báo chưa nhận</span></div>'
          + KV(("Người nhận", "Nguyễn A"), ("Lý do", "Nhận thiếu số lượng"), ("Báo lúc", "23/12 08:15"), ("Lần báo", "1")) +
          '<p class="lu">“Chỉ nhận 1 áo, thiếu 1 áo”</p><table class="lon"><tr><th>Vật tư</th><th class="r">Trên phiếu</th></tr><tr><td>Áo đồng phục size L</td><td class="r">2</td></tr><tr><td>Mũ bảo hộ</td><td class="r">1</td></tr></table>'
          '<div class="bar"><span><span class="bt">Việc của kho</span> &nbsp;Chọn cách xử lý</span><span><span class="btn">Trả hàng về kho</span> <span class="btn">Lập lại phiếu đúng</span> <span class="btn p">Đã giao đủ, mời xác nhận lại</span></span></div></div></div>')

MB_KHO = ('<div class="mb"><div class="top"><span>Báo chưa nhận</span><span class="chip on">1</span></div><div style="padding:8px">'
          '<div class="dg"><span><b>CP-2612-0123</b> · Nguyễn A<br><small>Nhận thiếu số lượng · 23/12 08:15</small></span><span class="st qua">Chờ kho</span></div>'
          '<p class="lu">“Chỉ nhận 1 áo, thiếu 1 áo”</p><div><span class="btn p">Đã giao đủ, mời xác nhận lại</span></div>'
          '<div style="margin-top:6px"><span class="btn">Lập lại phiếu đúng</span></div><div style="margin-top:6px"><span class="btn">Trả hàng về kho</span></div></div>'
          '<div class="ft"><span>Tổng quan</span><span class="on">Việc</span><span>Kho</span></div></div>')

MK_HC = ('<div class="mk">' + RAIL("Việc cần làm") + menu("Xác nhận thay", "87") + '<div class="main"><div class="hdr"><h2>Chờ HCNS xác nhận thay <small>87 phiếu</small></h2><div><span class="chip">🔍 Tìm</span> <span class="chip">Lý do ▾</span> <span class="chip">Kho xuất ▾</span> <span class="btn">Excel</span></div></div>'
         '<table class="lon"><tr><th>☑</th><th>Mã phiếu</th><th>Người nhận</th><th>Vì sao không tự bấm được</th><th>Kho xuất</th><th class="r">Lập ngày</th></tr>'
         '<tr><td>☑</td><td>CP-2611-0045</td><td>Trần B</td><td><span class="st qua">Đã nghỉ việc</span></td><td>Kho vận Miền Bắc</td><td class="r">12/11</td></tr>'
         '<tr><td>☑</td><td>CP-2611-0046</td><td>Trần B</td><td><span class="st qua">Đã nghỉ việc</span></td><td>Kho vận Miền Bắc</td><td class="r">12/11</td></tr>'
         '<tr><td>☐</td><td>CP-2612-0077</td><td>Lê C</td><td><span class="st toi">Không có tài khoản</span></td><td>Kho vận Miền Nam</td><td class="r">08/12</td></tr>'
         '<tr><td>☐</td><td>ID-0a1b2c3d</td><td>Trạm D (tên tự do)</td><td><span class="st chua">Không gắn mã NV</span></td><td>Kho tổng HCNS</td><td class="r">08/08/2025</td></tr></table>'
         '<div class="bar"><span><span class="bt">Đã chọn 2</span> &nbsp;Cùng một căn cứ xác nhận</span><span><span class="btn">Bỏ chọn</span> <span class="btn p">Xác nhận thay 2 phiếu</span></span></div></div></div>')

POP_HC = ('<div class="fs"><div class="pop" style="max-width:440px;margin:0 auto"><div class="ph"><b>Xác nhận thay 2 phiếu</b><span>×</span></div><div class="pb" style="padding:12px 14px">'
          '<p class="lu">Người nhận: Trần B · Đã nghỉ việc</p><b>Căn cứ xác nhận (bắt buộc)</b>'
          '<div>◉ Có biên bản / chữ ký giao nhận</div><div>○ Quản lý trực tiếp xác nhận đã giao</div><div>○ Đã đối chiếu dữ liệu hệ cũ</div><div>○ Khác</div>'
          '<div class="in">Ghi rõ: ai xác nhận, ngày nào… (bắt buộc)</div><p class="lu">📎 Đính kèm ảnh biên bản (không bắt buộc)</p></div>'
          '<div class="pf"><span class="btn">Đóng</span><span class="btn p">Xác nhận thay</span></div></div></div>')

MB_HC = ('<div class="mb"><div class="top"><span>Xác nhận thay · 87</span><span class="chip">Lý do ▾</span></div><div style="padding:8px">'
         '<div class="dg"><span>☑ <b>CP-2611-0045</b> · Trần B<br><small>12/11 · Kho vận Miền Bắc</small></span><span class="st qua">Đã nghỉ</span></div>'
         '<div class="dg"><span>☑ <b>CP-2611-0046</b> · Trần B<br><small>12/11 · Kho vận Miền Bắc</small></span><span class="st qua">Đã nghỉ</span></div>'
         '<div class="dg"><span>☐ <b>CP-2612-0077</b> · Lê C<br><small>08/12 · Kho vận Miền Nam</small></span><span class="st toi">Không TK</span></div>'
         '<div style="margin-top:8px"><span class="btn p">Xác nhận thay 2 phiếu</span></div></div>'
         '<div class="ft"><span>Tổng quan</span><span class="on">Việc</span><span>Kho</span></div></div>')

BRD = {
    "ten": "Báo chưa nhận hàng & HCNS xác nhận thay",
    "ban": 2, "ngay": "26/12/2026", "lan": "đầy đủ", "ma_may": "TDH-062", "thay": "Thay bản 1", "trang_thai": "Đã chốt · chờ mã Mây",
    "phu": "App CCDC 3T › Việc cần làm, phiếu cấp phát vật tư tiêu hao cho nhân viên. Mã phiếu, tên người trong hình là minh hoạ; các số tổng là số thật sáng 26/12/2026.",
    "hien_trang": [
        "Nhân viên chỉ có nút <b>Xác nhận đã nhận</b>. Chưa nhận, nhận thiếu hay nhận sai thì không báo được trên app, phiếu cứ treo và hiện đỏ trên App Nhiệm vụ.",
        "Chỉ đúng người nhận mới xác nhận được. Hiện <b>919 phiếu</b> cấp phát tiêu hao chưa xác nhận, trong đó <b>118 phiếu không ai bấm được</b>: "
        "52 người nhận đã nghỉ việc · 39 chưa có tài khoản (37 hồ sơ không có email) · 27 không gắn mã nhân viên.",
        "Hàng đã trừ khỏi kho từ lúc lập phiếu. Nếu thực tế chưa giao, tồn trên app thấp hơn tồn thật mà không ai biết.",
    ],
    "khung_chung": "<b>Khung chung:</b> cả hai chức năng nằm trong màn <b>Việc cần làm</b> và chi tiết phiếu đang có, thêm 2 nhóm <b>Báo chưa nhận</b> và <b>Xác nhận thay</b>.<br>"
                   "<b>Phạm vi:</b> phiếu cấp phát vật tư tiêu hao cho nhân viên, chưa xác nhận, gồm cả phiếu chuyển từ hệ cũ. Chuyển kho giữ nguyên: chỉ bên nhận được nhận hoặc từ chối.<br>"
                   "<b>App Nhiệm vụ:</b> phiếu bị báo chuyển việc từ nhân viên sang kho; phiếu cần xác nhận thay hiện <b>một dòng gộp</b> cho HCNS mỗi công ty.<br>"
                   "<b>Danh sách</b> lọc và sắp xếp trên tiêu đề cột, 50 / 100 / 200 dòng mỗi trang; điện thoại cuộn tự tải thêm.",
    "buoc": [
        {"so": 1, "ten": "Báo chưa nhận / nhận sai", "mo_ta": "nhân viên báo ngay trên phiếu của mình",
         "ai": "<b>Nhân viên</b> được cấp", "o_dau_ngan": "Việc cần làm › phiếu", "han": "48 giờ từ khi lập phiếu",
         "o_dau": "App Nhiệm vụ › CCDC, hoặc <b>Việc cần làm</b> › Cấp phát › mở phiếu", "khi_nao": "Khi phiếu còn chờ xác nhận mà hàng chưa tới, thiếu hoặc sai",
         "trang_thai": "C2 NV báo chưa nhận", "app_ghi": "Lý do, nội dung, người báo, lúc báo, lần báo thứ mấy",
         "thao_tac": ["Mở phiếu ⇒ bấm <kbd>Báo chưa nhận / nhận sai</kbd> cạnh nút Xác nhận đã nhận.",
                      "Chọn 1 trong 4 lý do: chưa nhận được · thiếu số lượng · sai hàng / sai cỡ · không phải phiếu của tôi.",
                      "Ghi rõ nội dung (bắt buộc) ⇒ <kbd>Gửi báo</kbd>. Việc rời danh sách của nhân viên, chuyển sang kho xuất.",
                      "Báo nhầm ⇒ mở lại phiếu bấm <kbd>Rút lại báo</kbd> khi kho chưa xử lý."],
         "ghi_lai": ["Phiếu sang “NV báo chưa nhận”. <b>Tồn kho chưa đổi</b> ở bước này; chỉ đổi khi kho kiểm và bấm trả về.",
                     "Log: “Nguyễn A báo chưa nhận · Nhận thiếu số lượng · Chỉ nhận 1 áo, thiếu 1 áo”."],
         "man_hinh": [{"tieu_de": "Màn hình bước 1 — máy tính", "html": MK_NV, "chu_thich": "Nút mới nằm cạnh nút Xác nhận đã nhận ở thanh đáy."},
                      {"tieu_de": "Màn hình bước 1 — điện thoại", "html": MB_BAO, "chu_thich": "Bấm nút ⇒ chọn lý do, ghi nội dung rồi gửi."}]},
        {"so": 2, "ten": "Kho xử lý báo chưa nhận", "mo_ta": "kiểm lại rồi chọn 1 trong 3 cách",
         "ai": "<b>Thủ kho kho xuất</b> hoặc người lập phiếu", "o_dau_ngan": "Việc cần làm › Báo chưa nhận", "han": "48 giờ từ khi nhân viên báo",
         "o_dau": "Việc cần làm › <b>Báo chưa nhận</b> › mở phiếu", "khi_nao": "Ngay khi có thông báo trên App Nhiệm vụ",
         "trang_thai": "C1 Chờ xác nhận lại · hoặc C3 Đã trả về kho", "app_ghi": "Cách xử lý, ghi chú, người xử lý, số lượng cộng lại kho",
         "thao_tac": ["Mở phiếu, đọc lý do, kiểm hàng thực tế.",
                      "Đã giao đủ hoặc vừa giao bù ⇒ <kbd>Đã giao đủ, mời xác nhận lại</kbd>, ghi giao lúc nào, cho ai. Phiếu quay về nhân viên.",
                      "Đúng là chưa giao ⇒ <kbd>Trả hàng về kho</kbd>. App cho xem trước số cộng lại từng mặt hàng rồi mới xác nhận.",
                      "Thiếu hoặc sai ⇒ <kbd>Lập lại phiếu đúng</kbd>. App trả phiếu cũ về kho và mở phiếu mới điền sẵn; kho sửa số lượng rồi lưu.",
                      "Nhân viên báo lần thứ 2 cho cùng phiếu ⇒ HCNS cũng nhận việc để phân xử."],
         "ghi_lai": ["Trả về kho: cộng đúng số trên phiếu vào kho xuất. Lập lại phiếu: 2 phiếu có liên kết với nhau.",
                     "Phiếu mới chỉ lập được khi kho đủ tồn; lỗi thì phiếu cũ giữ nguyên.",
                     "Log: “Thủ kho lập lại phiếu CP-2612-0140 thay CP-2612-0123 · áo L 2 → 1”."],
         "man_hinh": [{"tieu_de": "Màn hình bước 2 — máy tính", "html": MK_KHO, "chu_thich": "Kho thấy lý do và nội dung nhân viên ghi, chọn 1 trong 3 cách ở thanh đáy."},
                      {"tieu_de": "Màn hình bước 2 — điện thoại", "html": MB_KHO, "chu_thich": "Ba cách xử lý xếp dọc, đủ rộng để bấm."}]},
        {"so": 3, "ten": "HCNS xác nhận thay", "mo_ta": "chỉ cho phiếu mà người nhận không tự bấm được",
         "ai": "<b>HCNS</b> của công ty có phiếu", "o_dau_ngan": "Việc cần làm › Xác nhận thay", "han": "Theo tuần; phiếu mới trong 48 giờ",
         "o_dau": "Việc cần làm › <b>Xác nhận thay</b>", "khi_nao": "Người nhận đã nghỉ việc · không có tài khoản dùng được · phiếu không gắn mã nhân viên",
         "trang_thai": "C4 Đã nhận (HCNS xác nhận thay)", "app_ghi": "HCNS nào, lúc nào, căn cứ, nội dung, ảnh nếu có",
         "thao_tac": ["Mở nhóm <kbd>Xác nhận thay</kbd>: app tự lọc sẵn, có cột “Vì sao không tự bấm được”.",
                      "Tick 1 hoặc nhiều phiếu có <b>cùng căn cứ</b> (tối đa 50 phiếu một lượt) ⇒ <kbd>Xác nhận thay</kbd>.",
                      "Chọn căn cứ, ghi rõ ai xác nhận, ngày nào (bắt buộc); đính kèm ảnh biên bản nếu có ⇒ xác nhận.",
                      "Kiểm ra hàng chưa giao ⇒ mở phiếu, bấm <kbd>Báo chưa nhận</kbd> thay nhân viên ⇒ kho xử lý như bước 2.",
                      "Người đang làm mà thiếu email ⇒ bổ sung email để lần sau họ tự xác nhận."],
         "ghi_lai": ["Phiếu ghi rõ <b>“HCNS xác nhận thay”</b>, không ghi như nhân viên tự bấm. Tồn kho không đổi.",
                     "HCNS <b>không xác nhận thay phiếu do chính mình lập</b>; máy chủ kiểm lại điều kiện từng phiếu.",
                     "Log: “HCNS xác nhận thay · Trần B đã nghỉ việc · Có biên bản giao nhận ngày 12/11”."],
         "man_hinh": [{"tieu_de": "Màn hình bước 3 — máy tính", "html": MK_HC, "chu_thich": "87 là số phiếu thật đủ điều kiện của công ty 3T sáng 26/12 (NSKX có 31); các dòng là minh hoạ."},
                      {"tieu_de": "Hộp xác nhận thay — máy tính", "html": POP_HC, "chu_thich": "Phải có căn cứ và nội dung thì nút Xác nhận thay mới bấm được."},
                      {"tieu_de": "Màn hình bước 3 — điện thoại", "html": MB_HC, "chu_thich": "Tick nhiều thẻ rồi xác nhận một lượt."}]},
    ],
    "chu_thich_bang": "C1 = Chờ nhân viên xác nhận (trạng thái hiện có). Nhân viên bấm Xác nhận đã nhận vẫn kết thúc phiếu như hiện nay.",
    "muc_them": [{"tieu_de": "Trường hợp đặc biệt",
                  "html": '<div class="bang"><table><tr><th>Trường hợp</th><th>App xử lý</th></tr>'
                          '<tr><td>Phiếu đã xác nhận rồi mới thấy sai</td><td>Không báo được nữa; liên hệ kho như hiện nay.</td></tr>'
                          '<tr><td>Phiếu chuyển từ hệ cũ (92 phiếu đang nằm trong việc của nhân viên)</td><td>Dùng được cả hai chức năng. Trả về kho sẽ cộng vào tồn <b>hôm nay</b>, nên app cảnh báo riêng và kho phải kiểm hàng thật trước.</td></tr>'
                          '<tr><td>Nhân viên có tài khoản nhưng thiếu quyền công ty (1 phiếu)</td><td>Không xác nhận thay. HCNS thêm công ty cho người đó để họ tự bấm.</td></tr>'
                          '<tr><td>Nhân viên có tài khoản nhưng không chịu bấm</td><td>Không xác nhận thay; tiếp tục nhắc trên App Nhiệm vụ.</td></tr>'
                          '<tr><td>Hai người bấm cùng lúc</td><td>Người bấm trước được ghi; người sau nhận thông báo “Phiếu đã đổi trạng thái”.</td></tr></table></div>'}],
    "phan_quyen": {"tieu_de": "Phân quyền", "cot": ["Vai", "Làm gì", "Không được làm", "Cài thế nào"],
                   "dong": [["<b>Nhân viên</b>", "Xác nhận, báo chưa nhận, rút lại báo phiếu của mình", "Phiếu của người khác", "Tự động theo mã nhân viên"],
                            ["<b>Thủ kho kho xuất · người lập phiếu</b>", "Xử lý báo chưa nhận", "Xác nhận đã nhận thay nhân viên", "Theo kho đang phụ trách"],
                            ["<b>HCNS</b>", "Xác nhận thay phiếu đủ điều kiện; báo chưa nhận thay cho nhóm đó", "Phiếu mình lập; phiếu người nhận tự bấm được; công ty khác", "Vai HCNS + công ty đang có"],
                            ["Kế toán · Quản lý", "Xem trạng thái và lịch sử phiếu trong phạm vi đang được xem", "Xác nhận thay", "Không đổi"],
                            ["Admin", "Xem; xác nhận thay cùng điều kiện như HCNS", "Phiếu mình lập", "Không đổi vai"]]},
    "anh_huong": [
        ("Không thay đổi", "Nút Xác nhận đã nhận, cách trừ tồn khi lập phiếu, chuyển kho, duyệt của Kế toán, mốc 48 giờ, phiếu tài sản cố định."),
        ("Hệ thống liên quan", "App Nhiệm vụ nhận thêm 2 loại việc: “Báo chưa nhận” cho kho và “Chờ xác nhận thay” cho HCNS. Tồn kho chỉ đổi khi kho bấm trả hàng về kho hoặc lập lại phiếu. "
                               "Phiếu cần thêm ô lưu lý do báo và người xác nhận thay."),
        ("Chi phí", "Không phát sinh dịch vụ ngoài. Cần 1 nhân viên, 1 thủ kho, 1 HCNS dùng thử. Ảnh biên bản lưu Google Drive công ty nên Drive phải đang kết nối."),
        ("Thời gian", "Claude viết mã và thử ở máy: ước khoảng 1 giờ. Thời gian chờ duyệt và người thật dùng thử chưa ước được."),
        ("Cách kiểm", "Nhân viên báo thiếu ⇒ việc rời khỏi họ, hiện ở kho, tồn chưa đổi · kho trả về ⇒ tồn tăng đúng số trên phiếu · mời xác nhận lại ⇒ việc quay về nhân viên · "
                      "HCNS mở Xác nhận thay ⇒ số dòng đúng số phiếu đủ điều kiện, thiếu căn cứ thì không bấm được · HCNS thử phiếu mình lập hoặc người còn tự bấm được ⇒ bị chặn · "
                      "App Nhiệm vụ khớp màn Việc cần làm."),
    ],
    "da_chot": {"ngay": "26/12/2026", "nguoi": "chủ hệ thống", "y": [
        "<b>Tồn kho chỉ cộng lại khi kho đã kiểm</b> và bấm Trả hàng về kho hoặc Lập lại phiếu đúng; nhân viên báo thì tồn chưa đổi.",
        "<b>HCNS chỉ xác nhận thay cho người không tự bấm được</b>: đã nghỉ việc, chưa có tài khoản dùng được, phiếu không gắn mã nhân viên.",
        "<b>Bắt buộc ghi căn cứ</b> khi xác nhận thay; ảnh biên bản không bắt buộc.",
        "<b>Làm vật tư tiêu hao trước</b>; phiếu tài sản cố định giữ như hiện nay.",
    ]},
    "ban_cu": ['<a href="bao-chua-nhan-hcns-xac-nhan-thay-v1.html">bản 1 (26/12/2026, trước khi chốt 4 câu)</a>'],
}
