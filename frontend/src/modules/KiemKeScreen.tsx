import { t } from "../lib/i18n";
import { CanhBaoNghiViec } from "../components/CanhBaoNghiViec";
import { NvLink } from "../components/LienKet";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, ClipboardList, Download, ListChecks, Plus, QrCode, Search } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { FilterTabs } from "../components/FilterTabs";
import { SearchSelect } from "../components/SearchSelect";
import { StatusBadge } from "../components/StatusBadge";
import { QrScannerModal } from "../components/QrScanner";
import { useChiTiet } from "../components/ChiTiet";
import { useDuLieuChung } from "../lib/duLieuChung";
import { GhiChuO } from "../components/NoiBat";
import { useNav } from "../lib/navigation";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { fmtNgay, fmtNgayGio, fmtSo, homNayVN } from "../lib/format";
import { isHcns, thongBaoLoi, TINH_TRANG_KIEM_KE, TRANG_THAI_TS } from "../lib/nhan";
import { TruongCongTy } from "../components/ChonCongTy";
import { congTyMacDinh, hienCongTy, maCongTy } from "../lib/congTy";
import { ChonLoc } from "../components/ChonLoc";
import { BangDemo, type CotBang } from "../gd/Bang";
import { useThanhTren } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";

interface DotRow {
  id: string;
  ma_phieu: string | null;
  ten_dot: string;
  ngay_bat_dau: string;
  ngay_ket_thuc: string | null;
  trang_thai: string;
  nguoi_tao: string;
  so_luong_da_kiem: number;
  cong_ty_id: number;
}
interface CcdcRow {
  id: string;
  ten_ccdc: string;
  trang_thai_hien_tai: string;
  nguoi_dang_giu: string | null;
  nguoi_dang_giu_ten: string | null;
  ten_kho: string | null;
  cong_ty_id: number;
}
interface NhanVienRow {
  ma_nv: string;
  ten_nv: string;
  dang_lam_viec?: number;
}
interface KiemKeItem {
  id: number;
  ccdc_id: string;
  ten_ccdc: string;
  trang_thai_hien_tai: string;
  he_thong_nguoi_giu: string | null;
  he_thong_nguoi_giu_ten: string | null;
  tinh_trang_thuc_te: string;
  nguoi_dang_giu_thuc_te: string | null;
  nguoi_dang_giu_thuc_te_ten: string | null;
  ghi_chu: string | null;
  kiem_ke_luc?: string | null;
}

// TS can kiem = dang quan ly (khong tinh da thanh ly / tieu huy / cho duyet nhap).
const CAN_KIEM = (c: CcdcRow) => !["Da thanh ly", "Da tieu huy", "Cho duyet nhap"].includes(c.trang_thai_hien_tai);

