import { t } from "../lib/i18n";
import { CanhBaoNghiViec } from "../components/CanhBaoNghiViec";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeftRight, Building2, ChevronDown, Clock, Download, FileSpreadsheet, PackagePlus, Plus, ShoppingCart, Tag, Truck } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { KpiCard, type XuHuong } from "../components/KpiCard";
import { SearchSelect } from "../components/SearchSelect";
import { StatusBadge } from "../components/StatusBadge";
import { useChiTiet } from "../components/ChiTiet";
import { ChonTep } from "../components/DinhKem";
import { taiLenTepCho, type TepCho } from "../lib/dinhKem";
import { PhanTrang, useTrangKhach } from "../components/PhanTrang";
import { useDuLieuChung } from "../lib/duLieuChung";
import { useNav } from "../lib/navigation";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { fmtGiaTriDong, fmtNgayGio, fmtSo, homNayVN } from "../lib/format";
import { LOAI_KHO, LOAI_PHIEU_CK, TRANG_THAI_CK, isHcns, laKhoPhatChung, laKhoTon, nvThuocCt, thongBaoLoi } from "../lib/nhan";
import type { LoaiKho } from "../types";
import { GhiChuO, KhoTag, LoaiChip, NgayCho, NguoiTag, soGioTu, TienTe } from "../components/NoiBat";
import { ChonLoc } from "../components/ChonLoc";
import { NhapExcelPhieuCk } from "../components/NhapExcelPhieuCk";
import { GoiYNvCongTyKhac, XacNhanNvKhacCongTy, type GoiY } from "../components/GoiYNvCongTyKhac";
import { BangDemo, type CotBang, type Loc, type SapXep } from "../gd/Bang";
import { useTimKiem } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";

interface KhoRow {
  id: number;
  ten_kho: string;
  loai: LoaiKho;
  nhan_vien_id: string | null;
  bat_tat: number;
  cong_ty_id: number;
  cong_ty_ma?: string;
}
interface VtRow {
  id: string;
  ten_vt: string;
  don_vi_tinh: string | null;
  don_gia_tham_khao: number | null;
  cong_ty_id: number;
}
interface NvRow {
  ma_nv: string;
  ten_nv: string;
  dang_lam_viec?: number;
  cong_ty_id?: number;
  cong_ty_ids?: number[];
}
interface PhieuRow {
  id: string;
  ma_phieu: string | null;
  loai: string;
  tu_kho_id: number;
  tu_kho_ten: string;
  tu_kho_loai?: string;
  den_kho_loai?: string | null;
  den_kho_id: number | null;
  den_kho_ten: string | null;
  den_nhan_vien_id: string | null;
  den_nhan_vien_ten: string | null;
  nguoi_nhan_ten_tu_do: string | null;
  nha_cung_cap: string | null;
  nguoi_lap: string;
  trang_thai: string;
  da_xac_nhan: number;
  ghi_chu: string | null;
  created_at: string;
  tom_tat: string | null;
  tong_tien: number | null;
  tong_sl: number | null;
  sl_giam?: number | null;
  so_dong?: number;
  dvt_chung: string | null;
}
interface ThongKe {
  thang: string;
  thang_truoc: string;
  theo_loai: { thang: string; loai: string; so_phieu: number; so_luong: number; gia_tri: number }[];
  cho_kt: number;
  cho_kt_gt: number;
  dang_chuyen: number;
  dang_chuyen_qua_han: number;
  cho_nv_xac_nhan: number;
}
type Loai = "Nhap mua" | "Chuyen kho" | "Cap phat NV";
interface Dong {
  vt_id: string;
  so_luong: string;
  don_gia: string;
}

// Dieu chinh ton = sua so ton NGAY TAI kho "Tu" (khong chuyen hang di dau) -> khong co ben nhan, ghi ro thay vi "-".
function denText(p: PhieuRow): string {
  if (p.loai === "Dieu chinh") return t("Tại chính kho này (không chuyển đi)");
  if (p.den_kho_ten) return p.den_kho_ten;
  if (p.den_nhan_vien_ten) return p.den_nhan_vien_ten;
  if (p.nguoi_nhan_ten_tu_do) return t("{nguoi_nhan_ten_tu_do} (ngoài danh bạ)", { nguoi_nhan_ten_tu_do: p.nguoi_nhan_ten_tu_do });
  return "-";
}
/** Tong so luong phieu: cung 1 DVT -> kem DVT; nhieu DVT -> chi tong + "n mat hang". Dieu chinh tach tang (+) / giam (-). */
function SoLuongPhieu({ p }: { p: PhieuRow }) {
  if (p.tong_sl == null) return <span className="muted">-</span>;
  const dvt = p.dvt_chung && <span className="nb-dvt">{p.dvt_chung}</span>;
  if (p.loai === "Dieu chinh")
    return (
      <div>
        {p.tong_sl > 0 && (
          <div className="nb-nhap">
            +{fmtSo(p.tong_sl, 2)}
            {dvt}
          </div>
        )}
        {(p.sl_giam ?? 0) > 0 && (
          <div className="nb-xuat">
            -{fmtSo(p.sl_giam ?? 0, 2)}
            {dvt}
          </div>
        )}
      </div>
    );
  return (
    <div>
      <span className="nb-so">
        {fmtSo(p.tong_sl, 2)}
        {dvt}
      </span>
      {(p.so_dong ?? 0) > 1 && <div className="muted small">{t("{n} mặt hàng", { n: p.so_dong })}</div>}
    </div>
  );
}
function denLabel(p: PhieuRow) {
  if (p.loai === "Dieu chinh") return <span className="muted small">{t("Tại chính kho này (không chuyển đi)")}</span>;
  if (p.den_kho_ten) return <KhoTag ten={p.den_kho_ten} loai={p.den_kho_loai} />;
  if (p.den_nhan_vien_ten) return <NguoiTag ten={p.den_nhan_vien_ten} ma={p.den_nhan_vien_id} />;
  if (p.nguoi_nhan_ten_tu_do) return <NguoiTag ten={t("{nguoi_nhan_ten_tu_do} (ngoài danh bạ)", { nguoi_nhan_ten_tu_do: p.nguoi_nhan_ten_tu_do })} />;
  return "-";
}
// Phieu con cho nguoi khac xu ly (tinh tuoi cho, quá 48h -> do).
const CK_DANG_CHO = new Set(["Cho ke toan duyet", "Dang chuyen", "Ke toan tu choi", "Bi tu choi"]);

