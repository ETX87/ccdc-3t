# Thu vien chup man hinh huong dan su dung (Playwright + Chrome cai san), chay tren ban sao local
# (wrangler dev --persist-to state_hd, cong 8797). Anh luu vao anh/<ten>.png.
import os
from playwright.sync_api import sync_playwright, Page, Locator

BASE = 'http://localhost:8797'
ANH = 'F:/claude/QLBH 3T/.wrangler/huong_dan/anh/'
os.makedirs(ANH, exist_ok=True)

_pw = None
_browser = None


def mo_trinh_duyet():
    global _pw, _browser
    _pw = sync_playwright().start()
    _browser = _pw.chromium.launch(channel='chrome', args=['--lang=vi'])


def dong_trinh_duyet():
    _browser.close()
    _pw.stop()


def dang_nhap(email: str, w=1440, h=900) -> Page:
    ctx = _browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1.5, locale='vi-VN')
    pg = ctx.new_page()
    pg.goto(BASE + '/')
    pg.request.get(BASE + '/api/auth/dev-login?email=' + email, max_redirects=0)
    pg.goto(BASE + '/')
    cho(pg)
    return pg


def cho(pg: Page, ms=700):
    pg.wait_for_load_state('networkidle')
    pg.wait_for_timeout(ms)


# v1.013 khung 3 cot (giao dien Apple): cot 1 = nhom (nav.nav a[title]), cot 2 = muc (aside.side button.it span.l).
# Nhan cu trong kich ban -> (nhom, muc) moi.
_MENU = {
    ('Tài sản', 'Danh mục tài sản cố định'): ('Tài sản', 'Danh mục tài sản'),
    ('Điều chuyển', None): ('Tài sản', 'Cấp phát & điều chuyển'),
    ('Báo hỏng', None): ('Tài sản', 'Báo hỏng'),
    ('Thanh lý & tiêu hủy', None): ('Tài sản', 'Thanh lý & tiêu hủy'),
    ('Kiểm kê', None): ('Tài sản', 'Kiểm kê'),
    ('Kho & tồn', None): ('Kho', 'Kho & tồn'),
    ('Việc cần làm', None): ('Tổng quan', 'Việc cần làm'),
    ('Cảnh báo', None): ('Tổng quan', 'Cảnh báo'),
}


def menu(pg: Page, label: str, child: str | None = None):
    import re
    nhom, muc = _MENU.get((label, child)) or ((('Tiêu hao' if label == 'Cấp phát' else label), child) if child else (None, label))
    if pg.viewport_size and pg.viewport_size['width'] < 980:
        if nhom:
            if not pg.locator('.sheet.open .mgrid').count():
                pg.locator('.mbar .ib').first.click(); pg.wait_for_timeout(300)
            g = pg.locator('.sheet .mgrid a', has_text=nhom)
            if g.count(): g.first.click(); pg.wait_for_timeout(400)
            else: pg.keyboard.press('Escape')
    elif nhom:
        n = pg.locator(f'nav.nav a[title="{nhom}"]')
        if n.count() and n.first.is_visible():
            n.first.click(); pg.wait_for_timeout(300)
    it = pg.locator('aside.side button.it', has=pg.locator('span.l', has_text=re.compile('^' + re.escape(muc) + '$')))
    if not it.count():  # nhom chua dung -> do qua tung nhom
        for i in range(pg.locator('nav.nav a[title]').count()):
            pg.locator('nav.nav a[title]').nth(i).click(); pg.wait_for_timeout(250)
            if it.count(): break
    it.first.click()
    cho(pg)


def thanh_viec(pg: Page) -> Locator:
    """Thanh viec ghim day (nut tac dong chinh / phu)."""
    return pg.locator('.dock').last


def danh_dau(*locs: Locator):
    """Vien do quanh phan tu can chu y (chi tren anh chup)."""
    for l in locs:
        try:
            l.first.wait_for(state='visible', timeout=3000)
        except Exception:
            print('  (bo danh dau: khong thay phan tu)')
            continue
        l.first.evaluate("e => { e.dataset.hd = '1'; e.style.outline = '3px solid #E11D48'; e.style.outlineOffset = '3px'; e.style.borderRadius = e.style.borderRadius || '8px'; }")


