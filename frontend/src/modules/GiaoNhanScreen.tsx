import { t } from "../lib/i18n";
import { NvLink } from "../components/LienKet";
import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeftRight, CalendarDays, ChevronDown, Download, Laptop, Plus, UserCheck } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Modal } from "../components/Modal";
import { ChonTep } from "../components/DinhKem";
import { taiLenTepCho, type TepCho } from "../lib/dinhKem";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { FilterTabs } from "../components/FilterTabs";
import { SearchSelect } from "../components/SearchSelect";
import { StatusBadge } from "../components/StatusBadge";
import { useChiTiet } from "../components/ChiTiet";
import { useDuLieuChung } from "../lib/duLieuChung";
import { useNav } from "../lib/navigation";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { fmtNgayGio, fmtSo, homNayVN } from "../lib/format";
import { LOAI_GIAO_NHAN, LOAI_KHO, isHcns, laKhoPhatChung, laKhoTon, nvThuocCt, thongBaoLoi } from "../lib/nhan";
import { GoiYNvCongTyKhac, XacNhanNvKhacCongTy, type GoiY } from "../components/GoiYNvCongTyKhac";
import type { LoaiKho } from "../types";
import { PhanTrang, useTrangKhach } from "../components/PhanTrang";
import { GhiChuO, LoaiChip, NgayCho } from "../components/NoiBat";
import { ChonLoc } from "../components/ChonLoc";
import { BangDemo, type CotBang, type Loc } from "../gd/Bang";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";

interface NhanVienRow {
  ma_nv: string;
  ten_nv: string;
  cong_ty_id?: number;
  cong_ty_ids?: number[];
}
interface KhoRow {
  id: number;
  ten_kho: string;
  loai: LoaiKho;
  bat_tat: number;
  cong_ty_id: number;
  cong_ty_ma?: string;
}
interface CcdcRow {
  id: string;
  ten_ccdc: string;
  trang_thai_hien_tai: string;
  nguoi_dang_giu: string | null;
  kho_id: number | null;
}
interface PhieuRow {
  ghi_chu: string | null;
  id: string;
  ma_phieu: string | null;
  loai_phieu: string;
  nhan_vien_ten: string | null;
  nhan_vien_id: string | null;
  nhan_vien_nhan_moi_id: string | null;
  nhan_vien_nhan_moi_ten: string | null;
  tu_kho_id: number | null;
  tu_kho_ten: string | null;
  den_kho_id: number | null;
  den_kho_ten: string | null;
  nguoi_lap: string;
  ngay_lap: string;
  da_xac_nhan: number;
  trang_thai_duyet: string | null;
  so_luong_ccdc: number;
  tom_tat: string | null;
}
type Loai = "Cap phat" | "Thu hoi" | "Dieu chuyen" | "Chuyen kho";
type TabXacNhan = "tat-ca" | "cho" | "xong";

const MO_TA_LOAI: Record<Loai, string> = {
  "Cap phat": t("kho → nhân viên"),
  "Thu hoi": t("nhân viên → kho"),
  "Dieu chuyen": t("nhân viên → nhân viên"),
  "Chuyen kho": "kho → kho",
};

/** Tu / den cua phieu - nhan vien bam mo ho so nhan vien. */
function tuDen(p: PhieuRow): [ReactNode, ReactNode] {
  const giu = p.nhan_vien_ten ? <NvLink ma={p.nhan_vien_id} ten={p.nhan_vien_ten} /> : null;
  if (p.loai_phieu === "Cap phat") return [p.tu_kho_ten, giu];
  if (p.loai_phieu === "Thu hoi") return [giu, p.den_kho_ten];
  if (p.loai_phieu === "Dieu chuyen") return [giu, p.nhan_vien_nhan_moi_ten ? <NvLink ma={p.nhan_vien_nhan_moi_id} ten={p.nhan_vien_nhan_moi_ten} /> : null];
  return [p.tu_kho_ten, p.den_kho_ten];
}

