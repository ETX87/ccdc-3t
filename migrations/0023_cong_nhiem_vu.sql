-- 0023: Day "Viec can lam" len App Nhiem vu eOffice (Cong nhiem vu) - viec 3TNV-2601316, BRD ban 3 (24/12/2026).
-- Chi them bang moi + 1 chi muc, khong dung toi du lieu cu. Khoa cong nam o secret TASK_FEED_KEY, KHONG luu o day.

CREATE TABLE cong_nhiem_vu (
    id          INTEGER PRIMARY KEY CHECK (id = 1),
    bat         INTEGER NOT NULL DEFAULT 0 CHECK (bat IN (0, 1)),
    nguoi_bat   TEXT,
    luc_bat     TEXT,
    -- anh chup viec cua lan gui THANH CONG gan nhat (JSON [{email, items}]) - de biet ai het viec va viec nao them / go
    anh_chup    TEXT
);
INSERT INTO cong_nhiem_vu (id, bat) VALUES (1, 0);

CREATE TABLE cong_nhiem_vu_log (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    luc         TEXT NOT NULL,
    kieu        TEXT NOT NULL,   -- 'Dinh ky' | 'Su kien' | 'Day tay' | 'Bat' | 'Tat' | 'Thu khoa'
    phieu       TEXT,
    so_nguoi    INTEGER,
    so_viec     INTEGER,
    them        INTEGER,
    go          INTEGER,
    viec_moi    INTEGER,
    khong_ro    INTEGER,
    ok          INTEGER NOT NULL,
    loi         TEXT,
    nguoi_bam   TEXT
);

-- Phieu cap phat tieu hao cho nhan vien xac nhan: tranh quet ca ~12 nghin phieu 'Da giao' moi lan gom viec.
CREATE INDEX idx_pck_cho_nv_xac_nhan ON phieu_chuyen_kho(den_nhan_vien_id)
    WHERE loai = 'Cap phat NV' AND trang_thai = 'Da giao' AND da_xac_nhan = 0;
