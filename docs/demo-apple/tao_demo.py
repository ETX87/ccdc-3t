"""Dựng demo giao diện Apple cho CCDC 3T (1 file HTML tự chứa).

Lấy CSS + lõi bảng / bộ lọc / tấm trượt từ demo EO Mua hàng đã được sếp duyệt (skill giao-dien-apple),
đổi màu thương hiệu vàng -> teal CCDC, ghép phần màn hình CCDC trong ccdc-demo.js.
Chạy:  python -I -X utf8 docs/demo-apple/tao_demo.py
"""
import base64
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent.parent
EO = pathlib.Path.home() / ".claude/skills/giao-dien-apple/references/mau-full-eo-mua-hang.html"
OUT = HERE / "demo-ccdc-apple.html"

L = EO.read_text(encoding="utf-8").split("\n")
line = lambda a, b: "\n".join(L[a - 1:b])  # số dòng 1-based, gồm cả 2 đầu


def kiem(n, dau):
    if not L[n - 1].lstrip().startswith(dau):
        sys.exit(f"Demo EO đã đổi: dòng {n} không bắt đầu bằng {dau!r} — sửa lại số dòng trong tao_demo.py")


for n, d in [(7, "<style>"), (418, "</style>"), (602, "const V="), (658, "function openSheet"), (664, "function strip"),
             (917, "const fld="), (925, "if(ok)"), (993, "function colChart"), (996, "function showRs")]:
    kiem(n, d)

# ---------- CSS: đổi vàng -> teal CCDC ----------
css = line(8, 417)
DOI = [
    ("--brand:#F5B400;--brand-h:#E5A500;--brand-dk:#8A5A00;--brand-soft:#FFF3C4;--brand-ink:#1F2430;--brand-ring:rgba(245,180,0,.45);",
     "--brand:#007482;--brand-h:#00636F;--brand-dk:#006573;--brand-soft:#E3F3F4;--brand-ink:#fff;--brand-ring:rgba(0,116,130,.32);"),
    ("linear-gradient(180deg,#FFD43B 0%,#FBC72A 55%,#F5B400 100%);border-right:1px solid rgba(120,100,20,.18)",
     "linear-gradient(180deg,#0b6b7a 0%,#006573 45%,#005663 80%,#017280 100%);border-right:1px solid rgba(0,40,45,.25)"),
    ("rgba(120,90,0,.28)", "rgba(0,40,45,.35)"), ("rgba(120,90,0,.25)", "rgba(0,40,45,.3)"),
    ("box-shadow:0 0 0 2px #FBC72A", "box-shadow:0 0 0 2px #006573"),
    ("linear-gradient(160deg,#ffd75e,#f5b800);color:#6b4b00", "linear-gradient(160deg,#e3f3f4,#bfe6ea);color:#005663"),
    ("stroke:#86732A", "stroke:#4F8A91"),
    ("linear-gradient(160deg,#FFF3B8,#FFE27A)", "linear-gradient(160deg,#E3F3F4,#C7EAEE)"),
    ("linear-gradient(160deg,#FFD43B,#F5B400);box-shadow:0 3px 8px rgba(200,160,0,.35)", "linear-gradient(160deg,#0b7f8e,#006573);box-shadow:0 3px 8px rgba(0,100,110,.35)"),
    ("linear-gradient(90deg,#FFD43B,#F5B400);color:#1F2430", "linear-gradient(90deg,#0b6b7a,#005663);color:#fff"),
    ("0 3px 10px rgba(214,150,0,.38)", "0 3px 10px rgba(0,116,130,.30)"),
    (".stepp.blue{background:var(--ink);color:#FFD43B}", ".stepp.blue{background:var(--ink);color:#8fe3ea}"),
    (".tbl tbody tr.sel td{background:#FFF8DC}", ".tbl tbody tr.sel td{background:#E8F6F7}"),
]
for a, b in DOI:
    if a not in css:
        sys.exit("Không thấy đoạn CSS cần đổi: " + a[:60])
    css = css.replace(a, b)