// Kiem ke chi GHI NHAN chenh lech - khong tu sua trang thai / nguoi giu (sua that qua phieu giao nhan
// dieu chinh, co nguoi chiu trach nhiem - quy tac CLAUDE.md).
export function KiemKeScreen() {
  const auth = useAuth();
  const { params } = useNav();
  const user = auth.status === "authenticated" ? auth.user : null;
  const hc = !!user && isHcns(user);
  const [dots, setDots] = useState<DotRow[] | null>(null);
  const [activeDotId, setActiveDotId] = useState<string | null>(params.dot ?? null);
  const [showNew, setShowNew] = useState(false);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [tongTs, setTongTs] = useState<number | null>(null);
  const [chenhLechGanNhat, setChenhLechGanNhat] = useState<number | null>(null);

  const loadDots = useCallback(async () => {
    setDangTai(true);
    try {
      const [res, tk] = await Promise.all([
        api.get<{ rows: DotRow[] }>("/dot-kiem-ke"),
        api.get<{ theo_trang_thai: { trang_thai: string; so_luong: number }[] }>("/ccdc/thong-ke"),
      ]);
      setDots(res.rows);
      setTongTs(tk.theo_trang_thai.filter((t) => !["Da thanh ly", "Da tieu huy", "Cho duyet nhap"].includes(t.trang_thai)).reduce((s, t) => s + t.so_luong, 0));
      const ganNhat = res.rows[0];
      if (ganNhat) {
        const d = await api.get<{ items: KiemKeItem[] }>(`/dot-kiem-ke/${encodeURIComponent(ganNhat.id)}`);
        setChenhLechGanNhat(d.items.filter((i) => i.tinh_trang_thuc_te !== "Dung vi tri").length);
      } else setChenhLechGanNhat(0);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được đợt kiểm kê.")));
      setDots([]);
    } finally {
      setDangTai(false);
    }
  }, []);
  useEffect(() => {
    loadDots();
  }, [loadDots]);
  useKhiThayDoi(loadDots);

  // v1.013 (demo): mo man Kiem ke -> vao thang dot dang thuc hien (moi nhat); "Quay lai" ve danh sach dot va khong tu mo lai
  const [daTuMo, setDaTuMo] = useState(!!params.dot);
  if (!daTuMo && dots) {
    setDaTuMo(true);
    const mo = dots.find((d) => d.trang_thai === "Dang thuc hien");
    if (mo) setActiveDotId(mo.id);
  }
  const activeDot = dots?.find((d) => d.id === activeDotId) ?? null;
  if (activeDot) return <ChiTietDot dot={activeDot} onBack={() => setActiveDotId(null)} onDoi={loadDots} />;

  const dangLam = (dots ?? []).filter((d) => d.trang_thai === "Dang thuc hien");
  const xong = (dots ?? []).filter((d) => d.trang_thai === "Da hoan tat");
  const ganNhat = dots?.[0];
  const ttDot = (d: DotRow) => (d.trang_thai === "Da hoan tat" ? t("Đã hoàn tất") : t("Đang thực hiện"));
  const cotDot: CotBang<DotRow>[] = [
    { k: "ma_phieu", l: t("Mã đợt"), t: "text", v: (d) => d.ma_phieu ?? d.id, r: (d) => <MaCopy ma={d.ma_phieu ?? d.id.slice(0, 8)} onMo={() => setActiveDotId(d.id)} />, m: "title" },
    { k: "ten_dot", l: t("Tên đợt"), t: "text", r: (d) => <span className="strong">{d.ten_dot}{hienCongTy(user) && <span className="muted small"> · {maCongTy(user, d.cong_ty_id)}</span>}</span>, m: "sub" },
    { k: "ngay_bat_dau", l: t("Bắt đầu"), t: "date", m: "meta" },
    { k: "ngay_ket_thuc", l: t("Kết thúc"), t: "date", m: "meta" },
    { k: "so_luong_da_kiem", l: t("Đã kiểm"), t: "num", al: "r", r: (d) => <>{fmtSo(d.so_luong_da_kiem)}{tongTs ? <span className="muted small"> / {fmtSo(tongTs)}</span> : null}</>, m: "amt" },
    { k: "trang_thai", l: t("Trạng thái"), t: "set", v: ttDot, r: (d) => <StatusBadge label={ttDot(d)} tone={d.trang_thai === "Da hoan tat" ? "success" : "warning"} />, m: "badge" },
    { k: "nguoi_tao", l: t("Người tạo"), t: "set", xls: true },
  ];

  return (
    <div className="dashboard-container">
      <PageHeader title={t("Kiểm kê tài sản")} />
      {loi && <div className="alert alert-error">{loi}</div>}

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<ClipboardList size={20} className="text-white" />}
          watermark={<ClipboardList size={52} />}
          label={t("Đợt đang thực hiện")}
          value={fmtSo(dangLam.length)}
          trend={<div className="kpi-trend"><span className="trend-sub">{dangLam[0] ? dangLam[0].ten_dot : t("Không có đợt đang mở")}</span></div>}
          onClick={dangLam[0] ? () => setActiveDotId(dangLam[0].id) : undefined}
        />
        <KpiCard
          tone="blue"
          icon={<ListChecks size={20} className="text-white" />}
          watermark={<ListChecks size={52} />}
          label={t("Tiến độ đợt gần nhất")}
          value={ganNhat && tongTs ? `${fmtSo((ganNhat.so_luong_da_kiem / tongTs) * 100, 1)}%` : "0%"}
          trend={
            <div className="kpi-trend">
              <span className="trend-sub">
                {fmtSo(ganNhat?.so_luong_da_kiem ?? 0)}/{fmtSo(tongTs ?? 0)} {t("tài sản đã kiểm")}
              </span>
            </div>
          }
          onClick={ganNhat ? () => setActiveDotId(ganNhat.id) : undefined}
        />
        <KpiCard
          tone={chenhLechGanNhat ? "red" : "blue-light"}
          icon={<AlertTriangle size={20} className="text-white" />}
          watermark={<AlertTriangle size={52} />}
          label={t("Chênh lệch đợt gần nhất")}
          value={fmtSo(chenhLechGanNhat ?? 0)}
          tangLaXau
          trend={<div className={`kpi-trend ${chenhLechGanNhat ? "trend-danger" : "trend-up"}`}><span className="trend-sub">{t("Thiếu / thừa / hỏng / sai người giữ")}</span></div>}
          onClick={ganNhat ? () => setActiveDotId(ganNhat.id) : undefined}
        />
        <KpiCard
          tone="purple"
          icon={<CheckCircle2 size={20} className="text-white" />}
          watermark={<CheckCircle2 size={52} />}
          label={t("Đợt đã hoàn tất")}
          value={fmtSo(xong.length)}
          trend={<div className="kpi-trend"><span className="trend-sub">{xong[0] ? t("Gần nhất: {x}", { x: fmtNgay(xong[0].ngay_ket_thuc ?? xong[0].ngay_bat_dau) }) : t("Chưa có đợt hoàn tất")}</span></div>}
        />
      </div>

      <div>
        <BangDemo<DotRow>
          id="dot-kiem-ke"
          tieuDe={t("Các đợt kiểm kê")}
          cot={cotDot}
          dong={dots ?? []}
          trong={dots === null ? t("Đang tải…") : t("Chưa có đợt kiểm kê nào") + (hc ? t(" - bấm “Tạo đợt kiểm kê” để bắt đầu.") : ".")}
          bam={(d) => setActiveDotId(d.id)}
          tenFile="Dot_kiem_ke"
          anMacDinh={["nguoi_tao"]}
        />
      </div>

      <ThanhViec
        buoc={t("Kiểm kê")}
        vaiTro={hc ? "HCNS" : t("Người kiểm kê")}
        moTa={dangLam[0] ? t("Đợt đang mở: {x} — vào đợt để quét QR / nhập mã", { x: dangLam[0].ten_dot }) : t("Chưa có đợt đang mở")}
        chinh={dangLam[0] ? { label: <>{t("Vào đợt đang mở")} ›</>, onClick: () => setActiveDotId(dangLam[0].id) }
          : hc ? { label: <><Plus size={14} /> {t("Tạo đợt kiểm kê")} ›</>, onClick: () => setShowNew(true) } : null}
        phu={dangLam[0] && hc ? [{ label: <><Plus size={14} /> {t("Tạo đợt kiểm kê")}</>, onClick: () => setShowNew(true) }] : []}
      />

      {showNew && (
        <TaoDotModal
          onClose={() => setShowNew(false)}
          onDone={async (id) => {
            setShowNew(false);
            baoThayDoi();
            await loadDots();
            setActiveDotId(id);
          }}
        />
      )}
    </div>
  );
}

