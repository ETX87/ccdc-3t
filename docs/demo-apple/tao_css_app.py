# Sinh frontend/src/gd/demo.css (CCDC, tu demo da duoc sep duyet 11/12/2026) tu <style> cua demo (CHEP NGUYEN gia tri, chi them pham vi):
#  - khung (cot 1/2/3, thanh tren, thanh viec, tam truot, popover...) -> ".gd X"   (.gd = goc AppShell)
#  - thanh phan (the, nut, bang, KPI, bieu do...)                      -> ".gd-p X" (.gd-p = trang / vung da chuyen giao dien moi)
#  - :root giu nguyen ; html/body -> html:has(.gd) ; @keyframes giu nguyen.
import re, pathlib
HERE = pathlib.Path(__file__).resolve().parent
d = (HERE / 'demo-ccdc-apple.html').read_text(encoding='utf-8')
css = d[d.index('<style>') + 7:d.index('</style>')]
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
KHUNG = {'app', 'nav', 'logo', 'av', 'side', 'shd', 'icb', 'main', 'top', 'ttl', 'tabs', 'srch', 'fbtn', 'rl', 'sbtn', 'mbar', 'more',
         'scroll', 'dock', 'dinfo', 'drow', 'stepp', 'role', 'dact', 'scrim', 'rsheet', 'xb', 'sheet', 'grab', 'mgrid', 'alist', 'ib',
         'tipbox', 'toast', 'pop', 'c2t', 'qs', 'tb-tren', 'tb-noi', 'top-cpy'}

def pham_vi(sel):
    s = sel.strip()
    if not s: return s
    if s == ':root': return ':root'  # bien mau cua demo dung toan cuc (body nam ngoai .gd)
    if s == '*': return s
    if s in ('html', 'body'): return 'html:has(.gd)' + ('' if s == 'html' else ' body')
    if s in ('button', 'input', 'select', 'textarea'): return '.gd ' + s
    # bo "button." truoc .it de dung duoc ca <a class="it"> (Link)
    s = s.replace('button.it', '.it')
    m = re.match(r'[a-z]*\.([a-zA-Z][\w-]*)', s)
    dau = m.group(1) if m else ''
    if dau in ('cpy', 'ma', 'ctg'): return ':is(.gd .top,.gd-p) ' + s
    if dau == 'n': return ':is(.gd .side,.gd .pop,.gd-p) ' + s
    if dau in ('tnum', 'muted', 'hide'): return '.gd ' + s
    return ('.gd ' if dau in KHUNG else '.gd-p ') + s

out = []
def xu_ly(khoi, thut=''):
    i = 0
    while i < len(khoi):
        j = khoi.find('{', i)
        if j < 0: break
        dau = khoi[i:j].strip()
        if dau.startswith('@media') or dau.startswith('@supports'):
            # tim ngoac dong khop
            sau, k = 1, j + 1
            while sau:
                sau += {'{': 1, '}': -1}.get(khoi[k], 0); k += 1
            out.append(f'{thut}{dau}{{'); xu_ly(khoi[j + 1:k - 1], thut + '  '); out.append(f'{thut}}}')
            i = k; continue
        if dau.startswith('@keyframes'):
            sau, k = 1, j + 1
            while sau:
                sau += {'{': 1, '}': -1}.get(khoi[k], 0); k += 1
            out.append(thut + khoi[i:k].strip()); i = k; continue
        k = khoi.find('}', j)
        than = khoi[j + 1:k].strip()
        sels = ','.join(pham_vi(x) for x in dau.split(','))
        out.append(f'{thut}{sels}{{{than}}}')
        i = k + 1

xu_ly(css)
ra = HERE.parent.parent / 'frontend' / 'src' / 'gd' / 'demo.css'
ra.parent.mkdir(exist_ok=True)
ra.write_text('/* TU SINH tu docs/demo-apple/demo-ccdc-apple.html boi docs/demo-apple/tao_css_app.py - KHONG SUA TAY.\n'
              '   Sua giao dien = sua demo (duoc duyet) roi chay lai script. Bo sung rieng cua app -> gd/bo-sung.css */\n'
              + '\n'.join(out) + '\n', encoding='utf-8')
print(ra, len(out), 'dong')
