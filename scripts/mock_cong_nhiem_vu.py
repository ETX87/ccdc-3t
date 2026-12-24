# Cong nhiem vu eOffice GIA LAP cho dev (3TNV-2601316) - port 8798, giu viec trong bo nho, KHONG goi ra ngoai.
#   python -X utf8 scripts/mock_cong_nhiem_vu.py
# GET /  -> {lan, giu:{email:[items]}, moi}   ·   GET /loi?ma=401|500|0 -> dat ma loi tra ve cho cac lan POST sau
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

KHOA = 'dev-mock-task-feed-key'
S = {'giu': {}, 'lan': 0, 'loi': 0, 'cuoi': None}


class H(BaseHTTPRequestHandler):
    def tra(self, ma, j):
        b = json.dumps(j, ensure_ascii=False).encode()
        self.send_response(ma); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == '/loi':
            S['loi'] = int(parse_qs(u.query).get('ma', ['0'])[0])
        self.tra(200, S)

    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))))
        if S['loi']: return self.tra(S['loi'], {'ok': False})
        if self.headers.get('X-Api-Key') != KHOA or d.get('app') != 'ccdc': return self.tra(401, {'ok': False})
        if d.get('hanhDong') == 'thu': return self.tra(200, {'ok': True, 'app': 'ccdc', 'ten': 'Quản lý CCDC'})
        if not d.get('toanBo'): return self.tra(400, {'ok': False})
        cu = {(e, i['id']) for e, ds in S['giu'].items() for i in ds}
        S['giu'] = {n['email']: n['items'] for n in d['nguoi'] if n['items']}
        moi = {(e, i['id']) for e, ds in S['giu'].items() for i in ds} - cu
        S['lan'] += 1; S['cuoi'] = {'nguoi': len(d['nguoi']), 'rong': [n['email'] for n in d['nguoi'] if not n['items']]}
        self.tra(200, {'ok': True, 'nguoi': len(d['nguoi']), 'viecMoi': len(moi), 'khongRo': []})

    def log_message(self, *a): pass


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', 8798), H).serve_forever()
