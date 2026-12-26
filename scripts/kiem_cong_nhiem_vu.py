# Kiem viec gui sang cong gia lap == man "Viec can lam" cua TUNG tai khoan (3TNV-2601316). Chi chay voi worker LOCAL + cong gia lap.
#   python -X utf8 scripts/kiem_cong_nhiem_vu.py <file.sqlite> [http://localhost:8794]
# Khac co y duoc tinh san: phieu truoc 01/12/2026 khong gui; Admin khong nhan viec theo vai; "hong" tach theo cong ty.
import sys, json, time, sqlite3, re, urllib.request, urllib.parse, http.cookiejar
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
F, B = sys.argv[1], (sys.argv[2:] or ['http://localhost:8794'])[0]
db = sqlite3.connect(f'file:{F}?mode=ro', uri=True)
class KhongChuyen(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a): return None
def phien(email):
    o = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar(policy=http.cookiejar.DefaultCookiePolicy(secure_protocols=('https', 'http')))), KhongChuyen)
    try: o.open(f'{B}/api/auth/dev-login?email=' + urllib.parse.quote(email), timeout=30)
    except urllib.error.HTTPError as e:
        if e.code != 302: raise
    return lambda p, d=None: json.load(o.open(urllib.request.Request(B + p, data=None if d is None else json.dumps(d).encode(), headers={'Content-Type': 'application/json'}), timeout=60))
vai = dict(db.execute("SELECT email, vai_tro FROM users WHERE trang_thai_duyet='Da duyet' AND bi_khoa=0"))
giu = {e: {(i['id'], bool(i.get('khan'))) for i in ds} for e, ds in json.load(urllib.request.urlopen('http://127.0.0.1:8798/'))['giu'].items()}
# nguoi can so: co viec tren cong, co vai, thu kho, chu kho, nguoi co phieu cho; + mau nguoi khac
ds = {e for e in vai if vai[e] or e.lower() in giu}
ds |= {r[0] for r in db.execute("SELECT email FROM kho_thu_kho UNION SELECT n.email_dang_nhap FROM kho k JOIN nhan_vien n ON n.ma_nv=k.nhan_vien_id UNION SELECT n.email_dang_nhap FROM phieu_chuyen_kho p JOIN nhan_vien n ON n.ma_nv=p.den_nhan_vien_id WHERE p.loai='Cap phat NV' AND p.trang_thai='Da giao' AND p.da_xac_nhan=0")} & set(vai)
ds |= set(sorted(vai)[::40])
loai, sai, bo, chua = Counter(), [], 0, 0
# uu tien: co vai tro / co viec khac loai cap phat tieu hao -> roi moi den mau con lai, trong HAN giay
HAN, bat_dau = 50, time.time()
uu = lambda e: 0 if vai[e] or any(not x.startswith('cp_nv') for x, _ in giu.get(e.lower(), ())) else 1
def so(e):
    if time.time() - bat_dau > HAN: return e, None
    rows = phien(e)('/api/dashboard/viec-can-lam')['rows']
    return e, {(r['key'], r['qua_han']) for r in rows if r['hanh_dong'] == 'xu_ly_hong' or r['thoi_gian'] >= '2026-12-01'}
with ThreadPoolExecutor(6) as p:
    for e, app in p.map(so, sorted(ds, key=lambda e: (uu(e), e))):
        if app is None: chua += 1; continue
        g = giu.get(e.lower(), set())
        gc = {(re.sub(r'^hong:\d+$', 'hong', x), k) for x, k in g}
        loai.update(x.split(':')[0] for x, _ in g)
        thieu, du = app - gc, gc - app
        if vai[e] == 'Admin':  # chi duoc THIEU viec theo vai, khong bao gio duoc DU
            bo += len(thieu); thieu = set()
        if thieu or du: sai.append((e, vai[e], sorted(thieu)[:4], sorted(du)[:4]))
print('tai khoan da so:', len(ds) - chua, '/', len(ds), '| loai viec:', dict(loai), '| Admin bo qua:', bo)
print('LECH:', len(sai), *sai[:10], sep='\n')
sys.exit(bool(sai))