/** Tu / den dang chu (xuat Excel). */
function tuDenChu(p: PhieuRow): [string, string] {
  const giu = p.nhan_vien_ten ?? "";
  if (p.loai_phieu === "Cap phat") return [p.tu_kho_ten ?? "", giu];
  if (p.loai_phieu === "Thu hoi") return [giu, p.den_kho_ten ?? ""];
  if (p.loai_phieu === "Dieu chuyen") return [giu, p.nhan_vien_nhan_moi_ten ?? ""];
  return [p.tu_kho_ten ?? "", p.den_kho_ten ?? ""];
}

/** Nhan trang thai xac nhan / duyet (giong cot "Xac nhan" cua bang). */
function trangThaiChu(p: PhieuRow): string {
  if (p.trang_thai_duyet === "Cho ke toan duyet") return t("Chờ kế toán duyệt");
  if (p.trang_thai_duyet === "Ke toan tu choi") return t("Kế toán từ chối");
  if (p.da_xac_nhan) return t("Đã xác nhận");
  return quaHan(p.ngay_lap) ? t("Quá 48 giờ") : t("Chờ xác nhận");
}

const quaHan = (ngay: string) => Date.now() + 7 * 3600e3 - Date.parse(`${ngay.replace(" ", "T")}Z`) > 48 * 3600e3;