function TaoDotModal({ onClose, onDone }: { onClose: () => void; onDone: (id: string) => void }) {
  const auth = useAuth();
  // Da phap nhan: moi dot kiem ke thuoc 1 cong ty (chi kiem tai san cong ty do).
  const ctTao = congTyMacDinh(auth.status === "authenticated" ? auth.user : null);
  const [congTy, setCongTy] = useState<number | null>(ctTao.macDinh);
  const [tenDot, setTenDot] = useState(t("Kiểm kê tháng {x}/{x2}", { x: homNayVN().slice(5, 7), x2: homNayVN().slice(0, 4) }));
  const [ngay, setNgay] = useState(homNayVN());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <Modal title={t("Tạo đợt kiểm kê")} onClose={onClose}>
      {ctTao.canChon && <TruongCongTy value={congTy} ds={ctTao.ds} onChange={setCongTy} />}
      <div className="field-group">
        <label className="field-label">{t("Tên đợt *")}</label>
        <input type="text" value={tenDot} onChange={(e) => setTenDot(e.target.value)} autoFocus />
      </div>
      <div className="field-group">
        <label className="field-label">{t("Ngày bắt đầu *")}</label>
        <input type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} />
      </div>
      {err && <div className="alert alert-error">{err}</div>}
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>
          {t("Huỷ")}
        </button>
        <button
          className="btn btn-primary"
          disabled={busy || !tenDot.trim() || !ngay}
          onClick={async () => {
            setBusy(true);
            setErr(null);
            try {
              const r = await api.post<{ id: string }>("/dot-kiem-ke", { ten_dot: tenDot.trim(), ngay_bat_dau: ngay, cong_ty_id: congTy });
              onDone(r.id);
            } catch (e) {
              setErr(thongBaoLoi(e, t("Không tạo được đợt kiểm kê.")));
            } finally {
              setBusy(false);
            }
          }}
        >
          {t("Tạo đợt")}
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
type TabDot = "da-kiem" | "chenh-lech" | "chua-kiem";