css += """
/* ===== CCDC: chữ trên nền teal là TRẮNG (ngược EO vàng chữ mực) ===== */
.nav a{color:#fff}.nav a svg{stroke:#fff}.nav a:hover{background:rgba(255,255,255,.14)}
.nav a.on{background:#fff;color:#006573;box-shadow:0 1px 4px rgba(0,30,35,.25)}.nav a.on svg{stroke:#006573}
.side button.it.on{color:#00525C}.side button.it.on svg{stroke:#00525C}
.side button.it.on .n:not(.cam):not(.do):not(.tim):not(.red){color:#00525C}
.tabs button.on{color:var(--brand-dk)}
.mgrid svg{stroke:#00525C}.mgrid a.on svg{stroke:#fff}
.lk{color:var(--brand-dk)}
@media (max-width:979px){
  .ib{background:rgba(255,255,255,.18);color:#fff}
  .side button.it.on{background:var(--brand);color:#fff}
  .side button.it.on .n:not(.cam):not(.do):not(.tim):not(.red){background:rgba(255,255,255,.25);color:#fff}
}
/* ===== luật 03–08/12/2026: công cụ bảng chính trên THANH TRÊN, 1 dòng ===== */
.tb-tren{display:flex;align-items:center;min-width:0;flex:0 1 auto;overflow-x:auto;scrollbar-width:none}
.tb-tren:empty{display:none}
.tb-noi{display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap}
.tb-noi .sec{margin:0;font-size:11.5px;max-width:190px;overflow:hidden;text-overflow:ellipsis}
.tb-noi .cnt{font-size:12px;color:var(--ink5);margin-right:4px}
.tb-noi .btn.sm{min-height:28px;padding:3px 10px;font-size:12.5px}
.tbar.tbar-gon{margin:12px 2px 8px;min-height:0}
.tbar.tbar-gon:not(:has(.chip)){display:none}
.mcnt{display:none}
.top .ttl{flex:0 100 auto;min-width:140px}
.top .tabs{flex:0 1 auto;flex-shrink:4}
@media (min-width:980px) and (max-width:1700px){.top{gap:10px}.tabs button{padding:6px 8px 12px;font-size:13px}.tabs button.on::after{left:8px;right:8px}.srch input{width:160px}.tb-noi .tai{display:none}}
@media (max-width:1400px){.tb-noi .sec{display:none}}
.top:has(.tabs) .tb-noi .sec,.top:has(.tabs) .tb-noi .tai{display:none}
@media (max-width:979px){.dinfo .role{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dinfo .role::before{display:inline-block;margin-right:5px;vertical-align:1px}}
@media (max-width:979px){.tb-tren{display:none}.mcnt{display:block;font-size:13px;color:var(--ink5);margin:4px 2px 8px}.tbar.tbar-gon{margin-top:4px}}
/* thanh đáy máy tính hẹp: phần chữ co lại (cắt "…"), nút không đè lên chữ */
@media (min-width:980px){.dinfo{flex:0 1 auto;overflow:hidden}.drow{min-width:0;flex:none}.dock .msg{min-width:60px}.dock #dmain,.dact{flex:none}}
@media (min-width:980px) and (max-width:1280px){.dock .msg{display:none}.role{max-width:200px;overflow:hidden;text-overflow:ellipsis}}
/* thẻ số gọn — ưu tiên bảng (03/12/2026) */
.kpi{padding:9px 14px;border-radius:14px}.kpi b{font-size:21px;line-height:1.15;margin-top:1px}.kpi .s{font-size:11.5px}.g4,.g3{gap:10px}
/* mã / ID có nút sao chép (08/12/2026) */
.ma{display:inline-flex;align-items:center;gap:2px;max-width:100%}
.cpy{border:0;background:none;width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;color:var(--ink4);font-size:12px;padding:0;flex:none;opacity:.35;cursor:pointer}
.cpy:hover{background:rgba(0,0,0,.06);opacity:1}.cpy.ok{color:var(--teal-600);opacity:1}
.tbl tbody tr:hover .cpy,.box .cpy,.mcard .cpy,.top-cpy{opacity:1}
@media (max-width:979px){.cpy{opacity:1;width:26px;height:26px}}
.ctg{display:inline-block;font-size:11px;font-weight:650;padding:1px 7px;border-radius:6px;background:var(--brand-soft);color:var(--brand-dk)}
.o-gon{display:inline-block;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}
.chip.qchip{background:var(--brand-soft);color:var(--brand-dk)}
/* mốc bỏ qua: viền đứt nét, nền xám */
.st.skip .dot{border-style:dashed;background:#f2f2f5;color:var(--ink4)}
.st.skip::before{background:repeating-linear-gradient(90deg,#c7c7cc 0 5px,transparent 5px 9px)}
.st.skip .nm{color:var(--ink4)}
.st .gap{color:var(--ink4)}
/* tìm nhanh toàn hệ thống */
.srch .qs{display:none;position:absolute;top:calc(100% + 6px);right:0;width:380px;max-height:420px;overflow:auto;z-index:60;background:rgba(255,255,255,.97);-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);border-radius:14px;box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 18px 44px rgba(0,0,0,.14);padding:6px}
.srch .qs.open{display:block}
.qs .qg{font-size:10.5px;font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--ink4);padding:8px 10px 4px}
.qs .qi{display:flex;flex-direction:column;align-items:flex-start;width:100%;border:0;background:none;text-align:left;padding:7px 10px;border-radius:9px;font-size:13px}
.qs .qi:hover{background:var(--brand-soft)}.qs .qi span{font-size:12px;color:var(--ink5)}
@media (max-width:979px){.srch .qs{width:auto;left:0}}
.lst2{display:flex;flex-direction:column;gap:2px;background:var(--s100);border-radius:10px;padding:6px 8px;max-height:200px;overflow:auto}
.lst2 label{display:flex;gap:8px;align-items:center;padding:4px 2px;font-size:13.5px}
.lst2 input{accent-color:var(--brand-h)}
"""