// v1.012 bang kieu Excel loc PHIA SERVER (13k+ phieu): khoa cot -> tham so API /phieu-chuyen-kho (nhieu gia tri noi "|").
const nguoc = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k]));
const LOAI_NGUOC = nguoc(LOAI_PHIEU_CK);
const TT_NGUOC = nguoc(Object.fromEntries(Object.entries(TRANG_THAI_CK).map(([k, v]) => [k, v.label])));
const dauThang = (th: string) => `${th}-01`;
const cuoiThang = (th: string) => { const [y, m] = th.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
/** bo loc ban dau tu tham so dieu huong (link tu Tong quan / Viec can lam / menu co so do) - mac dinh thang nay */
function locTuParams(p: Record<string, string>): Loc {
  const F: Loc = {};
  if (p.loai && LOAI_PHIEU_CK[p.loai]) F.loai = [LOAI_PHIEU_CK[p.loai]];
  if (p.trang_thai && TRANG_THAI_CK[p.trang_thai]) F.trang_thai = [TRANG_THAI_CK[p.trang_thai].label];
  const th = p.thang ?? (p.trang_thai || p.loai ? "" : homNayVN().slice(0, 7));
  if (th) F.created_at = [dauThang(th), cuoiThang(th)];
  return F;
}
function qsTu(F: Loc, S: SapXep, q: string, them: Record<string, string>): string {
  const p = new URLSearchParams(Object.entries(them).filter(([, v]) => v));
  const ds = (k: string) => (Array.isArray(F[k]) ? (F[k] as string[]) : []);
  if (ds("loai").length) p.set("loai", ds("loai").map((x) => LOAI_NGUOC[x] ?? x).join("|"));
  if (ds("trang_thai").length) p.set("trang_thai", ds("trang_thai").map((x) => TT_NGUOC[x] ?? x).join("|"));
  if (ds("tu_kho_ten").length) p.set("tu_kho_ten", ds("tu_kho_ten").join("|"));
  const ngay = ds("created_at");
  if (ngay[0]) p.set("tu_ngay", ngay[0]);
  if (ngay[1]) p.set("den_ngay", ngay[1]);
  const chu = [q, ...["ma_phieu", "den", "tom_tat", "ghi_chu"].map((k) => (typeof F[k] === "string" ? (F[k] as string) : ""))].find((x) => x.trim());
  if (chu) p.set("q", chu.trim());
  if (S.k) { p.set("sap", S.k); p.set("chieu", S.d > 0 ? "asc" : "desc"); }
  return p.toString();
}

function xuHuong(nay: number, truoc: number): XuHuong {
  return { pct: truoc > 0 ? Math.round(((nay - truoc) / truoc) * 1000) / 10 : null, truoc };
}

// Phieu tieu hao: nhap mua (HCNS, KT duyet), chuyen kho (thu kho), cap phat NV. Chi tiet + duyet/nhan/tu
// choi dung popup chung (useChiTiet) - khong con prompt()/alert().
export function ChuyenKhoScreen({ tabs }: { tabs?: ReactNode }) {
  const auth = useAuth();
  const { params } = useNav();
  const { moPhieu } = useChiTiet();
  const { reload: reloadViec } = useDuLieuChung();
  const user = auth.status === "authenticated" ? auth.user : null;
  const myKho = useMemo(() => user?.kho_phu_trach ?? [], [user]);

  const [khoAll, setKhoAll] = useState<KhoRow[]>([]);
  const [khoDichAll, setKhoDichAll] = useState<KhoRow[]>([]);
  const [vts, setVts] = useState<VtRow[]>([]);
  const [nvs, setNvs] = useState<NvRow[]>([]);
  const [capDuoi, setCapDuoi] = useState<NvRow[]>([]);
  const [choNhan, setChoNhan] = useState<PhieuRow[]>([]);
  const [rows, setRows] = useState<PhieuRow[] | null>(null);
  const [thongKe, setThongKe] = useState<ThongKe | null>(null);
  // v1.012: bo loc bang (BangDemo che do server). locBd = bo loc ban dau (bam KPI / link) - doi key de dat lai bang.
  const [locBd, setLocBd] = useState<{ key: number; F: Loc }>(() => ({ key: 0, F: locTuParams(params) }));
  const [locDang, setLocDang] = useState<{ F: Loc; S: SapXep }>(() => ({ F: locBd.F, S: { k: null, d: 1 } }));
  const [vtId, setVtId] = useState(params.vt_id ?? "");
  const [khoId, setKhoId] = useState(params.kho_id ?? "");
  const qTren = useTimKiem();
  const datLoc = (F: Loc) => { setLocBd((x) => ({ key: x.key + 1, F })); setLocDang({ F, S: { k: null, d: 1 } }); setTrang(1); };
  const thangKpi = (() => { const n = locDang.F.created_at; return Array.isArray(n) && n[0] ? n[0].slice(0, 7) : homNayVN().slice(0, 7); })();
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // form
  const [showForm, setShowForm] = useState(false);
  const [loai, setLoai] = useState<Loai>("Chuyen kho");
  const [tuKho, setTuKho] = useState<number | "">("");
  const [denKho, setDenKho] = useState<number | "">("");
  const [denNv, setDenNv] = useState("");
  const [tuDo, setTuDo] = useState("");
  // Nguoi nhan phieu cap phat: nhan vien / ten ngoai danh ba / kho tieu hao van phong (tieu dung het, khong tinh ton).
  const [kieuNhan, setKieuNhan] = useState<"nv" | "tu-do" | "kho-th">("nv");
  const dungTuDo = kieuNhan === "tu-do";
  const [khoTh, setKhoTh] = useState<number | "">("");
  const [ncc, setNcc] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [tep, setTep] = useState<TepCho[]>([]);
  const [dongs, setDongs] = useState<Dong[]>([{ vt_id: "", so_luong: "", don_gia: "" }]);
  const [tonNguon, setTonNguon] = useState<Record<string, number>>({});
  const [formErr, setFormErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showImport, setShowImport] = useState(false);
  // Chon nguoi nhan khac cong ty -> popup xac nhan them vao nhan su cong ty kho.
  const [nvKhac, setNvKhac] = useState<{ nv: GoiY; ct: { id: number; ma: string } } | null>(null);

  // Bang phieu phan trang o server (moi trang 50 phieu) - doi bo loc / sap xep / o tim thi ve trang 1.
  const [trang, setTrang] = useState(1);
  const [tong, setTong] = useState(0);
  const qsLoc = useMemo(() => qsTu(locDang.F, locDang.S, qTren, { vt_id: vtId, kho_id: khoId }), [locDang, qTren, vtId, khoId]);
  useEffect(() => setTrang(1), [qsLoc]);

  const loadTrang = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    try {
      const list = await api.get<{ rows: PhieuRow[]; total: number }>(`/phieu-chuyen-kho?${qsLoc}&page=${trang}`);
      setRows(list.rows);
      setTong(list.total);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được danh sách phiếu.")));
      setRows([]);
    } finally {
      setDangTai(false);
    }
  }, [qsLoc, trang]);

  const loadPhu = useCallback(async () => {
    const qsTk = new URLSearchParams({ thang: thangKpi, ...(khoId ? { kho_id: khoId } : {}) });
    try {
      const [cho, tk] = await Promise.all([
        api.get<{ rows: PhieuRow[] }>("/phieu-chuyen-kho?cho_toi_nhan=1"),
        api.get<ThongKe>(`/phieu-chuyen-kho/thong-ke?${qsTk}`),
      ]);
      setChoNhan(cho.rows);
      setThongKe(tk);
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được số liệu phiếu.")));
    }
  }, [thangKpi, khoId]);

  const tChoNhan = useTrangKhach(choNhan);

  const loadList = useCallback(async () => {
    await Promise.all([loadTrang(), loadPhu()]);
  }, [loadTrang, loadPhu]);

  const taiNv = useCallback(() => {
    api.get<{ rows: NvRow[] }>("/nhan-vien?gon=1&trang_thai=tat-ca").then((n) => setNvs(n.rows)).catch(() => undefined);
  }, []);

  useEffect(() => {
    Promise.all([
      api.get<{ rows: KhoRow[] }>("/kho"),
      api.get<{ rows: VtRow[] }>("/vt-tieu-hao"),
      api.get<{ rows: NvRow[] }>("/nhan-vien?gon=1&trang_thai=tat-ca"), // v1.015 ca NV da nghi - canh bao khi chon
      api.get<{ rows: NvRow[] }>("/nhan-vien/cap-duoi?kem_nghi=1"),
      api.get<{ rows: KhoRow[] }>("/kho/dich"),
    ])
      .then(([k, v, n, cd, kd]) => {
        setKhoAll(k.rows.filter((x) => x.bat_tat));
        setKhoDichAll(kd.rows);
        setVts(v.rows);
        setNvs(n.rows);
        setCapDuoi(cd.rows);
      })
      .catch((e) => setLoi(thongBaoLoi(e, t("Không tải được danh mục kho / vật tư."))));
  }, []);

  useEffect(() => {
    loadTrang();
  }, [loadTrang]);
  useEffect(() => {
    loadPhu();
  }, [loadPhu]);
  useKhiThayDoi(loadList);

  const tuKhoRow = khoAll.find((k) => k.id === tuKho) ?? khoDichAll.find((k) => k.id === tuKho);
  const congTyNguon = tuKhoRow?.cong_ty_id ?? (myKho.find((k) => k.id === tuKho)?.cong_ty_id ?? null);
  const khoNguonHopLe = myKho.filter((k) => (loai === "Nhap mua" ? k.loai === "Mua hang" : laKhoTon(k)));
  const khoThHopLe = khoAll.filter((k) => k.loai === "Tieu hao" && k.cong_ty_id === congTyNguon);
  // Da phap nhan: kho dich cung cong ty theo quy tac cu; kho cong ty KHAC (chi phieu Chuyen kho) = chuyen cong ty,
  // cho KT cong ty nguon duyet.
  const khoDichHopLe = (loai === "Nhap mua" ? khoAll : khoDichAll).filter((k) => {
    if (loai === "Nhap mua") return k.loai === "HCNS" && k.cong_ty_id === congTyNguon;
    if (k.id === tuKho || k.loai === "Mua hang") return false;
    if (k.cong_ty_id !== congTyNguon) return true;
    if (tuKhoRow?.loai === "Quan ly") return laKhoPhatChung(k);
    return true;
  });
  const denKhoRow = khoDichAll.find((k) => k.id === denKho);
  const chuyenCongTy = loai === "Chuyen kho" && !!denKhoRow && congTyNguon != null && denKhoRow.cong_ty_id !== congTyNguon;
  // Kho QL chi cap cho chinh QL + cap duoi truc tiep; kho HCNS/Mien/Trung chuyen cap cho moi nhan vien CUNG CONG TY kho.
  const nvHopLe = useMemo(() => {
    const cungCt = (n: NvRow) => nvThuocCt(n, congTyNguon);
    if (tuKhoRow?.loai === "Quan ly") {
      const self = nvs.find((n) => n.ma_nv === tuKhoRow.nhan_vien_id);
      return [...(self ? [self] : []), ...capDuoi].filter(cungCt);
    }
    return nvs.filter(cungCt);
  }, [tuKhoRow, nvs, capDuoi, congTyNguon]);

  useEffect(() => {
    if (!tuKho || loai === "Nhap mua") return setTonNguon({});
    api
      .get<{ rows: { id: string; ton: number }[] }>(`/bao-cao/ton-kho?kho_id=${tuKho}`)
      .then((r) => setTonNguon(Object.fromEntries(r.rows.map((x) => [x.id, x.ton]))))
      .catch(() => setTonNguon({}));
  }, [tuKho, loai]);

  function moForm(l: Loai, kieu: "nv" | "kho-th" = "nv") {
    setLoai(l);
    setKieuNhan(kieu);
    setKhoTh("");
    const nguon = myKho.filter((k) => (l === "Nhap mua" ? k.loai === "Mua hang" : laKhoTon(k)));
    setTuKho(nguon[0]?.id ?? "");
    const ctNguon = nguon[0]?.cong_ty_id ?? null;
    setDenKho(l === "Nhap mua" ? (khoAll.find((k) => k.loai === "HCNS" && k.cong_ty_id === ctNguon)?.id ?? "") : "");
    setDenNv("");
    setTuDo("");
    setNcc("");
    setGhiChu("");
    setTep([]);
    setDongs([{ vt_id: "", so_luong: "", don_gia: "" }]);
    setFormErr(null);
    setShowForm(true);
  }

  const vtOptions = useMemo(
    () =>
      vts
        .filter((v) => v.cong_ty_id === congTyNguon && (loai === "Nhap mua" || (tonNguon[v.id] ?? 0) > 0))
        .map((v) => ({ value: v.id, label: `${v.ten_vt} (${v.id})${loai !== "Nhap mua" ? t(" — tồn {x}", { x: tonNguon[v.id] ?? 0 }) : ""}` })),
    [vts, tonNguon, loai, congTyNguon],
  );

  async function luu() {
    const items = dongs
      .filter((d) => d.vt_id)
      .map((d) => ({ vt_id: d.vt_id, so_luong: Number(d.so_luong), don_gia: d.don_gia ? Number(d.don_gia) : null }));
    if (!tuKho) return setFormErr(t("Chọn kho nguồn."));
    if (items.length === 0 || items.some((i) => !(i.so_luong > 0))) return setFormErr(t("Nhập vật tư và số lượng > 0 cho từng dòng."));
    if (loai !== "Cap phat NV" && !denKho) return setFormErr(t("Chọn kho đích."));
    if (loai === "Cap phat NV" && !(kieuNhan === "kho-th" ? khoTh : dungTuDo ? tuDo.trim() : denNv)) return setFormErr(t("Chọn người nhận."));
    setSaving(true);
    setFormErr(null);
    try {
      const r = await api.post<{ id: string }>("/phieu-chuyen-kho", {
        loai,
        tu_kho_id: tuKho,
        den_kho_id: loai === "Cap phat NV" ? (kieuNhan === "kho-th" ? khoTh : null) : denKho,
        den_nhan_vien_id: loai === "Cap phat NV" && kieuNhan === "nv" ? denNv : null,
        nguoi_nhan_ten_tu_do: loai === "Cap phat NV" && dungTuDo ? tuDo.trim() : null,
        nha_cung_cap: ncc || null,
        ghi_chu: ghiChu || null,
        items,
      });
      const loiTep = r?.id && tep.length ? await taiLenTepCho("chuyen_kho", r.id, tep) : 0;
      setShowForm(false);
      setMsg(
        (loiTep ? t("{loiTep} tệp đính kèm chưa tải được - mở phiếu để tải lại. ", { loiTep }) : "") +
        (loai === "Nhap mua"
          ? t("Đã lập phiếu nhập mua - chờ Kế toán duyệt.")
          : loai === "Chuyen kho"
            ? t("Đã lập phiếu chuyển kho - hàng trừ kho nguồn, chờ kho đích xác nhận nhận.")
            : kieuNhan === "kho-th"
              ? t("Đã xuất tiêu dùng vào kho tiêu hao - đã trừ tồn kho xuất.")
              : t("Đã lập phiếu cấp phát.")),
      );
      baoThayDoi();
      await reloadViec();
      if (r?.id) moPhieu("chuyen_kho", r.id);
    } catch (e) {
      setFormErr(thongBaoLoi(e));
    } finally {
      setSaving(false);
    }
  }

  async function nhanNhanh(p: PhieuRow) {
    setBusy(p.id);
    setLoi(null);
    try {
      await api.post(`/phieu-chuyen-kho/${encodeURIComponent(p.id)}/nhan`, {});
      setMsg(t("Đã xác nhận nhận hàng phiếu {x}.", { x: p.ma_phieu ?? p.id.slice(0, 8) }));
      baoThayDoi();
      await reloadViec();
    } catch (e) {
      setLoi(thongBaoLoi(e));
    } finally {
      setBusy(null);
    }
  }

  if (!user) return null;
  const coKhoXuat = myKho.some(laKhoTon);
  const tk = (thang: string | undefined, l: string) => thongKe?.theo_loai.find((r) => r.thang === thang && r.loai === l);
  const cpNay = tk(thongKe?.thang, "Cap phat NV");
  const cpTruoc = tk(thongKe?.thang_truoc, "Cap phat NV");
  const nmNay = tk(thongKe?.thang, "Nhap mua");
  const nmTruoc = tk(thongKe?.thang_truoc, "Nhap mua");
  const ckNay = tk(thongKe?.thang, "Chuyen kho");
  const tenThang = thongKe ? `${thongKe.thang.slice(5)}/${thongKe.thang.slice(0, 4)}` : "";

  const tenKho = (id: string) => khoAll.find((k) => String(k.id) === id)?.ten_kho ?? id;
  const cot: CotBang<PhieuRow>[] = [
    { k: "ma_phieu", l: t("Mã phiếu"), t: "text", v: (p) => p.ma_phieu ?? p.id, r: (p) => <MaCopy ma={p.ma_phieu ?? p.id.slice(0, 8)} onMo={() => moPhieu("chuyen_kho", p.id)} />, m: "title" },
    { k: "loai", l: t("Loại"), t: "set", v: (p) => LOAI_PHIEU_CK[p.loai] ?? p.loai, r: (p) => <LoaiChip loai={p.loai} nhan={LOAI_PHIEU_CK[p.loai] ?? p.loai} />, m: "sub" },
    { k: "tu_kho_ten", l: t("Từ"), t: "set", r: (p) => <KhoTag ten={p.tu_kho_ten} loai={p.tu_kho_loai} />, m: "sub" },
    { k: "den", l: t("Đến"), t: "text", v: (p) => denText(p), r: (p) => denLabel(p), m: "sub" },
    { k: "tom_tat", l: t("Hàng"), t: "text", r: (p) => <span className="o-gon" title={p.tom_tat ?? ""}>{p.tom_tat}</span> },
    { k: "tong_sl", l: t("SL"), al: "r", v: (p) => p.tong_sl ?? 0, r: (p) => <SoLuongPhieu p={p} />, x: (p) => (p.loai === "Dieu chinh" ? `+${p.tong_sl ?? 0} / -${p.sl_giam ?? 0}` : p.tong_sl), m: "meta" },
    { k: "tong_tien", l: t("Giá trị"), al: "r", v: (p) => p.tong_tien ?? 0, r: (p) => <TienTe so={p.tong_tien} />, m: "amt" },
    {
      k: "trang_thai", l: t("Trạng thái"), t: "set", v: (p) => TRANG_THAI_CK[p.trang_thai]?.label ?? p.trang_thai, m: "badge",
      r: (p) => (
        <>
          <StatusBadge label={TRANG_THAI_CK[p.trang_thai]?.label ?? p.trang_thai} tone={TRANG_THAI_CK[p.trang_thai]?.tone} />
          {p.loai === "Cap phat NV" && p.den_nhan_vien_id && <div className="muted small">{p.da_xac_nhan ? t("NV đã xác nhận") : t("NV chưa xác nhận")}</div>}
        </>
      ),
    },
    { k: "created_at", l: t("Ngày"), t: "date", v: (p) => p.created_at?.slice(0, 10), r: (p) => <NgayCho ngay={p.created_at} dangCho={CK_DANG_CHO.has(p.trang_thai)} />, x: (p) => p.created_at, m: "meta" },
    { k: "nguoi_lap", l: t("Người lập"), xls: true, v: (p) => p.nguoi_lap },
    { k: "ghi_chu", l: t("Ghi chú"), t: "text", r: (p) => <GhiChuO text={p.ghi_chu} /> },
  ];
  const cotNhan: CotBang<PhieuRow>[] = [
    { k: "ma_phieu", l: t("Mã phiếu"), t: "text", v: (p) => p.ma_phieu ?? p.id, r: (p) => <MaCopy ma={p.ma_phieu ?? p.id.slice(0, 8)} onMo={() => moPhieu("chuyen_kho", p.id)} />, m: "title" },
    { k: "tu_kho_ten", l: t("Từ kho"), t: "set", r: (p) => <KhoTag ten={p.tu_kho_ten} loai={p.tu_kho_loai} />, m: "sub" },
    { k: "den_kho_ten", l: t("Đến kho"), t: "set", r: (p) => <KhoTag ten={p.den_kho_ten} loai={p.den_kho_loai} />, m: "sub" },
    { k: "tom_tat", l: t("Hàng"), t: "text" },
    { k: "tong_sl", l: t("SL"), t: "num", al: "r", v: (p) => p.tong_sl ?? 0, r: (p) => <SoLuongPhieu p={p} />, m: "amt" },
    { k: "created_at", l: t("Ngày lập"), t: "date", v: (p) => p.created_at?.slice(0, 10), r: (p) => <NgayCho ngay={p.created_at} dangCho />, m: "meta" },
    {
      k: "tac", l: "", m: "badge",
      r: (p) => (
        <div className="row-actions">
          <button className="btn btn-primary btn-sm" disabled={busy !== null} onClick={() => nhanNhanh(p)}>{busy === p.id ? "…" : t("Đã nhận đủ")}</button>
          <button className="btn btn-outline btn-sm danger-outline" onClick={() => moPhieu("chuyen_kho", p.id)}>{t("Từ chối…")}</button>
        </div>
      ),
    },
  ];
  // Thanh viec day: thao tac lap phieu (tac dong / xac nhan o DUOI - luat 03/12/2026); phieu cho toi nhan -> nut chinh = mo phieu dau tien.
  const thaoTac = [
    ...(coKhoXuat ? [{ label: <><ArrowLeftRight size={14} /> {t("Chuyển kho")}</>, onClick: () => moForm("Chuyen kho") },
      { label: <><Building2 size={14} /> {t("Xuất tiêu dùng VP")}</>, onClick: () => moForm("Cap phat NV", "kho-th"), title: t("Xuất VPP / vệ sinh / đóng hàng vào kho tiêu hao văn phòng - tiêu hao hết, không tính tồn") },
      { label: <><FileSpreadsheet size={14} /> {t("Nhập từ Excel")}</>, onClick: () => setShowImport(true), title: t("Nhập hàng loạt phiếu chuyển kho / cấp phát / xuất tiêu dùng từ file Excel") }] : []),
    ...(isHcns(user) ? [{ label: <><ShoppingCart size={14} /> {t("Nhập mua")}</>, onClick: () => moForm("Nhap mua") }] : []),
  ];
  const chinh = coKhoXuat ? { label: <><Plus size={14} /> {t("Cấp phát NV")} ›</>, onClick: () => moForm("Cap phat NV") }
    : isHcns(user) ? { label: <><ShoppingCart size={14} /> {t("Nhập mua")} ›</>, onClick: () => moForm("Nhap mua") } : null;

  return (
    <div className="dashboard-container">
      <PageHeader title={t("Cấp phát tiêu hao")} filters={tabs} />

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="purple"
          icon={<Tag size={20} className="text-white" />}
          watermark={<Tag size={52} />}
          label={t("Cấp phát NV tháng {tenThang}", { tenThang })}
          value={fmtSo(cpNay?.so_phieu ?? 0)}
          xuHuong={xuHuong(cpNay?.so_phieu ?? 0, cpTruoc?.so_phieu ?? 0)}
          moTaXuHuong={t("so với tháng trước")}
          subtext={t("{x} đơn vị · {x2}", { x: fmtSo(cpNay?.so_luong ?? 0), x2: fmtGiaTriDong(cpNay?.gia_tri ?? 0) })}
          onClick={() => datLoc({ ...locTuParams({ thang: thangKpi }), loai: [LOAI_PHIEU_CK["Cap phat NV"]] })}
        />
        <KpiCard
          tone="cyan"
          icon={<PackagePlus size={20} className="text-white" />}
          watermark={<PackagePlus size={52} />}
          label={t("Nhập mua tháng {tenThang}", { tenThang })}
          value={fmtSo(nmNay?.so_phieu ?? 0)}
          xuHuong={xuHuong(nmNay?.gia_tri ?? 0, nmTruoc?.gia_tri ?? 0)}
          moTaXuHuong={t("giá trị so với tháng trước")}
          subtext={t("Giá trị: {x} · {x2} phiếu chuyển kho", { x: fmtGiaTriDong(nmNay?.gia_tri ?? 0), x2: fmtSo(ckNay?.so_phieu ?? 0) })}
          onClick={() => datLoc({ ...locTuParams({ thang: thangKpi }), loai: [LOAI_PHIEU_CK["Nhap mua"]] })}
        />
        <KpiCard
          tone="yellow"
          icon={<Clock size={20} className="text-white" />}
          watermark={<Clock size={52} />}
          label={t("Chờ Kế toán duyệt")}
          value={fmtSo(thongKe?.cho_kt ?? 0)}
          tangLaXau
          trend={<div className="kpi-trend trend-warning"><span className="trend-sub">{t("Phiếu nhập mua chưa vào tồn")}</span></div>}
          subtext={t("Giá trị: {x}", { x: fmtGiaTriDong(thongKe?.cho_kt_gt ?? 0) })}
          onClick={() => datLoc({ trang_thai: [TRANG_THAI_CK["Cho ke toan duyet"].label] })}
        />
        <KpiCard
          tone={thongKe?.dang_chuyen_qua_han ? "red" : "blue"}
          icon={<Truck size={20} className="text-white" />}
          watermark={<Truck size={52} />}
          label={t("Đang chuyển chưa nhận")}
          value={fmtSo(thongKe?.dang_chuyen ?? 0)}
          trend={
            <div className={`kpi-trend ${thongKe?.dang_chuyen_qua_han ? "trend-danger" : ""}`}>
              <span className="trend-bold">{fmtSo(thongKe?.dang_chuyen_qua_han ?? 0)}</span>
              <span className="trend-sub">{t("quá 48 giờ")}</span>
            </div>
          }
          subtext={t("{x} phiếu cấp phát NV chưa xác nhận", { x: fmtSo(thongKe?.cho_nv_xac_nhan ?? 0) })}
          onClick={() => datLoc({ trang_thai: [TRANG_THAI_CK["Dang chuyen"].label] })}
        />
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {loi && <div className="alert alert-error">{loi}</div>}
      {(vtId || khoId) && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {vtId && <span className="chip">{t("Vật tư:")} {vts.find((v) => v.id === vtId)?.ten_vt ?? vtId}<button type="button" aria-label={t("Bỏ lọc vật tư")} onClick={() => setVtId("")}>×</button></span>}
          {khoId && <span className="chip">{t("Kho")}: {tenKho(khoId)}<button type="button" aria-label={t("Bỏ lọc kho")} onClick={() => setKhoId("")}>×</button></span>}
        </div>
      )}

      <div>
        <BangDemo<PhieuRow>
          key={locBd.key}
          id="phieu-tieu-hao"
          tieuDe={t("Phiếu tiêu hao")}
          cot={cot}
          dong={rows ?? []}
          trong={rows === null ? t("Đang tải…") : t("Không có phiếu nào khớp bộ lọc.")}
          bam={(p) => moPhieu("chuyen_kho", p.id)}
          noq
          locBanDau={locBd.F}
          tenFile={`Phieu_tieu_hao_${homNayVN()}`}
          ngoai={{
            tong, trang, coTrang: 50, onTrang: setTrang, dangTai,
            onLoc: (F, S) => setLocDang({ F, S }),
            giaTri: {
              loai: Object.values(LOAI_PHIEU_CK),
              trang_thai: Object.values(TRANG_THAI_CK).map((x) => x.label),
              tu_kho_ten: khoAll.filter((k) => k.loai !== "Mua hang").map((k) => k.ten_kho),
            },
            xuat: async () => (await api.get<{ rows: PhieuRow[] }>(`/phieu-chuyen-kho?${qsLoc}&limit=5000`)).rows,
          }}
        />
      </div>

      {choNhan.length > 0 && (
        <div>
          <BangDemo<PhieuRow> id="phieu-th-cho-nhan" lenTren={false} tieuDe={t("Hàng đang chuyển tới kho của tôi")} cot={cotNhan} dong={choNhan} noq
            bam={(p) => moPhieu("chuyen_kho", p.id)} tenFile="Hang_dang_chuyen_toi_kho" />
        </div>
      )}

      <ThanhViec
        buoc={t("Phiếu tiêu hao")}
        vaiTro={coKhoXuat ? t("Thủ kho") : isHcns(user) ? "HCNS" : undefined}
        moTa={choNhan.length ? t("{x} phiếu đang chuyển tới kho của bạn — kiểm đủ rồi bấm Đã nhận đủ", { x: choNhan.length }) : t("Chuyển kho / cấp cho NV trừ tồn ngay; bên nhận xác nhận")}
        chinh={chinh}
        phu={thaoTac}
      />

      {showForm && (
        <Modal size="lg" title={t("Lập phiếu: {x}", { x: LOAI_PHIEU_CK[loai] })} onClose={() => setShowForm(false)}>
          <div className="form-grid">
            <div className="field-group">
              <label className="field-label">{t("Kho nguồn")}</label>
              <ChonLoc value={tuKho} onChange={(e) => setTuKho(Number(e.target.value))}>
                {khoNguonHopLe.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.ten_kho} ({LOAI_KHO[k.loai]})
                  </option>
                ))}
              </ChonLoc>
            </div>
            {loai !== "Cap phat NV" && (
              <div className="field-group">
                <label className="field-label">{t("Kho đích")}</label>
                <ChonLoc value={denKho} onChange={(e) => setDenKho(e.target.value ? Number(e.target.value) : "")}>
                  <option value="">{t("-- Chọn kho --")}</option>
                  {khoDichHopLe.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.ten_kho} ({LOAI_KHO[k.loai]})
                    </option>
                  ))}
                </ChonLoc>
                {chuyenCongTy && (
                  <div className="field-hint text-orange">
                    {t("Chuyển sang công ty {x}: phiếu chờ Kế toán công ty nguồn duyệt rồi mới trừ tồn; mặt hàng ghép theo tên + ĐVT trong danh mục công ty nhận (chưa có sẽ tự tạo).", {
                      x: denKhoRow?.cong_ty_ma ?? "",
                    })}
                  </div>
                )}
              </div>
            )}
            {loai === "Cap phat NV" && (
              <div className="field-group">
                <label className="field-label">{t("Người nhận")}</label>
                <div className="row-actions" style={{ justifyContent: "flex-start", marginBottom: 6, flexWrap: "wrap" }}>
                  {(
                    [
                      ["nv", t("Nhân viên")],
                      ["kho-th", t("Kho tiêu hao văn phòng")],
                      ...(tuKhoRow?.loai !== "Quan ly" ? [["tu-do", t("Ngoài danh bạ (KTV/CTV)")]] : []),
                    ] as [typeof kieuNhan, string][]
                  ).map(([k, nhan]) => (
                    <label key={k} className="check-label">
                      <input type="radio" name="kieu-nhan" checked={kieuNhan === k} onChange={() => setKieuNhan(k)} />
                      {nhan}
                    </label>
                  ))}
                </div>
                {kieuNhan === "kho-th" && (
                  <>
                    <ChonLoc value={khoTh} onChange={(e) => setKhoTh(e.target.value ? Number(e.target.value) : "")}>
                      <option value="">{t("-- Chọn kho tiêu hao --")}</option>
                      {khoThHopLe.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.ten_kho}
                        </option>
                      ))}
                    </ChonLoc>
                    <div className="field-hint">
                      {khoThHopLe.length
                        ? t("Xuất vào kho tiêu hao = tiêu dùng hết: trừ tồn kho xuất ngay, không cần xác nhận nhận.")
                        : t("Chưa có kho tiêu hao - HCNS tạo ở Cấu hình kho (loại \"Kho tiêu hao\").")}
                    </div>
                  </>
                )}
                {kieuNhan === "nv" && (
                  <SearchSelect
                    options={nvHopLe.map((n) => ({ value: n.ma_nv, label: `${n.ten_nv} (${n.ma_nv})` }))}
                    value={denNv}
                    onChange={setDenNv}
                    placeholder={t("Tìm nhân viên...")}
                    khiRong={(q) => <GoiYNvCongTyKhac gon search={q} congTyId={congTyNguon} onDaThem={taiNv} onChon={(nv, ct) => setNvKhac({ nv, ct })} />}
                  />
                )}
                {kieuNhan === "nv" && <CanhBaoNghiViec nv={nvHopLe.find((n) => n.ma_nv === denNv)} vaiTro="nhan" />}
                {dungTuDo && <input type="text" value={tuDo} onChange={(e) => setTuDo(e.target.value)} placeholder={t("Tên KTV/CTV ngoài danh bạ...")} />}
                {tuKhoRow?.loai === "Quan ly" && kieuNhan === "nv" && <div className="field-hint">{t("Kho quản lý chỉ cấp cho bản thân và nhân viên cấp dưới trực tiếp.")}</div>}
              </div>
            )}
            {loai === "Nhap mua" && (
              <div className="field-group">
                <label className="field-label">{t("Nhà cung cấp")}</label>
                <input type="text" value={ncc} onChange={(e) => setNcc(e.target.value)} />
              </div>
            )}
          </div>
          <div className="field-group">
            <label className="field-label">{t("Hàng hoá")}</label>
            {dongs.map((d, i) => (
              <div key={i} className="dong-hang">
                <div className="dong-hang-vt">
                  <SearchSelect
                    options={vtOptions}
                    value={d.vt_id}
                    onChange={(v) => {
                      const vt = vts.find((x) => x.id === v);
                      setDongs(dongs.map((x, j) => (j === i ? { ...x, vt_id: v, don_gia: x.don_gia || (vt?.don_gia_tham_khao ? String(vt.don_gia_tham_khao) : "") } : x)));
                    }}
                    placeholder={t("Tìm vật tư...")}
                  />
                </div>
                <input
                  type="number"
                  min={0}
                  placeholder={t("SL")}
                  value={d.so_luong}
                  onChange={(e) => setDongs(dongs.map((x, j) => (j === i ? { ...x, so_luong: e.target.value } : x)))}
                />
                {loai === "Nhap mua" && (
                  <input
                    type="number"
                    min={0}
                    placeholder={t("Đơn giá")}
                    value={d.don_gia}
                    onChange={(e) => setDongs(dongs.map((x, j) => (j === i ? { ...x, don_gia: e.target.value } : x)))}
                  />
                )}
                <button className="btn btn-outline btn-sm btn-icon" aria-label={t("Xoá dòng")} disabled={dongs.length === 1} onClick={() => setDongs(dongs.filter((_, j) => j !== i))}>
                  ×
                </button>
              </div>
            ))}
            <button className="btn btn-outline btn-sm" onClick={() => setDongs([...dongs, { vt_id: "", so_luong: "", don_gia: "" }])}>
              {t("+ Thêm dòng")}
            </button>
          </div>
          <div className="field-group">
            <label className="field-label">{t("Ghi chú")}</label>
            <textarea rows={2} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} />
          </div>
          <ChonTep tep={tep} onDoi={setTep} loaiMacDinh={loai === "Nhap mua" ? "Hoa don" : "Chung tu"} />
          {loai === "Chuyen kho" && <div className="field-hint">{t("Hàng trừ khỏi kho nguồn ngay; cộng vào kho đích khi thủ kho đích xác nhận đã nhận.")}</div>}
          {loai === "Nhap mua" && <div className="field-hint">{t("Hàng chỉ vào tồn kho HCNS sau khi Kế toán duyệt.")}</div>}
          {formErr && <div className="alert alert-error">{formErr}</div>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setShowForm(false)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" disabled={saving} onClick={luu}>
              {saving ? t("Đang lưu...") : t("Lập phiếu")}
            </button>
          </div>
        </Modal>
      )}
      {nvKhac && (
        <XacNhanNvKhacCongTy
          nv={nvKhac.nv}
          ct={nvKhac.ct}
          onClose={() => setNvKhac(null)}
          onXong={(ma) => {
            setNvKhac(null);
            taiNv();
            setDenNv(ma);
          }}
        />
      )}
      {showImport && (
        <NhapExcelPhieuCk
          khoNguon={myKho}
          khoKhac={[...khoAll, ...khoDichAll]}
          vts={vts}
          onClose={() => setShowImport(false)}
          onXong={async (m, ma) => {
            setShowImport(false);
            setMsg(ma.length ? `${m} ${ma.join(", ")}` : m);
            baoThayDoi();
            await reloadViec();
          }}
        />
      )}
    </div>
  );
}
