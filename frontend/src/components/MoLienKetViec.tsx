import { useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { congTyDangChon, setCongTy } from "../lib/congTy";
import { useNav } from "../lib/navigation";
import { xemLienKet, xoaLienKet } from "../lib/lienKetViec";
import { useChiTiet } from "./ChiTiet";

/** Mo dung phieu khi vao app tu App Nhiem vu eOffice (lib/lienKetViec.ts). Dang loc cong ty khac -> doi sang cong ty cua phieu truoc. */
export function MoLienKetViec() {
  const auth = useAuth();
  const { moPhieu } = useChiTiet();
  const { navigate } = useNav();
  const user = auth.status === "authenticated" ? auth.user : null;
  useEffect(() => {
    if (!user) return;
    // sau effect khoi tao lich su trinh duyet cua App (replaceState) - neu khong buoc Back bi ghi de
    const h = window.setTimeout(() => {
      const v = xemLienKet();
      if (!v) return;
      if (v.ct && congTyDangChon && congTyDangChon !== v.ct && user.cong_ty.some((c) => String(c.id) === v.ct)) {
        setCongTy(v.ct); // luu + tai lai trang; lien ket con trong sessionStorage nen se mo o lan tai sau
        return;
      }
      xoaLienKet();
      if (v.loai === "hong") navigate("tai-san", { trang_thai: "Hong" });
      else if (v.loai === "kiem_ke") navigate("kiem-ke", { dot: v.id });
      else moPhieu(v.loai, v.id);
    }, 0);
    return () => window.clearTimeout(h);
  }, [user, moPhieu, navigate]);
  return null;
}
