import { t } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, Download, Network, Plus, RefreshCw, Search, UserCheck, Users, Package } from "lucide-react";
import { api } from "../api/client";
import { Modal } from "../components/Modal";
import { useAuth } from "../auth/AuthContext";
import { SearchSelect } from "../components/SearchSelect";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { FilterTabs } from "../components/FilterTabs";
import { BangDemo, type CotBang, type Loc as LocBang, type SapXep } from "../gd/Bang";
import { useThanhTren, useTimKiem } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";
import { fmtNgayGio, fmtSo, homNayVN } from "../lib/format";
import { useNav } from "../lib/navigation";
import { GoiYNvCongTyKhac } from "../components/GoiYNvCongTyKhac";
import { useChiTiet } from "../components/ChiTiet";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { thongBaoLoi } from "../lib/nhan";
import { DoiMaNhanVienModal } from "./DoiMaNhanVienModal";
import { TruongCongTy } from "../components/ChonCongTy";
import { congTyMacDinh, hienCongTy, maCongTy } from "../lib/congTy";
import { ChonLoc } from "../components/ChonLoc";

interface NhanVienRow {
  ma_nv: string;
  ten_nv: string;
  bo_phan: string | null;
  chuc_vu: string | null;
  sdt: string | null;
  email_dang_nhap: string | null;
  dang_lam_viec: number;
  ma_etx: string | null;
  quan_ly_id: string | null;
  quan_ly_ten: string | null;
  so_cap_duoi: number;
  so_ts_dang_giu: number;
  cong_ty_id: number;
  /** Cong ty kiem nhiem (server tra JSON mang id). */
  cong_ty_phu?: string | number[] | null;
}

/** Cong ty kiem nhiem cua 1 dong (server tra chuoi JSON "[2]"). */
function congTyPhu(r: { cong_ty_phu?: string | number[] | null }): number[] {
  const v = r.cong_ty_phu;
  if (Array.isArray(v)) return v;
  try {
    return v ? (JSON.parse(v) as number[]) : [];
  } catch {
    return [];
  }
}
interface EtxStatus {
  last_run_at: string | null;
  last_status: string | null;
  changed_count: number;
  tai_khoan_count: number;
  last_error: string | null;
}
type Loc = "tat-ca" | "quan-ly" | "chua-co-ql" | "giu-ts";
interface ThongKeNv {
  tong: number;
  quan_ly: number;
  chua_co_ql: number;
  giu_ts: number;
  co_tk: number;
  so_ts_giu: number;
  bo_phan: string[];
  chuc_vu?: string[];
}

function emptyForm(congTyId: number | null = null) {
  return { ma_nv: "", ten_nv: "", bo_phan: "", chuc_vu: "", sdt: "", email_dang_nhap: "", quan_ly_id: "", cong_ty_id: congTyId, cong_ty_phu: [] as number[] };
}
const LOI_FORM: Record<string, string> = {
  MA_NV_EXISTS: t("Mã nhân viên này đã tồn tại."),
  QUAN_LY_LA_CHINH_MINH: t("Không thể tự làm quản lý của chính mình."),
  QUAN_LY_NOT_FOUND: t("Quản lý đã chọn không còn làm việc."),
  USER_CHUA_DANG_NHAP: t("Email này chưa từng đăng nhập hệ thống - người đó cần đăng nhập Google 1 lần trước."),
  DANG_GIU_TS_CONG_TY_CU: t("Nhân viên còn giữ tài sản của công ty cũ - thu hồi hoặc điều chuyển hết trước khi đổi công ty."),
  CON_KHO_QL_CONG_TY_CU: t("Nhân viên còn kho QL ở công ty bị bỏ - đổi người phụ trách / loại kho đó trước."),
  CONG_TY_NOT_FOUND: t("Công ty không tồn tại hoặc đã ngừng."),
  EMAIL_DA_LIEN_KET: t("Email này đã gắn với hồ sơ nhân viên khác - 1 tài khoản chỉ gắn 1 hồ sơ (dùng “Đổi mã / gộp” nếu là cùng 1 người)."),
};

