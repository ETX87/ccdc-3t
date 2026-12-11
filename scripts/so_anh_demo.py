# GD5 giao dien Apple: chup cap demo | app tung man (theo menu) o 1440 va 390, do % lech vung KHUNG
# (cot 1 + cot 2 + thanh tren tren may tinh; thanh teal tren dien thoai) va ghep anh de xem bang mat.
#   python -I -X utf8 scripts/so_anh_demo.py [goc_app=http://localhost:5178]
# Ra: F:/claude/QLBH 3T/.wrangler/doi_chieu/{demo,app,ghep}/  (ngoai repo - anh co du lieu that)
import sys, json, pathlib, re, unicodedata
from PIL import Image, ImageChops, ImageDraw
from playwright.sync_api import sync_playwright

GOC = pathlib.Path(__file__).resolve().parents[1]
DEMO = (GOC / 'docs' / 'demo-apple' / 'demo-ccdc-apple.html').as_uri()
APP = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://localhost:5178')
RA = pathlib.Path('F:/claude/QLBH 3T/.wrangler/doi_chieu')
for d in ('demo', 'app', 'ghep'):
    (RA / d).mkdir(parents=True, exist_ok=True)
KHO = [(1440, 900), (390, 844)]


def chuan(s):
    s = unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def lech(a, b, hop):
    a, b = a.crop(hop).convert('RGB'), b.crop(hop).convert('RGB')
    d = ImageChops.difference(a, b).point(lambda v: 255 if v > 24 else 0).convert('L')
    n = sum(1 for v in d.getdata() if v)
    return n / (d.width * d.height) * 100


def khung(w, h):
    return [(0, 0, 326, h), (326, 0, w, 68)] if w >= 980 else [(0, 0, w, 56)]


def ghep(p1, p2, ra, nhan):
    a, b = Image.open(p1), Image.open(p2)
    W = a.width + b.width + 12
    c = Image.new('RGB', (W, max(a.height, b.height) + 26), 'white')
    c.paste(a, (0, 26)); c.paste(b, (a.width + 12, 26))
    ImageDraw.Draw(c).text((6, 6), nhan, fill='black')
    c.save(ra)


kq = []
with sync_playwright() as p:
    br = p.chromium.launch(channel='chrome')
    for w, h in KHO:
        # --- demo: moi man theo SCR
        pg = br.new_page(viewport={'width': w, 'height': h}, reduced_motion='reduce')
        pg.goto(DEMO + '#tq'); pg.wait_for_timeout(500)
        man = pg.evaluate("Object.keys(SCR).map(k=>[k, typeof SCR[k].title==='function'?SCR[k].title():SCR[k].title])")
        demo = {}
        for k, ttl in man:
            try:
                pg.evaluate(f"SEED=7;go({json.dumps(k)})"); pg.wait_for_timeout(250)
            except Exception:
                continue  # man chi tiet can id
            try: pg.evaluate('closeAll()')
            except Exception: pass
            f = RA / 'demo' / f'{k}_{w}.png'; pg.screenshot(path=str(f))
            demo[chuan(ttl)] = (k, f)
        pg.close()
        # --- app: dang nhap DEV, bam lan luot muc menu
        ctx = br.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce', locale='vi-VN')
        pg = ctx.new_page()
        pg.goto(APP + '/'); pg.request.get(APP + '/api/auth/dev-login', max_redirects=0)
        pg.goto(APP + '/'); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(800)
        loi = []
        pg.on('pageerror', lambda e: loi.append(str(e)))
        if w >= 980:
            NAV = 'nav.nav a[role=button]:not(:last-child):not([title="Thông báo"]):not([title="Hướng dẫn"])'
            nhom = pg.locator(NAV).all()
            ds = []
            for i in range(len(nhom)):
                b = pg.locator(NAV).nth(i)
                if not b.is_visible(): continue
                b.click(); pg.wait_for_timeout(500)
                for j in range(pg.locator('aside.side button.it').count()):
                    t = (pg.locator('aside.side button.it').nth(j).inner_text() or '').strip()
                    if t and len(t) < 50: ds.append((i, j, t))
            seen = set()
            for i, j, t in ds:
                if (i, t) in seen: continue
                seen.add((i, t))
                pg.locator(NAV).nth(i).click(); pg.wait_for_timeout(300)
                bt = pg.locator('aside.side button.it').filter(has_text=t).first
                if not bt.count(): continue
                bt.click(); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(900)
                ttl = (pg.locator('header.top .ttl').first.inner_text() if pg.locator('header.top .ttl').count() else t).strip()
                f = RA / 'app' / f'{chuan(t).replace(" ", "-")}_{w}.png'; pg.screenshot(path=str(f))
                top = pg.evaluate("(()=>{const e=document.querySelector('header.top');return e?[Math.round(e.getBoundingClientRect().height),e.scrollWidth>e.clientWidth]:null})()")
                tran = pg.evaluate('document.documentElement.scrollWidth > innerWidth')
                d = demo.get(chuan(ttl)) or demo.get(chuan(t))
                pct = None
                if d:
                    A, B = Image.open(d[1]), Image.open(f)
                    pct = round(sum(lech(A, B, hp) for hp in khung(w, h)) / len(khung(w, h)), 1)
                    ghep(d[1], f, RA / 'ghep' / f'{d[0]}_{w}.png', f'{d[0]} demo | app "{t}" | khung lech {pct}%')
                kq.append({'rong': w, 'menu': t, 'tieu_de': ttl, 'demo': d[0] if d else None, 'khung_lech_%': pct, 'thanh_tren': top, 'tran_ngang': tran})
        else:
            f = RA / 'app' / f'tong-quan_{w}.png'; pg.screenshot(path=str(f))
            d = demo.get(chuan('Tổng quan'))
            if d: ghep(d[1], f, RA / 'ghep' / f'tq_{w}.png', 'tq demo | app (dien thoai)')
            kq.append({'rong': w, 'menu': 'Tổng quan', 'tran_ngang': pg.evaluate('document.documentElement.scrollWidth > innerWidth')})
        if loi: kq.append({'rong': w, 'loi_js': loi[:5]})
        ctx.close()
    br.close()
(RA / 'ket_qua.json').write_text(json.dumps(kq, ensure_ascii=False, indent=1), encoding='utf-8')
for r in kq: print(r)