function ChiTietDot({ dot, onBack, onDoi }: { dot: DotRow; onBack: () => void; onDoi: () => Promise<void> }) {
  const auth = useAuth();
  const { moTaiSan } = useChiTiet();
  const { reload: reloadViec } = useDuLieuChung();
  const hc = auth.status === "authenticated" && isHcns(auth.user);
  const moDot = dot.trang_thai === "Dang thuc hien";
  const [items, setItems] = useState<KiemKeItem[] | null>(null);
  const [ccdcs, setCcdcs] = useState<CcdcRow[]>([]);
  const [nhanViens, setNhanViens] = useState<NhanVienRow[]>([]);
  const [tab, setTab] = useState<TabDot>("da-kiem");
  const [ccdcId, setCcdcId] = useState("");
  const [tinhTrang, setTinhTrang] = useState("Dung vi tri");
  const [nguoiGiu, setNguoiGiu] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [quet, setQuet] = useState(false);
  const [xacNhanXong, setXacNhanXong] = useState(false);

  const loadItems = useCallback(async () => {
    try {
      setItems((await api.get<{ items: KiemKeItem[] }>(`/dot-kiem-ke/${encodeURIComponent(dot.id)}`)).items);
    } catch (e) {
      setError(thongBaoLoi(e));
      setItems([]);
    }
  }, [dot.id]);

  useEffect(() => {
    loadItems();
    Promise.all([api.get<{ rows: CcdcRow[] }>("/ccdc"), api.get<{ rows: NhanVienRow[] }>(`/nhan-vien?gon=1&trang_thai=tat-ca&cong_ty_id=${dot.cong_ty_id}`)])
      .then(([cc, nv]) => {
        setCcdcs(cc.rows.filter((r) => CAN_KIEM(r) && r.cong_ty_id === dot.cong_ty_id));
        setNhanViens(nv.rows);
      })
      .catch(() => undefined);
  }, [loadItems, dot.cong_ty_id]);

  const daKiemIds = useMemo(() => new Set((items ?? []).map((i) => i.ccdc_id)), [items]);
  const chuaKiem = ccdcs.filter((c) => !daKiemIds.has(c.id));
  const chenhLech = (items ?? []).filter((i) => i.tinh_trang_thuc_te !== "Dung vi tri");
  const demTT = (k: string) => (items ?? []).filter((i) => i.tinh_trang_thuc_te === k).length;
  const ccdcOptions = useMemo(
    () => ccdcs.map((c) => ({ value: c.id, label: `${c.id} - ${c.ten_ccdc}${daKiemIds.has(c.id) ? t(" (đã kiểm - ghi đè)") : ""}` })),
    [ccdcs, daKiemIds],
  );
  const nhanVienOptions = useMemo(() => nhanViens.map((n) => ({ value: n.ma_nv, label: `${n.ten_nv} (${n.ma_nv})` })), [nhanViens]);
  const dangChon = ccdcs.find((c) => c.id === ccdcId);

  async function ghiNhan() {
    if (!ccdcId) return setError(t("Chọn hoặc quét tài sản cần ghi nhận."));
    if (tinhTrang === "Sai nguoi giu" && !nguoiGiu) return setError(t("Chọn người đang giữ thực tế."));
    setSaving(true);
    setError(null);
    try {
      await api.post(`/dot-kiem-ke/${encodeURIComponent(dot.id)}/ghi-nhan`, {
        ccdc_id: ccdcId,
        tinh_trang_thuc_te: tinhTrang,
        nguoi_dang_giu_thuc_te: tinhTrang === "Sai nguoi giu" ? nguoiGiu : undefined,
        ghi_chu: ghiChu.trim() || undefined,
      });
      setMsg(t("Đã ghi nhận {ccdcId}: {x}.", { ccdcId, x: TINH_TRANG_KIEM_KE[tinhTrang]?.label }));
      setCcdcId("");
      setNguoiGiu("");
      setGhiChu("");
      setTinhTrang("Dung vi tri");
      await loadItems();
      baoThayDoi();
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setError(code === "DOT_DA_HOAN_TAT" ? t("Đợt kiểm kê này đã hoàn tất.") : thongBaoLoi(e));
    } finally {
      setSaving(false);
    }
  }

  async function hoanTat() {
    setXacNhanXong(false);
    try {
      await api.post(`/dot-kiem-ke/${encodeURIComponent(dot.id)}/hoan-tat`);
      baoThayDoi();
      await Promise.all([onDoi(), reloadViec()]);
    } catch (e) {
      setError(thongBaoLoi(e, t("Không hoàn tất được.")));
    }
  }

  const tong = ccdcs.length;
  // v1.012: tieu de dot + 3 tab len THANH TREN; bang dung chung (loc / sap xep tren tieu de cot, o tim thanh tren loc bang)
  useThanhTren(
    {
      tieuDe: dot.ten_dot,
      phu: `${dot.ma_phieu ?? ""} · ${moDot ? t("Đang thực hiện") : t("Đã hoàn tất")}`,
      back: onBack,
      tabs: [
        { k: "da-kiem", l: t("Đã kiểm"), c: items?.length ?? 0 },
        { k: "chenh-lech", l: t("Chênh lệch"), c: chenhLech.length, red: chenhLech.length > 0 },
        { k: "chua-kiem", l: t("Chưa kiểm"), c: chuaKiem.length },
      ],
      tab,
      onTab: (k) => setTab(k as TabDot),
    },
    [dot.id, dot.ten_dot, moDot, tab, items?.length, chenhLech.length, chuaKiem.length],
  );
  const cotKq: CotBang<KiemKeItem>[] = [
    { k: "ccdc_id", l: t("Mã tài sản"), t: "text", r: (it) => <MaCopy ma={it.ccdc_id} onMo={() => moTaiSan(it.ccdc_id)} />, m: "title" },
    { k: "ten_ccdc", l: t("Tên tài sản"), t: "text", m: "sub" },
    { k: "he_thong", l: t("Hệ thống ghi nhận"), t: "set", v: (it) => it.he_thong_nguoi_giu_ten ?? t("Trong kho"), m: "sub" },
    {
      k: "thuc_te", l: t("Thực tế"), t: "set", v: (it) => TINH_TRANG_KIEM_KE[it.tinh_trang_thuc_te]?.label ?? it.tinh_trang_thuc_te, m: "badge",
      r: (it) => { const tt = TINH_TRANG_KIEM_KE[it.tinh_trang_thuc_te]; return <StatusBadge label={tt?.label ?? it.tinh_trang_thuc_te} tone={tt?.tone ?? "neutral"} />; },
    },
    { k: "nguoi_dang_giu_thuc_te_ten", l: t("Người giữ thực tế"), t: "set", v: (it) => it.nguoi_dang_giu_thuc_te_ten ?? "", m: "meta" },
    { k: "kiem_ke_luc", l: t("Lúc kiểm"), t: "date", v: (it) => it.kiem_ke_luc?.slice(0, 10) ?? "", r: (it) => (it.kiem_ke_luc ? fmtNgayGio(it.kiem_ke_luc) : "—"), x: (it) => it.kiem_ke_luc, m: "meta" },
    { k: "ghi_chu", l: t("Ghi chú"), t: "text", r: (it) => <GhiChuO text={it.ghi_chu} /> },
  ];
  const cotChua: CotBang<CcdcRow>[] = [
    { k: "id", l: t("Mã tài sản"), t: "text", r: (c) => <MaCopy ma={c.id} onMo={() => moTaiSan(c.id)} />, m: "title" },
    { k: "ten_ccdc", l: t("Tên tài sản"), t: "text", m: "sub" },
    { k: "trang_thai", l: t("Trạng thái hệ thống"), t: "set", v: (c) => TRANG_THAI_TS[c.trang_thai_hien_tai]?.label ?? c.trang_thai_hien_tai, m: "badge" },
    { k: "vi_tri", l: t("Vị trí / người giữ"), t: "set", v: (c) => c.nguoi_dang_giu_ten ?? c.ten_kho ?? "", r: (c) => (c.nguoi_dang_giu_ten ? <NvLink ma={c.nguoi_dang_giu} ten={c.nguoi_dang_giu_ten} /> : (c.ten_kho ?? "-")), m: "meta" },
    ...(moDot && hc
      ? [{ k: "tac", l: "", r: (c: CcdcRow) => <button className="btn btn-outline btn-sm" onClick={() => { setCcdcId(c.id); document.querySelector(".gd .scroll")?.scrollTo({ top: 0, behavior: "smooth" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t("Chọn")}</button> } as CotBang<CcdcRow>]
      : []),
  ];

  return (
    <div className="dashboard-container">
      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<ListChecks size={20} className="text-white" />}
          watermark={<ListChecks size={52} />}
          label={t("Đã kiểm")}
          value={`${fmtSo(items?.length ?? 0)}/${fmtSo(tong)}`}
          trend={
            <div className="kpi-trend trend-up">
              <span className="trend-bold">{tong ? fmtSo(((items?.length ?? 0) / tong) * 100, 1) : 0}%</span>
              <span className="trend-sub">{t("tài sản đang quản lý")}</span>
            </div>
          }
          subtext={t("{x} · bắt đầu {x2}", { x: dot.ma_phieu ?? "", x2: fmtNgay(dot.ngay_bat_dau) })}
          onClick={() => setTab("da-kiem")}
        />
        <KpiCard
          tone="blue-light"
          icon={<CheckCircle2 size={20} className="text-white" />}
          watermark={<CheckCircle2 size={52} />}
          label={t("Đúng vị trí")}
          value={fmtSo(demTT("Dung vi tri"))}
          trend={<div className="kpi-trend trend-up"><span className="trend-sub">{t("Khớp hệ thống")}</span></div>}
        />
        <KpiCard
          tone={chenhLech.length ? "red" : "purple"}
          icon={<AlertTriangle size={20} className="text-white" />}
          watermark={<AlertTriangle size={52} />}
          label={t("Chênh lệch")}
          value={fmtSo(chenhLech.length)}
          tangLaXau
          trend={
            <div className={`kpi-trend ${chenhLech.length ? "trend-danger" : ""}`}>
              <span className="trend-sub">
                {demTT("Thieu")} {t("thiếu ·")} {demTT("Thua")} {t("thừa ·")} {demTT("Hong")} {t("hỏng ·")} {demTT("Sai nguoi giu")} {t("sai người giữ")}
              </span>
            </div>
          }
          subtext={t("Sửa thực tế qua phiếu điều chuyển điều chỉnh")}
          onClick={() => setTab("chenh-lech")}
        />
        <KpiCard
          tone="yellow"
          icon={<ClipboardList size={20} className="text-white" />}
          watermark={<ClipboardList size={52} />}
          label={t("Chưa kiểm")}
          value={fmtSo(chuaKiem.length)}
          trend={<div className="kpi-trend trend-warning"><span className="trend-sub">{moDot ? t("Còn cần đi kiểm") : t("Không kiểm trong đợt này")}</span></div>}
          onClick={() => setTab("chua-kiem")}
        />
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {moDot && hc && (
        <div className="content-card">
          <div className="card-header">
            <div className="card-title-wrap">
              <ClipboardList size={17} className="card-title-icon text-teal" />
              <h2 className="card-title">{t("Ghi nhận kiểm kê")}</h2>
            </div>
          </div>
          <div className="form-grid">
            <div className="field-group">
              <label className="field-label">{t("Tài sản")}</label>
              <SearchSelect options={ccdcOptions} value={ccdcId} onChange={setCcdcId} placeholder={t("Tìm mã / tên tài sản...")} />
              {dangChon && (
                <div className="field-hint">
                  {t("Hệ thống:")} {TRANG_THAI_TS[dangChon.trang_thai_hien_tai]?.label ?? dangChon.trang_thai_hien_tai} · {dangChon.nguoi_dang_giu_ten ?? dangChon.ten_kho ?? "-"}
                </div>
              )}
            </div>
            <div className="field-group">
              <label className="field-label">{t("Tình trạng thực tế")}</label>
              <ChonLoc value={tinhTrang} onChange={(e) => setTinhTrang(e.target.value)}>
                {Object.entries(TINH_TRANG_KIEM_KE).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </ChonLoc>
            </div>
            {tinhTrang === "Sai nguoi giu" && (
              <div className="field-group">
                <label className="field-label">{t("Người đang giữ thực tế")}</label>
                <SearchSelect options={nhanVienOptions} value={nguoiGiu} onChange={setNguoiGiu} placeholder={t("Tìm nhân viên...")} />
                <CanhBaoNghiViec nv={nhanViens.find((n) => n.ma_nv === nguoiGiu)} vaiTro="giu" />
              </div>
            )}
            <div className="field-group">
              <label className="field-label">{t("Ghi chú")}</label>
              <input type="text" value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} />
            </div>
          </div>
        </div>
      )}

      <div>
        {tab !== "chua-kiem" ? (
          <BangDemo<KiemKeItem>
            key={tab}
            id={`kiem-ke-${tab}`}
            tieuDe={tab === "chenh-lech" ? t("Chênh lệch") : t("Đã kiểm")}
            cot={cotKq}
            dong={tab === "chenh-lech" ? chenhLech : (items ?? [])}
            trong={items === null ? t("Đang tải…") : tab === "chenh-lech" ? t("Không có chênh lệch.") : t("Chưa ghi nhận tài sản nào.")}
            bam={(it) => moTaiSan(it.ccdc_id)}
            soDongTrang={[20, 50, 100]}
            tenFile={`Kiem_ke_${(dot.ma_phieu ?? dot.id).replace(/\W+/g, "_")}_${tab}`}
          />
        ) : (
          <BangDemo<CcdcRow>
            key={tab}
            id="kiem-ke-chua-kiem"
            tieuDe={t("Chưa kiểm")}
            cot={cotChua}
            dong={chuaKiem}
            khoa={(c) => c.id}
            trong={t("Đã kiểm hết tài sản.")}
            bam={(c) => moTaiSan(c.id)}
            soDongTrang={[20, 50, 100]}
            tenFile={`Kiem_ke_${(dot.ma_phieu ?? dot.id).replace(/\W+/g, "_")}_chua_kiem`}
          />
        )}
      </div>

      <ThanhViec
        buoc={dot.ten_dot}
        vaiTro={hc ? "HCNS" : undefined}
        moTa={moDot ? (ccdcId ? t("Đã chọn {x} — chọn tình trạng thực tế rồi bấm Ghi nhận", { x: ccdcId }) : t("Quét tem QR hoặc chọn tài sản trong bảng Chưa kiểm")) : t("Đợt đã hoàn tất — chỉ xem")}
        chinh={moDot && hc ? (ccdcId ? { label: <>{saving ? t("Đang lưu...") : t("Ghi nhận")} ›</>, onClick: ghiNhan, tat: saving } : { label: <><QrCode size={14} /> {t("Quét tem QR")} ›</>, onClick: () => setQuet(true) }) : null}
        phu={[
          ...(moDot && hc && ccdcId ? [{ label: <><QrCode size={14} /> {t("Quét tem QR")}</>, onClick: () => setQuet(true) }] : []),
          { label: <><ArrowLeft size={14} /> {t("Các đợt")}</>, onClick: onBack },
          ...(moDot && hc ? [{ label: <><CheckCircle2 size={14} /> {t("Hoàn tất đợt")}</>, onClick: () => setXacNhanXong(true), nguyHiem: true }] : []),
        ]}
      />

      {quet && (
        <QrScannerModal
          onClose={() => setQuet(false)}
          onResult={(ma) => {
            setQuet(false);
            if (ccdcs.some((c) => c.id === ma)) {
              setCcdcId(ma);
              setError(null);
            } else setError(t("Mã \"{ma}\" không thuộc danh sách tài sản cần kiểm.", { ma }));
          }}
        />
      )}

      {xacNhanXong && (
        <Modal title={t("Hoàn tất đợt kiểm kê")} onClose={() => setXacNhanXong(false)}>
          <p>
            {t("Hoàn tất")} <b>{dot.ten_dot}</b>{t("? Sau khi hoàn tất không ghi nhận thêm được. Hiện đã kiểm")} {fmtSo(items?.length ?? 0)}/{fmtSo(tong)} {t("tài sản,")}{" "}
            {fmtSo(chenhLech.length)} {t("chênh lệch,")} {fmtSo(chuaKiem.length)} {t("chưa kiểm.")}
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setXacNhanXong(false)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" onClick={hoanTat}>
              {t("Hoàn tất đợt")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
