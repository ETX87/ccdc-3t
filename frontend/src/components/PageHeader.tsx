import { t } from "../lib/i18n";
import type { ReactNode } from "react";
import { RotateCw } from "lucide-react";
import { fmtNgayGio } from "../lib/format";
import { useThanhTren } from "../gd/ThanhTren";

/** Lay chu tu tieu de ReactNode (chuoi / mang chuoi) de dua len thanh tren. */
function chuCua(n: ReactNode): string | undefined {
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) {
    const s = n.map(chuCua).filter(Boolean).join("");
    return s || undefined;
  }
  return undefined;
}

// Tang 1 cua moi man hinh. Khung 3 cot Apple (v1.011): TIEU DE + nut Quay lai dua len THANH TREN (useThanhTren);
// o day chi con hang bo loc + nut tac vu + "Cap nhat luc" (giai doan sau chuyen nut tac vu xuong thanh viec day).
export function PageHeader({
  title,
  filters,
  actions,
  capNhatLuc,
  onRefresh,
  dangTai,
}: {
  title: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  capNhatLuc?: string | null;
  onRefresh?: () => void;
  dangTai?: boolean;
}) {
  const chu = chuCua(title);
  useThanhTren({ tieuDe: chu }, [chu]);
  const hienTieuDe = !chu; // tieu de khong phai chu thuan (vd co nut / huy hieu) thi giu trong trang
  if (!hienTieuDe && !filters && !actions && !onRefresh) return null;
  return (
    <div className="dashboard-header">
      <div className="dashboard-title-group">
        {hienTieuDe && <h1 className="dashboard-title">{title}</h1>}
        {filters}
      </div>
      <div className="header-actions">
        {actions}
        {onRefresh && (
          <button type="button" className="header-refresh-info" onClick={onRefresh} disabled={dangTai} title={t("Tải lại dữ liệu")}>
            <RotateCw size={13} className={`refresh-icon ${dangTai ? "spin" : ""}`} />
            <span>{capNhatLuc ? t("Cập nhật lúc {x}", { x: fmtNgayGio(capNhatLuc).split(" ").reverse().join(" ") }) : t("Tải lại")}</span>
          </button>
        )}
      </div>
    </div>
  );
}
