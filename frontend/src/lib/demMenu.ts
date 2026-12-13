import { api } from "../api/client";
import { homNayVN } from "./format";
import { laKhoTon } from "./nhan";
import { laQuanTri } from "./menu";
import type { AppUser } from "../types";

/**
 * v1.014 SO TONG XAM canh muc menu phu (demo sep duyet). Luat chu he thong: "so tren menu = cung nguon + cung pham vi voi danh sach khi bam vao"
 * -> moi so goi DUNG API cua man do voi DUNG bo loc mac dinh cua man (vd phieu tieu hao / giao nhan = thang nay, bao hong / thanh ly = nam nay,
 * ton kho = "Con hang / Ton am / Dang ve"). Doi bo loc mac dinh cua man nao thi sua ham dem tuong ung o day.
 * Chi dem cac muc cua nhom menu dang mo (AppShell), dem lai khi co thay doi du lieu.
 */
type DemFn = (u: AppUser) => Promise<number | null>;

const thang = () => homNayVN().slice(0, 7);
const nam = () => homNayVN().slice(0, 4);
const cuoiThang = (th: string) => {
  const [y, m] = th.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
};
const tong = async (url: string) => (await api.get<{ total: number }>(url)).total;
const dong = async <R,>(url: string) => (await api.get<{ rows: R[] }>(url)).rows;

export const DEM_MENU: Record<string, DemFn> = {
  // Danh muc tai san: tai ca /ccdc khong loc
  "tai-san": async () => tong("/ccdc?page=1"),
  // Tai san cua toi: tab mac dinh "Tai san co dinh" = /ccdc?nguoi_dang_giu=<ma NV>
  "ca-nhan": async (u) => (u.ma_nv ? tong(`/ccdc?nguoi_dang_giu=${encodeURIComponent(u.ma_nv)}&page=1`) : null),
  // Nhom cua toi: bang thanh vien = ban than + cap duoi truc tiep
  nhom: async (u) => (await dong("/nhan-vien/cap-duoi?kem_nghi=1")).length + (u.ma_nv ? 1 : 0),
  // Cap phat & dieu chuyen TSCD: mac dinh loc ngay lap trong thang nay
  "giao-nhan": async () => (await dong<{ ngay_lap: string }>("/phieu-giao-nhan")).filter((p) => p.ngay_lap?.startsWith(thang())).length,
  // Bao hong / Thanh ly & tieu huy: mac dinh loc ngay de xuat trong nam nay
  "bao-hong": async () => (await dong<{ ngay_de_xuat: string }>("/phieu-xu-ly-ts?loai=Bao%20hong")).filter((p) => p.ngay_de_xuat?.startsWith(nam())).length,
  "thanh-ly": async () =>
    (await dong<{ ngay_de_xuat: string }>("/phieu-xu-ly-ts?loai=Thanh%20ly,Tieu%20huy")).filter((p) => p.ngay_de_xuat?.startsWith(nam())).length,
  // Phieu tieu hao: mac dinh loc ngay lap trong thang nay (dem o server)
  "phieu-tieu-hao": async () => tong(`/phieu-chuyen-kho?tu_ngay=${thang()}-01&den_ngay=${cuoiThang(thang())}&page=1`),
  // Ton kho tieu hao: kho mac dinh (1 kho cua thu kho neu khong xem toan bo) + loc "Con hang / Ton am / Dang chuyen den"
  "ton-kho": async (u) => {
    const toanBo = laQuanTri(u) || !!u.xem_ton;
    const myKho = u.kho_phu_trach.filter(laKhoTon);
    const khoId = !toanBo && myKho.length === 1 ? String(myKho[0].id) : "";
    const rs = await dong<{ ton: number; so_kho_am?: number; dang_chuyen_den?: number }>(`/bao-cao/ton-kho${khoId ? `?kho_id=${khoId}` : ""}`);
    return rs.filter((r) => r.ton !== 0 || (!khoId && (r.so_kho_am ?? 0) > 0) || (r.dang_chuyen_den ?? 0) > 0).length;
  },
  "danh-muc-vt": async () => (await dong("/vt-tieu-hao?kem_ton=1")).length,
  // Nhan vien: mac dinh "Dang lam viec", tab Tat ca (dem o server)
  "nhan-vien": async () => tong("/nhan-vien?trang_thai=&page=1"),
  "cong-ty": async () => (await dong("/cong-ty")).length,
};