// Giao nhan TAI SAN CO DINH (cap phat / thu hoi / dieu chuyen / chuyen kho). Quyen that kiem o server
// (thu kho nguon/dich, QL chi trong nhom); danh sach loc theo pham vi o server.
export function GiaoNhanScreen() {
  const auth = useAuth();
  const { params } = useNav();
  const { moPhieu } = useChiTiet();
  const { viec, reload: reloadViec } = useDuLieuChung();
  const user = auth.status === "authenticated" ? auth.user : null;
  const myKho = useMemo(() => (user?.kho_phu_trach ?? []).filter(laKhoTon), [user]);
  const toanQuyen = !!user && (isHcns(user) || myKho.some(laKhoPhatChung));

  const [phieus, setPhieus] = useState<PhieuRow[] | null>(null);
  const [choXacNhan, setChoXacNhan] = useState<PhieuRow[]>([]);
  // v1.012 bang kieu Excel: tai ca danh sach phieu, loc / sap xep tren tieu de cot. Bo loc ban dau tu link (thang / loai / chua xac nhan) hoac bam KPI.
  const thangNay = params.thang ?? (params.da_xac_nhan === "0" || params.loai ? "" : homNayVN().slice(0, 7));
  const locTuParams = (): Loc => {
    const F: Loc = {};
    if (thangNay) F.ngay_lap = [`${thangNay}-01`, `${thangNay}-31`];
    if (params.loai && LOAI_GIAO_NHAN[params.loai]) F.loai = [LOAI_GIAO_NHAN[params.loai]];
    if (params.da_xac_nhan === "0") F.xac_nhan = [t("Chờ xác nhận"), t("Quá 48 giờ"), t("Chờ kế toán duyệt")];
    return F;
  };
  const [locBd, setLocBd] = useState<{ key: number; F: Loc }>(() => ({ key: 0, F: locTuParams() }));
  const datLoc = (F: Loc) => setLocBd((x) => ({ key: x.key + 1, F }));
  const [showForm, setShowForm] = useState(false);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);

  const load = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    try {
      const [ds, cho] = await Promise.all([
        api.get<{ rows: PhieuRow[] }>("/phieu-giao-nhan"),
        api.get<{ rows: PhieuRow[] }>("/phieu-giao-nhan?da_xac_nhan=0"),
      ]);
      setPhieus(ds.rows);
      setChoXacNhan(cho.rows);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được danh sách phiếu.")));
      setPhieus([]);
    } finally {
      setDangTai(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  const choToi = (viec?.rows ?? []).filter((r) => r.hanh_dong === "xac_nhan_gn");
  const thangKpi = homNayVN().slice(0, 7);
  const phieuThang = (phieus ?? []).filter((p) => p.ngay_lap?.startsWith(thangKpi));
  const soTs = phieuThang.reduce((s, p) => s + p.so_luong_ccdc, 0);
  const choQuaHan = choXacNhan.filter((p) => quaHan(p.ngay_lap)).length;
  const tenThang = `${thangKpi.slice(5)}/${thangKpi.slice(0, 4)}`;

  if (!user) return null;
  const loaiCoTheChon: Loai[] = myKho.length ? ["Cap phat", "Thu hoi", "Dieu chuyen", "Chuyen kho"] : ["Dieu chuyen"];

  const loaiChu = (p: PhieuRow) => (p.trang_thai_duyet ? t("Chuyển công ty") : (LOAI_GIAO_NHAN[p.loai_phieu] ?? p.loai_phieu));
  const cot: CotBang<PhieuRow>[] = [
    { k: "ma_phieu", l: t("Mã phiếu"), t: "text", v: (p) => p.ma_phieu ?? p.id, r: (p) => <MaCopy ma={p.ma_phieu ?? p.id.slice(0, 8)} onMo={() => moPhieu("giao_nhan", p.id)} />, m: "title" },
    { k: "loai", l: t("Loại"), t: "set", v: loaiChu, r: (p) => <LoaiChip loai={p.trang_thai_duyet ? "Chuyen cong ty" : p.loai_phieu} nhan={loaiChu(p)} />, m: "sub" },
    { k: "tu", l: t("Từ"), t: "set", v: (p) => tuDenChu(p)[0], r: (p) => tuDen(p)[0] ?? "-", m: "sub" },
    { k: "den", l: t("Đến"), t: "set", v: (p) => tuDenChu(p)[1], r: (p) => tuDen(p)[1] ?? "-", m: "sub" },
    { k: "so_luong_ccdc", l: t("Số TS"), t: "num", al: "r", m: "amt" },
    { k: "tom_tat", l: t("Tài sản"), t: "text", r: (p) => <span className="o-gon" title={p.tom_tat ?? ""}>{p.tom_tat}</span> },
    { k: "ngay_lap", l: t("Ngày lập"), t: "date", v: (p) => p.ngay_lap?.slice(0, 10), x: (p) => p.ngay_lap, r: (p) => <NgayCho ngay={p.ngay_lap} dangCho={!p.da_xac_nhan && p.trang_thai_duyet !== "Ke toan tu choi"} />, m: "meta" },
    {
      k: "xac_nhan", l: t("Xác nhận"), t: "set", v: trangThaiChu, m: "badge",
      r: (p) => {
        const tre = !p.da_xac_nhan && quaHan(p.ngay_lap);
        if (p.trang_thai_duyet === "Cho ke toan duyet") return <StatusBadge label={t("Chờ kế toán duyệt")} tone="warning" />;
        if (p.trang_thai_duyet === "Ke toan tu choi") return <StatusBadge label={t("Kế toán từ chối")} tone="danger" />;
        if (p.da_xac_nhan) return <StatusBadge label={t("Đã xác nhận")} tone="success" />;
        return <StatusBadge label={tre ? t("Quá 48 giờ") : t("Chờ xác nhận")} tone={tre ? "danger" : "warning"} />;
      },
    },
    { k: "nguoi_lap", l: t("Người lập"), t: "set", m: "meta" },
    { k: "ghi_chu", l: t("Ghi chú"), t: "text", r: (p) => <GhiChuO text={p.ghi_chu} /> },
  ];

  return (
    <div className="dashboard-container">
      <PageHeader title={t("Điều chuyển tài sản")} />

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<CalendarDays size={20} className="text-white" />}
          watermark={<ArrowLeftRight size={52} />}
          label={t("Phiếu {tenThang}", { tenThang })}
          value={fmtSo(phieuThang.length)}
          trend={
            <div className="kpi-trend">
              <span className="trend-sub">
                {Object.entries(LOAI_GIAO_NHAN)
                  .map(([k, v]) => `${phieuThang.filter((p) => p.loai_phieu === k).length} ${v.toLowerCase()}`)
                  .join(" · ")}
              </span>
            </div>
          }
          onClick={() => datLoc({ ngay_lap: [`${thangKpi}-01`, `${thangKpi}-31`] })}
        />
        <KpiCard
          tone="blue"
          icon={<Laptop size={20} className="text-white" />}
          watermark={<Laptop size={52} />}
          label={t("Tài sản đã luân chuyển")}
          value={fmtSo(soTs)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("Tổng tài sản trên các phiếu")} {tenThang}</span></div>}
        />
        <KpiCard
          tone={choQuaHan ? "red" : "yellow"}
          icon={<AlertTriangle size={20} className="text-white" />}
          watermark={<AlertTriangle size={52} />}
          label={t("Chưa xác nhận nhận")}
          value={fmtSo(choXacNhan.length)}
          tangLaXau
          trend={
            <div className={`kpi-trend ${choQuaHan ? "trend-danger" : ""}`}>
              <span className="trend-bold">{fmtSo(choQuaHan)}</span>
              <span className="trend-sub">{t("phiếu quá 48 giờ (mọi tháng)")}</span>
            </div>
          }
          onClick={() => datLoc({ xac_nhan: [t("Chờ xác nhận"), t("Quá 48 giờ"), t("Chờ kế toán duyệt")] })}
        />
        <KpiCard
          tone="purple"
          icon={<UserCheck size={20} className="text-white" />}
          watermark={<UserCheck size={52} />}
          label={t("Chờ tôi xác nhận")}
          value={fmtSo(choToi.length)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("Bấm mã phiếu để xác nhận đã nhận")}</span></div>}
          onClick={choToi[0] ? () => moPhieu("giao_nhan", choToi[0].id) : undefined}
        />
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {loi && <div className="alert alert-error">{loi}</div>}

      <div>
        <BangDemo<PhieuRow>
          key={locBd.key}
          id="giao-nhan-tscd"
          tieuDe={t("Phiếu giao nhận tài sản cố định")}
          cot={cot}
          dong={phieus ?? []}
          trong={phieus === null ? t("Đang tải…") : t("Không có phiếu nào khớp bộ lọc")}
          bam={(p) => moPhieu("giao_nhan", p.id)}
          locBanDau={locBd.F}
          anMacDinh={["nguoi_lap"]}
          soDongTrang={[20, 50, 100]}
          tenFile={`Giao_nhan_TSCD_${homNayVN()}`}
        />
      </div>

      <ThanhViec
        buoc={t("Giao nhận tài sản")}
        vaiTro={toanQuyen ? t("HCNS · thủ kho") : t("Quản lý")}
        moTa={choToi.length ? t("{x} phiếu chờ bạn xác nhận đã nhận", { x: choToi.length }) : t("Cấp phát / thu hồi / điều chuyển / chuyển kho — bên nhận xác nhận trong 48 giờ")}
        chinh={choToi.length
          ? { label: <>{t("Xác nhận phiếu chờ tôi")} ›</>, onClick: () => moPhieu("giao_nhan", choToi[0].id) }
          : { label: <><Plus size={14} /> {t("Lập phiếu giao nhận")} ›</>, onClick: () => setShowForm(true) }}
        phu={choToi.length ? [{ label: <><Plus size={14} /> {t("Lập phiếu giao nhận")}</>, onClick: () => setShowForm(true) }] : []}
      />

      {showForm && (
        <LapPhieuModal
          loaiCoTheChon={loaiCoTheChon}
          toanQuyen={toanQuyen}
          onClose={() => setShowForm(false)}
          onDone={async (id, loai) => {
            setShowForm(false);
            setMsg(
              t("Đã lập phiếu {x}{x2}", { x: LOAI_GIAO_NHAN[loai].toLowerCase(), x2: loai === "Cap phat" || loai === "Dieu chuyen" ? t(" - chờ nhân viên xác nhận đã nhận.") : t(" - chờ kho nhận xác nhận.") }),
            );
            baoThayDoi();
            await reloadViec();
            moPhieu("giao_nhan", id);
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
function LapPhieuModal({
  loaiCoTheChon,
  toanQuyen,
  onClose,
  onDone,
}: {
  loaiCoTheChon: Loai[];
  toanQuyen: boolean;
  onClose: () => void;
  onDone: (id: string, loai: Loai) => void;
}) {
  const auth = useAuth();
  const user = auth.status === "authenticated" ? auth.user : null;
  const myKho = useMemo(() => (user?.kho_phu_trach ?? []).filter(laKhoTon), [user]);
  const [nhanViens, setNhanViens] = useState<NhanVienRow[]>([]);
  // Tang de tai lai danh sach nhan vien (vd vua them kiem nhiem tu goi y "co o cong ty khac").
  const [taiNv, setTaiNv] = useState(0);
  // Chon nhan vien khac cong ty -> popup xac nhan; `o` = o chon dang dung (nguoi nhan / nguoi nhan moi).
  const [nvKhac, setNvKhac] = useState<{ nv: GoiY; ct: { id: number; ma: string }; o: "nhan" | "moi" } | null>(null);
  const [khoAll, setKhoAll] = useState<KhoRow[]>([]);
  const [ccdcs, setCcdcs] = useState<CcdcRow[] | null>(null);
  const [loai, setLoai] = useState<Loai>(loaiCoTheChon[0]);
  const [tuKho, setTuKho] = useState<number | "">(myKho[0]?.id ?? "");
  const [denKho, setDenKho] = useState<number | "">("");
  const [nhanVienId, setNhanVienId] = useState("");
  const [nhanVienMoiId, setNhanVienMoiId] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [timTs, setTimTs] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [tep, setTep] = useState<TepCho[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ rows: NhanVienRow[] }>("/nhan-vien?gon=1"),
      api.get<{ rows: CcdcRow[] }>("/ccdc"),
      // Kho nhan cua phieu Chuyen kho: moi cong ty (khac cong ty = chuyen cong ty, KT duyet).
      api.get<{ rows: KhoRow[] }>("/kho/dich"),
      api.get<{ rows: NhanVienRow[] }>("/nhan-vien/cap-duoi"),
    ])
      .then(([nv, cc, k, cd]) => {
        // QL thuan: chi chinh minh + cap duoi truc tiep.
        if (!toanQuyen && user?.ma_nv) {
          const self = nv.rows.find((n) => n.ma_nv === user.ma_nv);
          setNhanViens([...(self ? [self] : []), ...cd.rows]);
        } else setNhanViens(nv.rows);
        setCcdcs(cc.rows);
        setKhoAll(k.rows.filter((x) => x.bat_tat && laKhoTon(x)));
      })
      .catch((e) => setError(thongBaoLoi(e, t("Không tải được dữ liệu."))));
  }, [toanQuyen, user, taiNv]);

  // Da phap nhan: nhan vien cung cong ty voi kho (cap phat: kho nguon, thu hoi: kho nhan); dieu chuyen: nguoi nhan
  // moi cung cong ty nguoi dang giu.
  const congTyKho = (id: number | "") => myKho.find((k) => k.id === id)?.cong_ty_id ?? khoAll.find((k) => k.id === id)?.cong_ty_id;
  const congTyLoai = loai === "Cap phat" ? congTyKho(tuKho) : loai === "Thu hoi" ? congTyKho(denKho) : undefined;
  const loc = (ct: number | undefined) => (n: NhanVienRow) => nvThuocCt(n, ct);
  const nvOptions = useMemo(
    () => nhanViens.filter(loc(congTyLoai)).map((n) => ({ value: n.ma_nv, label: `${n.ten_nv} (${n.ma_nv})` })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nhanViens, congTyLoai],
  );
  const ctNguoiGiu = nhanViens.find((n) => n.ma_nv === nhanVienId)?.cong_ty_id;
  const nvMoiOptions = useMemo(
    () => nhanViens.filter(loc(ctNguoiGiu)).map((n) => ({ value: n.ma_nv, label: `${n.ten_nv} (${n.ma_nv})` })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nhanViens, ctNguoiGiu],
  );
  const ctNguon = congTyKho(tuKho);
  const denRow = khoAll.find((k) => k.id === denKho);
  const chuyenCongTy = loai === "Chuyen kho" && !!denRow && ctNguon != null && denRow.cong_ty_id !== ctNguon;
  const eligible = useMemo(() => {
    const ds = ccdcs ?? [];
    let kq: CcdcRow[];
    if (loai === "Cap phat" || loai === "Chuyen kho") kq = ds.filter((c) => c.trang_thai_hien_tai === "Trong kho" && c.kho_id === tuKho);
    else if (!nhanVienId) kq = [];
    else kq = ds.filter((c) => c.trang_thai_hien_tai === "Dang cap phat" && c.nguoi_dang_giu === nhanVienId);
    const t = timTs.trim().toLowerCase();
    return t ? kq.filter((c) => c.id.toLowerCase().includes(t) || c.ten_ccdc.toLowerCase().includes(t)) : kq;
  }, [ccdcs, loai, tuKho, nhanVienId, timTs]);

  function doiLoai(l: Loai) {
    setLoai(l);
    setSelected(new Set());
    setNhanVienId("");
    setNhanVienMoiId("");
    setDenKho(l === "Thu hoi" ? (myKho[0]?.id ?? "") : "");
  }

  async function submit() {
    if ((loai === "Cap phat" || loai === "Chuyen kho") && !tuKho) return setError(t("Chọn kho nguồn."));
    if ((loai === "Thu hoi" || loai === "Chuyen kho") && !denKho) return setError(t("Chọn kho nhận."));
    if (loai !== "Chuyen kho" && !nhanVienId) return setError(t("Chọn nhân viên."));
    if (loai === "Dieu chuyen" && !nhanVienMoiId) return setError(t("Chọn nhân viên nhận mới."));
    if (selected.size === 0) return setError(t("Chọn ít nhất 1 tài sản."));
    setSaving(true);
    setError(null);
    try {
      const r = await api.post<{ id: string }>("/phieu-giao-nhan", {
        loai_phieu: loai,
        tu_kho_id: loai === "Cap phat" || loai === "Chuyen kho" ? tuKho : null,
        den_kho_id: loai === "Thu hoi" || loai === "Chuyen kho" ? denKho : null,
        nhan_vien_id: loai === "Chuyen kho" ? null : nhanVienId,
        nhan_vien_nhan_moi_id: loai === "Dieu chuyen" ? nhanVienMoiId : null,
        ghi_chu: ghiChu || undefined,
        items: [...selected].map((ccdc_id) => ({ ccdc_id })),
      });
      // Tep loi van mo phieu binh thuong - nguoi dung tai lai trong popup chi tiet phieu.
      if (tep.length) await taiLenTepCho("giao_nhan", r.id, tep);
      onDone(r.id, loai);
    } catch (e) {
      setError(thongBaoLoi(e, t("Không tạo được phiếu - vui lòng thử lại.")));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal size="lg" title={t("Lập phiếu giao nhận tài sản")} onClose={onClose}>
      <div className="form-grid">
        <div className="field-group">
          <label className="field-label">{t("Loại phiếu")}</label>
          <ChonLoc value={loai} onChange={(e) => doiLoai(e.target.value as Loai)}>
            {loaiCoTheChon.map((l) => (
              <option key={l} value={l}>
                {LOAI_GIAO_NHAN[l]} ({MO_TA_LOAI[l]})
              </option>
            ))}
          </ChonLoc>
        </div>
        {(loai === "Cap phat" || loai === "Chuyen kho") && (
          <div className="field-group">
            <label className="field-label">{t("Kho nguồn")}</label>
            <ChonLoc
              value={tuKho}
              onChange={(e) => {
                setTuKho(Number(e.target.value));
                setSelected(new Set());
              }}
            >
              {myKho.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.ten_kho} ({LOAI_KHO[k.loai]})
                </option>
              ))}
            </ChonLoc>
          </div>
        )}
        {loai !== "Chuyen kho" && (
          <div className="field-group">
            <label className="field-label">{loai === "Cap phat" ? t("Nhân viên nhận") : t("Nhân viên đang giữ")}</label>
            <SearchSelect
              options={nvOptions}
              value={nhanVienId}
              onChange={(v) => {
                setNhanVienId(v);
                setSelected(new Set());
              }}
              placeholder={t("Tìm nhân viên...")}
              khiRong={(q) =>
                loai === "Cap phat" ? (
                  <GoiYNvCongTyKhac gon search={q} congTyId={congTyLoai} onDaThem={() => setTaiNv((x) => x + 1)} onChon={(nv, ct) => setNvKhac({ nv, ct, o: "nhan" })} />
                ) : null
              }
            />
          </div>
        )}
        {loai === "Dieu chuyen" && (
          <div className="field-group">
            <label className="field-label">{t("Nhân viên nhận mới")}</label>
            <SearchSelect
              options={nvMoiOptions}
              value={nhanVienMoiId}
              onChange={setNhanVienMoiId}
              placeholder={t("Tìm nhân viên...")}
              khiRong={(q) => (
                <GoiYNvCongTyKhac gon search={q} congTyId={ctNguoiGiu} onDaThem={() => setTaiNv((x) => x + 1)} onChon={(nv, ct) => setNvKhac({ nv, ct, o: "moi" })} />
              )}
            />
          </div>
        )}
        {(loai === "Thu hoi" || loai === "Chuyen kho") && (
          <div className="field-group">
            <label className="field-label">{t("Kho nhận")}</label>
            <ChonLoc value={denKho} onChange={(e) => setDenKho(e.target.value ? Number(e.target.value) : "")}>
              <option value="">{t("-- Chọn kho --")}</option>
              {loai === "Thu hoi"
                ? myKho.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.ten_kho} ({LOAI_KHO[k.loai]})
                    </option>
                  ))
                : khoAll
                    .filter((k) => k.id !== tuKho)
                    .map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.ten_kho} ({LOAI_KHO[k.loai]})
                      </option>
                    ))}
            </ChonLoc>
            {chuyenCongTy && (
              <div className="field-hint text-orange">
                {t("Chuyển tài sản sang công ty {x}: chờ Kế toán công ty nguồn duyệt, tài sản ở nguyên kho nguồn tới khi được duyệt.", { x: denRow?.cong_ty_ma ?? "" })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="field-group">
        <label className="field-label">
          {t("Chọn tài sản (")}{selected.size} {t("đã chọn /")} {eligible.length} {t("phù hợp)")}
        </label>
        <input type="text" placeholder={t("Lọc theo mã, tên tài sản...")} value={timTs} onChange={(e) => setTimTs(e.target.value)} />
        <div className="pick-list">
          {ccdcs === null && <div className="muted small">{t("Đang tải…")}</div>}
          {ccdcs !== null && eligible.length === 0 && (
            <div className="muted small">{loai === "Cap phat" || loai === "Chuyen kho" ? t("Kho nguồn không có tài sản trong kho.") : nhanVienId ? t("Nhân viên không giữ tài sản nào.") : t("Chọn nhân viên trước.")}</div>
          )}
          {eligible.length > 0 && (
            <label className="check-label pick-all">
              <input
                type="checkbox"
                checked={eligible.every((c) => selected.has(c.id))}
                onChange={(e) => {
                  const n = new Set(selected);
                  eligible.forEach((c) => (e.target.checked ? n.add(c.id) : n.delete(c.id)));
                  setSelected(n);
                }}
              />
              {t("Chọn tất cả đang hiển thị")}
            </label>
          )}
          {eligible.map((c) => (
            <label key={c.id} className="check-label">
              <input
                type="checkbox"
                checked={selected.has(c.id)}
                onChange={() => {
                  const n = new Set(selected);
                  if (n.has(c.id)) n.delete(c.id);
                  else n.add(c.id);
                  setSelected(n);
                }}
              />
              <span className="code-text">{c.id}</span> {c.ten_ccdc}
            </label>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">{t("Ghi chú")}</label>
        <textarea rows={2} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} />
      </div>
      <ChonTep tep={tep} onDoi={setTep} loaiMacDinh="Bang chung" />
      {error && <div className="alert alert-error">{error}</div>}
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>
          {t("Huỷ")}
        </button>
        <button className="btn btn-primary" disabled={saving} onClick={submit}>
          {saving ? t("Đang lưu...") : t("Tạo phiếu ({size} TS)", { size: selected.size })}
        </button>
      </div>
      {nvKhac && (
        <XacNhanNvKhacCongTy
          nv={nvKhac.nv}
          ct={nvKhac.ct}
          onClose={() => setNvKhac(null)}
          onXong={(ma) => {
            if (nvKhac.o === "nhan") {
              setNhanVienId(ma);
              setSelected(new Set());
            } else setNhanVienMoiId(ma);
            setNvKhac(null);
            setTaiNv((x) => x + 1);
          }}
        />
      )}
    </Modal>
  );
}