// Nhan vien & so do quan ly: danh sach NV (dong bo ETX + nhap tay), gan quan ly truc tiep (tu tao kho QL),
// lien ket tai khoan dang nhap, xem tai san dang giu. Sua / them / nghi viec: Admin + HCNS.
export function NhanVienScreen() {
  const { moNhanVien } = useChiTiet();
  const auth = useAuth();
  const { params, navigate } = useNav();
  const canEdit = auth.status === "authenticated" && (auth.user.vai_tro === "Admin" || auth.user.vai_tro === "HCNS");
  const user = auth.status === "authenticated" ? auth.user : null;
  // Da phap nhan: moi nhan vien thuoc 1 cong ty - them moi chon trong cac cong ty dang xem, sua doi duoc sang
  // cong ty khac tai khoan duoc phep (server chan neu con giu tai san cong ty cu).
  const ctTao = congTyMacDinh(user);
  const nhieuCt = hienCongTy(user);

  const [rows, setRows] = useState<NhanVienRow[] | null>(null);
  const [trangThai, setTrangThai] = useState<"dang-lam" | "nghi">("dang-lam");
  // v1.012 bang kieu Excel loc PHIA SERVER: cot chu -> search, bo phan / chuc vu chon nhieu, sap xep theo cot (API /nhan-vien).
  const qTren = useTimKiem();
  const [locBang, setLocBang] = useState<{ F: LocBang; S: SapXep }>({ F: params.q ? { ten_nv: params.q } : {}, S: { k: null, d: 1 } });
  const [trang, setTrang] = useState(1);
  const [loc, setLoc] = useState<Loc>("tat-ca");
  const [capDuoiCua, setCapDuoiCua] = useState<NhanVienRow | null>(null);
  const [tong, setTong] = useState(0);
  const [thongKe, setThongKe] = useState<ThongKeNv | null>(null);
  const [dsQuanLy, setDsQuanLy] = useState<{ ma_nv: string; ten_nv: string }[]>([]);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingMaNv, setEditingMaNv] = useState<string | null>(null);
  const [doiMa, setDoiMa] = useState<NhanVienRow | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nghi, setNghi] = useState<NhanVienRow | null>(null);
  const [nghiLoi, setNghiLoi] = useState<string | null>(null);
  const [etx, setEtx] = useState<EtxStatus | null>(null);
  const [dongBo, setDongBo] = useState(false);

  // Bang phan trang o SERVER (50 NV/trang, loc + tim o server); KPI / so dem tab / bo phan lay tu
  // /nhan-vien/thong-ke thay vi tai ca ~1.800 ho so ve trinh duyet.
  const qsLoc = useMemo(() => {
    const p = new URLSearchParams({ trang_thai: trangThai === "nghi" ? "nghi" : "" });
    const F = locBang.F;
    const chu = [qTren, ...["ma_nv", "ten_nv"].map((k) => (typeof F[k] === "string" ? (F[k] as string) : ""))].find((x) => x.trim());
    if (chu) p.set("search", chu.trim());
    for (const k of ["bo_phan", "chuc_vu"]) if (Array.isArray(F[k]) && F[k].length) p.set(k, (F[k] as string[]).join("|"));
    if (loc !== "tat-ca") p.set("loc", loc);
    if (capDuoiCua) p.set("quan_ly_id", capDuoiCua.ma_nv);
    if (locBang.S.k) { p.set("sap", locBang.S.k); p.set("chieu", locBang.S.d > 0 ? "asc" : "desc"); }
    return p.toString();
  }, [trangThai, qTren, locBang, loc, capDuoiCua]);
  useEffect(() => setTrang(1), [qsLoc]);
  const tuKhoa = qTren || (typeof locBang.F.ten_nv === "string" ? locBang.F.ten_nv : "");

  const loadTrang = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    try {
      const res = await api.get<{ rows: NhanVienRow[]; total: number }>(`/nhan-vien?${qsLoc}&page=${trang}`);
      setRows(res.rows);
      setTong(res.total);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được danh sách nhân viên.")));
      setRows([]);
    } finally {
      setDangTai(false);
    }
  }, [qsLoc, trang]);

  const loadThongKe = useCallback(async () => {
    try {
      setThongKe(await api.get<ThongKeNv>(`/nhan-vien/thong-ke?trang_thai=${trangThai === "nghi" ? "nghi" : ""}`));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được số liệu nhân viên.")));
    }
  }, [trangThai]);

  const load = useCallback(async () => {
    await Promise.all([loadTrang(), loadThongKe()]);
  }, [loadTrang, loadThongKe]);

  useEffect(() => {
    loadTrang();
  }, [loadTrang]);
  useEffect(() => {
    loadThongKe();
  }, [loadThongKe]);
  useKhiThayDoi(load);
  useEffect(() => {
    if (canEdit) api.get<EtxStatus>("/etx-sync/status").then(setEtx).catch(() => undefined);
  }, [canEdit]);

  async function chayDongBo() {
    setDongBo(true);
    setMsg(null);
    try {
      const r = await api.post<EtxStatus>("/etx-sync/run");
      setEtx(r);
      if (r.last_status === "ok") setMsg(t("Đồng bộ ETX xong: {x} nhân viên thay đổi, {x2} tài khoản được cấp/duyệt/liên kết.", { x: fmtSo(r.changed_count), x2: fmtSo(r.tai_khoan_count) }));
      await load();
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Đồng bộ ETX thất bại.")));
    } finally {
      setDongBo(false);
    }
  }

  const dsBoPhan = thongKe?.bo_phan ?? [];
  const tk = thongKe ?? { tong: 0, quan_ly: 0, chua_co_ql: 0, giu_ts: 0, co_tk: 0, so_ts_giu: 0, bo_phan: [] };

  // O chon "Quan ly truc tiep" trong form can DU nhan vien dang lam -> tai ban gon (ma + ten) khi mo form.
  useEffect(() => {
    if (!showForm) return;
    api
      .get<{ rows: { ma_nv: string; ten_nv: string }[] }>("/nhan-vien?gon=1")
      .then((r) => setDsQuanLy(r.rows))
      .catch(() => setDsQuanLy([]));
  }, [showForm]);

  function openAdd() {
    setEditingMaNv(null);
    setForm(emptyForm(ctTao.macDinh));
    setError(null);
    setShowForm(true);
  }
  function openEdit(row: NhanVienRow) {
    setEditingMaNv(row.ma_nv);
    setForm({
      ma_nv: row.ma_nv,
      ten_nv: row.ten_nv,
      bo_phan: row.bo_phan ?? "",
      chuc_vu: row.chuc_vu ?? "",
      sdt: row.sdt ?? "",
      email_dang_nhap: row.email_dang_nhap ?? "",
      quan_ly_id: row.quan_ly_id ?? "",
      cong_ty_id: row.cong_ty_id,
      cong_ty_phu: congTyPhu(row),
    });
    setError(null);
    setShowForm(true);
  }

  async function submitForm() {
    if (!form.ten_nv.trim() || (!editingMaNv && !form.ma_nv.trim())) {
      setError(t("Vui lòng nhập đủ Mã NV và Họ tên."));
      return;
    }
    setSaving(true);
    setError(null);
    const body = {
      ma_nv: form.ma_nv.trim(),
      ten_nv: form.ten_nv.trim(),
      bo_phan: form.bo_phan.trim() || null,
      chuc_vu: form.chuc_vu.trim() || null,
      sdt: form.sdt.trim() || null,
      email_dang_nhap: form.email_dang_nhap.trim() || null,
      quan_ly_id: form.quan_ly_id || null,
      cong_ty_id: form.cong_ty_id,
      // Chi gui khi tai khoan thay > 1 cong ty (o chon co hien) - con lai server giu nguyen kiem nhiem.
      cong_ty_phu: (user?.cong_ty.length ?? 0) > 1 ? form.cong_ty_phu.filter((x) => x !== form.cong_ty_id) : undefined,
    };
    try {
      if (editingMaNv) await api.put(`/nhan-vien/${encodeURIComponent(editingMaNv)}`, body);
      else await api.post("/nhan-vien", body);
      setShowForm(false);
      setMsg(editingMaNv ? t("Đã cập nhật {ten_nv}.", { ten_nv: body.ten_nv }) : t("Đã thêm nhân viên {ten_nv}.", { ten_nv: body.ten_nv }));
      baoThayDoi();
      await load();
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setError((code && LOI_FORM[code]) || thongBaoLoi(e));
    } finally {
      setSaving(false);
    }
  }

  async function xacNhanNghi() {
    if (!nghi) return;
    setNghiLoi(null);
    try {
      await api.delete(`/nhan-vien/${encodeURIComponent(nghi.ma_nv)}`);
      setMsg(t("Đã đánh dấu {ten_nv} nghỉ việc.", { ten_nv: nghi.ten_nv }));
      setNghi(null);
      baoThayDoi();
      await load();
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setNghiLoi(code === "DANG_GIU_CCDC" ? t("Nhân viên đang giữ tài sản - phải lập phiếu thu hồi trước.") : thongBaoLoi(e));
    }
  }

  const etxLoi = etx?.last_status === "error";
  useThanhTren(
    {
      tieuDe: t("Nhân viên & sơ đồ quản lý"),
      tabs: [
        { k: "tat-ca", l: t("Tất cả"), c: tk.tong },
        { k: "quan-ly", l: t("Quản lý"), c: tk.quan_ly },
        { k: "chua-co-ql", l: t("Chưa có quản lý"), c: tk.chua_co_ql },
        { k: "giu-ts", l: t("Đang giữ tài sản"), c: tk.giu_ts },
      ],
      tab: loc,
      onTab: (k) => setLoc(k as Loc),
      sau: (
        <label className="header-dropdown select-dropdown tren-chon">
          <ChonLoc value={trangThai} onChange={(e) => setTrangThai(e.target.value as "dang-lam" | "nghi")} aria-label={t("Trạng thái")}>
            <option value="dang-lam">{t("Đang làm việc")}</option>
            <option value="nghi">{t("Đã nghỉ việc")}</option>
          </ChonLoc>
          <ChevronDown size={13} className="dropdown-arrow" />
        </label>
      ),
    },
    [loc, trangThai, tk.tong, tk.quan_ly, tk.chua_co_ql, tk.giu_ts],
  );
  const cot: CotBang<NhanVienRow>[] = [
    {
      k: "ma_nv", l: t("Mã NV"), t: "text", m: "title",
      r: (r) => (
        <div className="cell-stack">
          <MaCopy ma={r.ma_nv} onMo={() => moNhanVien(r.ma_nv)} />
          {r.ma_etx && r.ma_etx !== r.ma_nv && <span className="small text-secondary">ETX {r.ma_etx}</span>}
          {!r.ma_etx && <span className="small muted">{t("Chưa có mã ETX")}</span>}
        </div>
      ),
    },
    {
      k: "ten_nv", l: t("Họ tên"), t: "text", m: "sub",
      r: (r) => (
        <div className="cell-stack">
          <button type="button" className="so-link strong" title={t("Mở hồ sơ: tài sản, tiêu hao, lịch sử")} onClick={() => moNhanVien(r.ma_nv)}>{r.ten_nv}</button>
          {nhieuCt && (
            <span className="muted small">
              {" "}· {maCongTy(user, r.cong_ty_id)}
              {congTyPhu(r).map((ct) => <span key={ct} className="nb-chip nb-cyan" title={t("Kiêm nhiệm")} style={{ marginLeft: 4 }}>+ {maCongTy(user, ct) || ct}</span>)}
            </span>
          )}
          {r.email_dang_nhap && <span className="small text-secondary">{r.email_dang_nhap}</span>}
        </div>
      ),
    },
    { k: "bo_phan", l: t("Bộ phận"), t: "set", v: (r) => r.bo_phan ?? "", m: "sub" },
    { k: "chuc_vu", l: t("Chức vụ"), t: "set", v: (r) => r.chuc_vu ?? "", m: "meta" },
    { k: "sdt", l: t("SĐT"), xls: true, v: (r) => r.sdt ?? "" },
    { k: "email_dang_nhap", l: t("Email đăng nhập"), xls: true, v: (r) => r.email_dang_nhap ?? "" },
    {
      k: "quan_ly_ten", l: t("Quản lý trực tiếp"), v: (r) => r.quan_ly_ten ?? "", m: "meta",
      r: (r) => (r.quan_ly_id ? (
        <span className="code-link" title={t("Xem nhóm của quản lý này")} onClick={() => { const ql = rows?.find((x) => x.ma_nv === r.quan_ly_id); setCapDuoiCua(ql ?? { ...r, ma_nv: r.quan_ly_id!, ten_nv: r.quan_ly_ten ?? r.quan_ly_id! }); setLoc("tat-ca"); }}>
          {r.quan_ly_ten ?? r.quan_ly_id}
        </span>
      ) : <span className="muted">-</span>),
    },
    { k: "so_cap_duoi", l: t("Cấp dưới"), al: "r", v: (r) => r.so_cap_duoi, r: (r) => (r.so_cap_duoi ? <span className="code-link" onClick={() => { setCapDuoiCua(r); setLoc("tat-ca"); }}>{fmtSo(r.so_cap_duoi)}</span> : "-"), m: "meta" },
    { k: "so_ts_dang_giu", l: t("TS giữ"), al: "r", v: (r) => r.so_ts_dang_giu, r: (r) => (r.so_ts_dang_giu ? <span className="code-link" onClick={() => navigate("tai-san", { nguoi_dang_giu: r.ma_nv, ten: r.ten_nv })}>{fmtSo(r.so_ts_dang_giu)}</span> : "-"), m: "amt" },
    ...(canEdit && trangThai === "dang-lam"
      ? [{
          k: "tac", l: "",
          r: (r: NhanVienRow) => (
            <div className="row-actions">
              <button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>{t("Sửa")}</button>
              <button className="btn btn-outline btn-sm" onClick={() => setDoiMa(r)}>{t("Đổi mã / gộp")}</button>
              <button className="btn btn-outline btn-sm danger-outline" onClick={() => { setNghiLoi(null); setNghi(r); }}>{t("Nghỉ việc")}</button>
            </div>
          ),
        } as CotBang<NhanVienRow>]
      : []),
  ];

  return (
    <div className="dashboard-container">
      {loi && <div className="alert alert-error">{loi}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<Users size={20} className="text-white" />}
          watermark={<Users size={52} />}
          label={trangThai === "nghi" ? t("Nhân viên đã nghỉ") : t("Nhân viên đang làm việc")}
          value={fmtSo(tk.tong)}
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(dsBoPhan.length)} {t("bộ phận")}</span></div>}
          subtext={t("{x} người đã liên kết tài khoản đăng nhập", { x: fmtSo(tk.co_tk) })}
          onClick={() => setLoc("tat-ca")}
        />
        <KpiCard
          tone="blue-light"
          icon={<Network size={20} className="text-white" />}
          watermark={<Network size={52} />}
          label={t("Quản lý có cấp dưới")}
          value={fmtSo(tk.quan_ly)}
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(tk.chua_co_ql)} {t("NV chưa gán quản lý")}</span></div>}
          onClick={() => setLoc("quan-ly")}
        />
        <KpiCard
          tone="purple"
          icon={<Package size={20} className="text-white" />}
          watermark={<Package size={52} />}
          label={t("Đang giữ tài sản")}
          value={fmtSo(tk.giu_ts)}
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(tk.so_ts_giu)} {t("tài sản")}</span></div>}
          onClick={() => setLoc("giu-ts")}
        />
        {canEdit ? (
          <KpiCard
            tone={etxLoi ? "red" : "blue"}
            icon={<RefreshCw size={20} className="text-white" />}
            watermark={<RefreshCw size={52} />}
            label={t("Đồng bộ nhân sự ETX")}
            value={etx?.last_run_at ? (etxLoi ? t("Lỗi") : fmtNgayGio(etx.last_run_at).slice(0, 10)) : t("Chưa chạy")}
            trend={
              <div className={`kpi-trend ${etxLoi ? "trend-danger" : ""}`}>
                <span className="trend-sub" title={etx?.last_error ?? ""}>
                  {etx?.last_run_at
                    ? etxLoi
                      ? (etx.last_error ?? "").slice(0, 60)
                      : `${fmtNgayGio(etx.last_run_at).slice(11)} · ${fmtSo(etx.changed_count)} NV · ${fmtSo(etx.tai_khoan_count)} TK`
                    : t("Tự động 0h hằng ngày")}
                </span>
              </div>
            }
          />
        ) : (
          <KpiCard
            tone="blue"
            icon={<UserCheck size={20} className="text-white" />}
            watermark={<UserCheck size={52} />}
            label={t("Có tài khoản hệ thống")}
            value={fmtSo(tk.co_tk)}
          />
        )}
      </div>

      {capDuoiCua && (
        <div><span className="chip">{t("Cấp dưới của")} {capDuoiCua.ten_nv}<button type="button" aria-label={t("Bỏ lọc")} onClick={() => setCapDuoiCua(null)}>×</button></span></div>
      )}
      <div>
        <BangDemo<NhanVienRow>
          id="nhan-vien"
          tieuDe={t("Nhân viên")}
          cot={cot}
          dong={rows ?? []}
          khoa={(r) => r.ma_nv}
          bam={(r) => moNhanVien(r.ma_nv)}
          noq
          locBanDau={locBang.F}
          anMacDinh={["sdt", "email_dang_nhap"]}
          trong={rows === null ? t("Đang tải…") : t("Không có nhân viên phù hợp.")}
          tenFile={`Nhan_vien_${homNayVN()}`}
          ngoai={{
            tong, trang, coTrang: 50, onTrang: setTrang, dangTai,
            onLoc: (F, S) => setLocBang({ F, S }),
            giaTri: { bo_phan: dsBoPhan, chuc_vu: thongKe?.chuc_vu ?? [] },
            xuat: async () => (await api.get<{ rows: NhanVienRow[] }>(`/nhan-vien?${qsLoc}`)).rows,
          }}
        />
        {rows !== null && rows.length === 0 && tuKhoa && <div style={{ marginTop: 10 }}><GoiYNvCongTyKhac search={tuKhoa} /></div>}
        {trangThai === "dang-lam" && <div className="field-hint" style={{ marginTop: 8 }}>{t("Gán quản lý trực tiếp sẽ tự tạo kho quản lý cho người đó")}</div>}
      </div>

      <ThanhViec
        buoc={t("Nhân viên")}
        vaiTro={canEdit ? t("Admin · HCNS") : undefined}
        moTa={t("Đồng bộ 1 chiều từ ETX hằng ngày 0h; 1 nhân sự = 1 tài khoản (gộp hồ sơ trùng bằng Đổi mã / gộp)")}
        chinh={canEdit ? { label: <><Plus size={14} /> {t("Thêm nhân viên")} ›</>, onClick: openAdd } : null}
        phu={canEdit ? [{ label: <><RefreshCw size={14} className={dongBo ? "spin" : undefined} /> {dongBo ? t("Đang đồng bộ...") : t("Đồng bộ ETX")}</>, onClick: chayDongBo }] : []}
      />

      {showForm && (
        <Modal title={editingMaNv ? t("Sửa nhân viên") : t("Thêm nhân viên")} onClose={() => setShowForm(false)}>
          <div className="form-grid">
            {(editingMaNv ? (user?.cong_ty.length ?? 0) > 1 : ctTao.canChon) && (
              <TruongCongTy value={form.cong_ty_id} ds={editingMaNv ? (user?.cong_ty ?? []) : ctTao.ds} onChange={(id) => setForm({ ...form, cong_ty_id: id })} />
            )}
            {(user?.cong_ty.length ?? 0) > 1 && (
              <div className="field-group">
                <label className="field-label">{t("Công ty kiêm nhiệm")}</label>
                <div className="row-actions" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
                  {(user?.cong_ty ?? [])
                    .filter((ct) => ct.id !== form.cong_ty_id)
                    .map((ct) => (
                      <label key={ct.id} className="check-label">
                        <input
                          type="checkbox"
                          checked={form.cong_ty_phu.includes(ct.id)}
                          onChange={(e) =>
                            setForm({ ...form, cong_ty_phu: e.target.checked ? [...form.cong_ty_phu, ct.id] : form.cong_ty_phu.filter((x) => x !== ct.id) })
                          }
                        />
                        {ct.ma} - {ct.ten}
                      </label>
                    ))}
                </div>
                <div className="field-hint">
                  {t("Nhân viên thuộc đồng thời các công ty này: nhận cấp phát từ kho mỗi công ty, tài sản tính riêng theo công ty; là quản lý thì có kho QL riêng ở từng công ty.")}
                </div>
              </div>
            )}
            {!editingMaNv && (
              <div className="field-group">
                <label className="field-label">{t("Mã nhân viên *")}</label>
                <input type="text" value={form.ma_nv} onChange={(e) => setForm({ ...form, ma_nv: e.target.value })} autoFocus />
              </div>
            )}
            <div className="field-group">
              <label className="field-label">{t("Họ tên *")}</label>
              <input type="text" value={form.ten_nv} onChange={(e) => setForm({ ...form, ten_nv: e.target.value })} />
              {editingMaNv && rows?.find((x) => x.ma_nv === editingMaNv)?.ma_etx && (
                <span className="small muted">{t("Hồ sơ gắn ETX - họ tên, chức vụ, Gmail theo ETX (lần đồng bộ sau sẽ ghi đè nếu sửa tay).")}</span>
              )}
            </div>
            <div className="field-group">
              <label className="field-label">{t("Bộ phận")}</label>
              <input type="text" list="ds-bo-phan" value={form.bo_phan} onChange={(e) => setForm({ ...form, bo_phan: e.target.value })} />
              <datalist id="ds-bo-phan">
                {dsBoPhan.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
            <div className="field-group">
              <label className="field-label">{t("Chức vụ")}</label>
              <input type="text" value={form.chuc_vu} onChange={(e) => setForm({ ...form, chuc_vu: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">{t("Số điện thoại")}</label>
              <input type="tel" value={form.sdt} onChange={(e) => setForm({ ...form, sdt: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">{t("Email đăng nhập")}</label>
              <input type="email" value={form.email_dang_nhap} onChange={(e) => setForm({ ...form, email_dang_nhap: e.target.value })} placeholder={t("Nếu có tài khoản hệ thống")} />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">{t("Quản lý trực tiếp (gán sẽ tự tạo kho quản lý cho người đó)")}</label>
            <SearchSelect
              options={[
                { value: "", label: t("-- Không có --") },
                ...dsQuanLy.filter((n) => n.ma_nv !== form.ma_nv).map((n) => ({ value: n.ma_nv, label: `${n.ten_nv} (${n.ma_nv})` })),
              ]}
              value={form.quan_ly_id}
              onChange={(v) => setForm({ ...form, quan_ly_id: v })}
              placeholder={t("Tìm quản lý...")}
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setShowForm(false)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" disabled={saving} onClick={submitForm}>
              {saving ? t("Đang lưu...") : t("Lưu")}
            </button>
          </div>
        </Modal>
      )}

      {doiMa && (
        <DoiMaNhanVienModal
          nv={doiMa}
          onClose={() => setDoiMa(null)}
          onXong={(ma) => {
            setDoiMa(null);
            setMsg(t("Đã cập nhật hồ sơ {ten_nv} → mã {ma}.", { ten_nv: doiMa.ten_nv, ma }));
            load();
          }}
        />
      )}

      {nghi && (
        <Modal title={t("Đánh dấu nghỉ việc")} onClose={() => setNghi(null)}>
          <p>
            {t("Đánh dấu")} <b>{nghi.ten_nv}</b> ({nghi.ma_nv}{t(") nghỉ việc? Nhân viên sẽ không còn xuất hiện trong danh sách chọn người nhận.")}
          </p>
          {nghi.so_ts_dang_giu > 0 && (
            <div className="alert alert-error">
              {t("Đang giữ")} {fmtSo(nghi.so_ts_dang_giu)} {t("tài sản - cần lập phiếu thu hồi trước.")}{" "}
              <button type="button" className="link-btn" onClick={() => navigate("tai-san", { nguoi_dang_giu: nghi.ma_nv, ten: nghi.ten_nv })}>
                {t("Xem tài sản")}
              </button>
            </div>
          )}
          {nghi.so_cap_duoi > 0 && <div className="alert alert-warning">{t("Đang quản lý")} {fmtSo(nghi.so_cap_duoi)} {t("nhân viên - nên gán quản lý mới cho nhóm này.")}</div>}
          {nghiLoi && <div className="alert alert-error">{nghiLoi}</div>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setNghi(null)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" disabled={nghi.so_ts_dang_giu > 0} onClick={xacNhanNghi}>
              {t("Xác nhận nghỉ việc")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