# ---------- JS ----------
ten = lambda s: re.sub(r"\bTS\[", "TSx[", s)  # demo EO gọi trạng thái bảng là TS — CCDC dùng TS cho mảng tài sản
js = (HERE / "ccdc-demo.js").read_text(encoding="utf-8")
logo = "data:image/png;base64," + base64.b64encode((REPO / "frontend/public/icon-192.png").read_bytes()).decode()
js = (js.replace("@@ENGINE_TABLE@@", ten(line(602, 658)))
        .replace("@@ENGINE_STRIP@@", ten(line(663, 667))
                 # CCDC: mốc trạng thái có mã = tên (vd "Trong kho") -> không lặp "Trong kho · Trong kho"
                 .replace("${d.k} · ${d.l}", "${d.k===d.l?d.l:d.k+' · '+d.l}")
                 .replace("${sel} · ${(defs.find(d=>d.k===sel)||{}).l}", "${(defs.find(d=>d.k===sel)||{}).l||sel}"))
        .replace("@@ENGINE_SHEET@@", ten(line(917, 925)))
        .replace("@@ENGINE_CHART@@", ten(line(993, 996)))
        .replace("@@LOGO@@", logo))
if re.search(r"@@[A-Z_]+@@", js):
    sys.exit("Còn dấu @@ chưa thay")

html = f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Demo giao diện Apple · Quản lý CCDC 3T (khung 3 cột)</title>
<style>
{css}
</style>
</head>
<body>
<div class="app" id="app">
  <div class="mbar">
    <img class="logo" src="{logo}" alt="CCDC 3T">
    <b id="mtitle">CCDC 3T</b>
    <button class="ib" id="mmenu" aria-label="Chuyển mục"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg><span class="bd" id="mbd"></span></button>
    <span class="av">NH</span>
  </div>
  <nav class="nav" id="nav" aria-label="Menu chính"></nav>
  <aside class="side" id="side"></aside>
  <main class="main" id="main">
    <header class="top" id="top"></header>
    <div class="scroll" id="scroll"></div>
    <div class="dock hide" id="dock"></div>
  </main>
</div>
<div class="scrim" id="scrim"></div>
<div class="sheet" id="msheet" role="dialog" aria-label="Chuyển mục"><div class="grab"></div><h5>Chuyển mục</h5><div class="mgrid" id="mgrid"></div></div>
<div class="sheet" id="asheet" role="dialog" aria-label="Thao tác khác"><div class="grab"></div><h5 id="ash"></h5><div class="alist" id="alist"></div></div>
<div class="rsheet" id="rsheet" role="dialog" aria-label="Xem nhanh"></div>
<div class="pop" id="pop" role="dialog" aria-label="Bộ lọc cột"></div>
<div class="tipbox" id="tip"></div>
<div class="toast" id="toast"></div>
<script>
{js}
</script>
</body>
</html>
"""
OUT.write_text(html, encoding="utf-8")
print("Đã ghi", OUT, f"({len(html)//1024} KB)")