def bo_danh_dau(pg: Page):
    pg.evaluate("document.querySelectorAll('[data-hd]').forEach(e => { e.style.outline = ''; e.style.outlineOffset = ''; delete e.dataset.hd; })")


def chup(pg: Page, ten: str, phan_tu: Locator | None = None, full=False):
    pg.wait_for_timeout(250)
    if phan_tu is not None:
        phan_tu.first.screenshot(path=ANH + ten + '.png')
    elif full:
        # khung 3 cot: noi dung cuon trong .scroll (khong phai trang) -> keo cao khung nhin theo noi dung roi chup
        vs = pg.viewport_size
        h = pg.evaluate("(()=>{const s=document.querySelector('.scroll');return s?s.scrollHeight+(innerHeight-s.clientHeight):document.body.scrollHeight})()")
        pg.set_viewport_size({'width': vs['width'], 'height': min(max(h, vs['height']), 3200)})
        pg.wait_for_timeout(400)
        pg.screenshot(path=ANH + ten + '.png')
        pg.set_viewport_size(vs)
    else:
        pg.screenshot(path=ANH + ten + '.png')
    bo_danh_dau(pg)
    print('chup', ten)


def modal(pg: Page) -> Locator:
    return pg.locator('.modal-box').last


def o(pg_or_loc, nhan: str) -> Locator:
    """O nhap trong field-group co nhan (label) bat dau bang `nhan`."""
    return pg_or_loc.locator(f"xpath=.//div[contains(@class,'field-group')][label[contains(@class,'field-label')][starts-with(normalize-space(.), '{nhan}')]]").first


def chon_search(loc: Locator, tu_khoa: str, pg: Page):
    """SearchSelect: go tu khoa roi bam dong dau tien goi y."""
    inp = loc.locator('input[type=text]').first
    inp.click()
    inp.fill(tu_khoa)
    pg.wait_for_timeout(400)
    inp.locator('xpath=following-sibling::div[1]').locator('div').filter(has_text=tu_khoa).first.click()
    pg.wait_for_timeout(200)


def chon(o_loc: Locator, nhan: str, pg: Page, gia_tri: bool = False):
    """v1.013: chon 1 lua chon trong o chon (select goc khi <= 5 muc, ChonLoc co tim kiem khi nhieu hon).
    nhan = 1 phan chu cua lua chon (ten kho da kem tien to cong ty "[3T] ..."); gia_tri=True -> nhan la value cua option."""
    sel = o_loc.locator('select')
    if sel.count():
        if gia_tri:
            sel.first.select_option(nhan)
        else:
            v = sel.first.evaluate("(s, n) => ([...s.options].find(o => o.text.includes(n)) || {}).value", nhan)
            sel.first.select_option(v)
        return
    o_loc.locator('button.chon-loc').first.click()
    pg.wait_for_timeout(250)
    bang = pg.locator('.chon-loc-bang').last
    if not gia_tri:
        bang.locator('input').first.fill(nhan)
        pg.wait_for_timeout(200)
    bang.locator('[role=option]', has_text=nhan).first.click()
    pg.wait_for_timeout(200)


def nut_viec(pg: Page, nhan: str) -> Locator:
    """v1.013: nut tren thanh viec day (chinh / phu) co chua chu `nhan`."""
    return pg.locator('.dock button', has_text=nhan).first


def bam_viec(pg: Page, nhan: str):
    """Bam nut tren thanh viec day; nut nam trong ⋯ (qua 3 nut phu) -> mo ⋯ roi bam trong tam truot."""
    b = pg.locator('.dock button', has_text=nhan)
    if b.count() and b.first.is_visible():
        b.first.click()
    else:
        pg.locator('.dock button', has_text='⋯').first.click()
        pg.wait_for_timeout(400)
        pg.locator('.rsheet.open button, .sheet.open button', has_text=nhan).first.click()
    pg.wait_for_timeout(500)


def loc_cot(pg: Page, cot: str, chu: str):
    """v1.013: loc 1 cot chu tren bang dung chung (nut pheu tieu de cot -> o tim -> Ap dung)."""
    pg.locator(f'button[aria-label="Lọc {cot}"]').first.click()
    pg.wait_for_timeout(300)
    pg.locator('.pop.open input.inp').first.fill(chu)
    pg.locator('.pop.open button', has_text='Áp dụng').first.click()
    cho(pg, 900)
