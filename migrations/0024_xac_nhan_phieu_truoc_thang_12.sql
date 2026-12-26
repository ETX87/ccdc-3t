-- 0024 (SUA DU LIEU, 3TNV-2601316 / TDH-062): chu he thong 26/12/2026 "cac tai san, ccdc truoc thang 12 cho auto xac nhan".
-- Phieu cap phat tieu hao cho nhan vien lap TRUOC 01/12/2026 con cho xac nhan -> danh dau da xac nhan.
--   - KHONG doi ton kho (v_ton_kho khong dung da_xac_nhan), khong doi so luong / gia tri / nguoi nhan.
--   - KHONG dung phieu chuyen kho 'Dang chuyen' (xac nhan se cong ton kho nhan) va phieu tu 01/12 tro di.
--   - Moi phieu co 1 dong nhat ky ghi ro la he thong tu xac nhan, KHONG phai nhan vien bam. Hoan tac: loc theo ghi_chu do.
-- Tai san co dinh (phieu_giao_nhan): khong con phieu nao truoc 01/12 cho xac nhan, van ghi lenh de du pham vi.
INSERT INTO phieu_chuyen_kho_log (phieu_id, trang_thai, nguoi_xu_ly, ngay_xu_ly, ghi_chu)
SELECT id, 'Da giao', 'nhap-du-lieu-cu@he-thong.local', datetime('now', '+7 hours'),
       'Đơn cũ trên hệ thống, tự xác nhận auto'
FROM phieu_chuyen_kho
WHERE loai = 'Cap phat NV' AND trang_thai = 'Da giao' AND da_xac_nhan = 0 AND created_at < '2026-12-01';

UPDATE phieu_chuyen_kho SET da_xac_nhan = 1, xac_nhan_luc = datetime('now', '+7 hours'), updated_at = datetime('now', '+7 hours')
WHERE loai = 'Cap phat NV' AND trang_thai = 'Da giao' AND da_xac_nhan = 0 AND created_at < '2026-12-01';

UPDATE phieu_giao_nhan SET da_xac_nhan = 1, xac_nhan_luc = datetime('now', '+7 hours'), nguoi_xac_nhan = 'nhap-du-lieu-cu@he-thong.local'
WHERE loai_phieu IN ('Cap phat', 'Dieu chuyen') AND da_xac_nhan = 0 AND trang_thai_duyet IS NULL AND ngay_lap < '2026-12-01';
