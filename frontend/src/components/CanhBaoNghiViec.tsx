import { t } from "../lib/i18n";
import { AlertTriangle } from "lucide-react";

/**
 * v1.015 CANH BAO nhan vien DA NGHI VIEC duoc chon trong phieu xuat / nhap tai san (chu he thong 13/12/2026: "nhan vien da nghi van con phai
 * lam ho so ban giao + can doi tai san nen van phai hien trong danh sach xuat nhap tai san, chi can them 1 canh bao ... de nhac nguoi thao tac").
 * Khong chan thao tac - chi nhac. vaiTro: "giu" = nguoi dang giu (thu hoi / dieu chuyen di), "nhan" = nguoi nhan (cap phat / dieu chuyen den).
 */
export function CanhBaoNghiViec({ nv, vaiTro = "giu" }: { nv?: { ten_nv: string; dang_lam_viec?: number | null } | null; vaiTro?: "giu" | "nhan" }) {
  if (!nv || nv.dang_lam_viec !== 0) return null;
  return (
    <div className="alert alert-warning canh-bao-nghi" role="alert" style={{ marginTop: 6, display: "flex", gap: 8, alignItems: "flex-start" }}>
      <AlertTriangle size={15} style={{ flex: "none", marginTop: 1 }} />
      <span>
        <b>{t("Nhân viên đã nghỉ việc.")}</b>{" "}
        {vaiTro === "nhan"
          ? t("Kiểm tra lại trước khi giao thêm tài sản / vật tư cho người đã nghỉ.")
          : t("Dùng để thu hồi / bàn giao tài sản người này còn giữ — nhớ đối chiếu hồ sơ bàn giao.")}
      </span>
    </div>
  );
}
