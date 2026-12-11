# v1.013 (GD5 chup lai anh huong dan theo giao dien Apple): dung ban sao local state_hd tu ban sao production moi nhat
# (state_p1018 cua dev, da o migration moi nhat) + tai khoan / nhan vien dao tao. Chay khi worker ccdc-huong-dan DANG TAT.
#   python -X utf8 scripts/huong_dan/nap_dao_tao.py
# Chi ghi vao ban sao local (.wrangler/state_hd) - khong dung toi D1 that.
import sqlite3, glob

GOC = 'F:/claude/QLBH 3T/'
src = [x for x in glob.glob(GOC + 'CCDC 3T/.wrangler/state_p1018/v3/d1/miniflare-D1DatabaseObject/*.sqlite') if 'metadata' not in x][0]
dst = [x for x in glob.glob(GOC + '.wrangler/state_hd/v3/d1/miniflare-D1DatabaseObject/*.sqlite') if 'metadata' not in x][0]
s = sqlite3.connect(src)
d = sqlite3.connect(dst)
s.backup(d)
s.close()
NOW = "datetime('now','+7 hours')"
U = [
    ('hcns@test.local', 'Nguyễn Thị HCNS (đào tạo)', 'HCNS'),
    ('kt@test.local', 'Trần Văn Kế Toán (đào tạo)', 'Ke toan'),
    ('admin@test.local', 'Admin (đào tạo)', 'Admin'),
    ('nv@test.local', 'Lê Văn Nhân Viên (đào tạo)', None),
]
d.executemany(f"INSERT OR REPLACE INTO users (email,ten,vai_tro,trang_thai_duyet,created_at,updated_at) VALUES (?,?,?,'Da duyet',{NOW},{NOW})", U)
d.execute(f"""INSERT OR REPLACE INTO nhan_vien (ma_nv,ten_nv,bo_phan,chuc_vu,email_dang_nhap,dang_lam_viec,cong_ty_id,created_at,updated_at)
              VALUES ('DT-NV01','Lê Văn Nhân Viên (đào tạo)','Phòng Kỹ thuật','Kỹ thuật viên','nv@test.local',1,1,{NOW},{NOW})""")
d.execute(f"INSERT OR IGNORE INTO nhan_vien_cong_ty (ma_nv,cong_ty_id,created_at) VALUES ('DT-NV01',1,{NOW})")
# tai khoan dao tao chi thuoc cong ty 3T (form mac dinh 3T, ma TS3T-... nhu tai lieu cu)
d.executemany(f"INSERT OR IGNORE INTO user_cong_ty (email,cong_ty_id,created_at) VALUES (?,1,{NOW})", [(u[0],) for u in U])
d.commit()
print('migration', d.execute('select name from d1_migrations order by id desc limit 1').fetchone(),
      'ts', d.execute('select count(*) from ccdc').fetchone(), 'nv', d.execute("select ma_nv,ten_nv from nhan_vien where ma_nv like 'DT-%'").fetchall())
