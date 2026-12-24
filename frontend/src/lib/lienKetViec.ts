// Link mo dung viec tu App Nhiem vu eOffice (3TNV-2601316): /?viec=<loai>:<id>&ct=<cong ty>  (backend lib/congNhiemVu.ts sinh link).
//   chuyen_kho:<id> | giao_nhan:<id> | xu_ly:<id> -> popup phieu; kiem_ke:<id> -> dot kiem ke; hong -> danh muc TS loc "Hong".
// Doc 1 lan luc tai trang va cat vao sessionStorage de con nguyen sau khi dang nhap Google / tai lai trang vi doi cong ty.
const KEY = "ccdc_mo_viec";
const HAN_MS = 30 * 60_000;

export interface LienKetViec {
  loai: "chuyen_kho" | "giao_nhan" | "xu_ly" | "kiem_ke" | "hong";
  id: string;
  ct: string;
}

export function docLienKetTuUrl(): void {
  const q = new URLSearchParams(window.location.search);
  const m = /^(?:(chuyen_kho|giao_nhan|xu_ly|kiem_ke):([\w-]{1,80})|hong)$/.exec(q.get("viec") ?? "");
  if (!m) return;
  const v: LienKetViec = { loai: (m[1] as LienKetViec["loai"]) ?? "hong", id: m[2] ?? "", ct: /^\d+$/.test(q.get("ct") ?? "") ? q.get("ct")! : "" };
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...v, luc: Date.now() }));
  } catch {
    /* trinh duyet chan luu: mo app binh thuong */
  }
}

export function xemLienKet(): LienKetViec | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as (LienKetViec & { luc: number }) | null;
    return v && Date.now() - v.luc < HAN_MS ? v : null;
  } catch {
    return null;
  }
}

export function xoaLienKet(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* bo qua */
  }
}
