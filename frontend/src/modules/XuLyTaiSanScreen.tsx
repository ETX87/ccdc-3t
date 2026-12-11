import { t } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, Clock, Coins, Plus, Trash2, Wrench, XCircle } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Modal } from "../components/Modal";
import { ChonTep } from "../components/DinhKem";
import { taiLenTepCho, type TepCho } from "../lib/dinhKem";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { FilterTabs } from "../components/FilterTabs";
import { StatusBadge } from "../components/StatusBadge";
import { useChiTiet } from "../components/ChiTiet";
import { useDuLieuChung } from "../lib/duLieuChung";
import { useNav } from "../lib/navigation";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { fmtGiaTri, fmtGiaTriDong, fmtNgayGio, fmtSo, homNayVN } from "../lib/format";
import { LOAI_XU_LY, TRANG_THAI_TS, TRANG_THAI_XU_LY, isHcns, thongBaoLoi } from "../lib/nhan";
import { BangDemo, type CotBang, type Loc } from "../gd/Bang";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";
import { LoaiChip, NgayCho, soGioTu, TienTe, GhiChuO } from "../components/NoiBat";
import { ChonLoc } from "../components/ChonLoc";

interface PhieuRow {
  id: string;
  ma_phieu: string | null;
  loai: string;
  ly_do: string | null;
  ma_eo: string | null;
  ngay_de_xuat: string;
  nguoi_de_xuat: string;
  trang_thai: string;
  gia_tri_thu_hoi: number | null;
  so_luong_ccdc: number;
  tom_tat: string | null;
  nguyen_gia: number | null;
}
interface CcdcRow {
  id: string;
  ten_ccdc: string;
  trang_thai_hien_tai: string;
  nguoi_dang_giu: string | null;
  nguoi_dang_giu_ten: string | null;
  ten_kho: string | null;
  nguyen_gia: number | null;
}
type LoaiDeXuat = "Bao hong" | "Thanh ly" | "Tieu huy";
type TabTT = "" | "Cho ke toan duyet" | "Da duyet" | "Da hoan tat" | "Tu choi";

// 2 man dung chung: "bao-hong" (moi nguoi bao hong TS minh giu / nhom / kho minh; HCNS xu ly TS hong)
// va "thanh-ly" (HCNS de xuat thanh ly / tieu huy TS dang trong kho). Duyet / tu choi / hoan tat o popup
// chi tiet phieu (useChiTiet) - khong con prompt()/alert()/confirm().
export function XuLyTaiSanScreen() {
  const auth = useAuth();
  const { tab: manHinh, params } = useNav();
  const { moPhieu, moTaiSan } = useChiTiet();
  const { reload: reloadViec } = useDuLieuChung();
  const user = auth.status === "authenticated" ? auth.user : null;
  const laBaoHong = manHinh === "bao-hong";
  const loaiMan = laBaoHong ? "Bao hong" : "Thanh ly,Tieu huy";

  const [rows, setRows] = useState<PhieuRow[] | null>(null);
  // v1.012 bang kieu Excel: tai ca danh sach phieu (moi nam), loc / sap xep tren tieu de cot; bo loc ban dau = nam nay / trang thai tu link, bam KPI dat lai.
  const nam = params.nam ?? homNayVN().slice(0, 4);
  const locTT = (tt: string): Loc => ({ trang_thai: [TRANG_THAI_XU_LY[tt]?.label ?? tt] });
  const [locBd, setLocBd] = useState<{ key: number; F: Loc }>(() => ({
    key: 0,
    F: params.trang_thai ? locTT(params.trang_thai) : { ngay_de_xuat: [`${nam}-01-01`, `${nam}-12-31`] },
  }));
  const datLoc = (F: Loc) => setLocBd((x) => ({ key: x.key + 1, F }));
  const [tsHong, setTsHong] = useState<CcdcRow[]>([]);
  const [form, setForm] = useState<LoaiDeXuat | null>(null);
  const [suaXong, setSuaXong] = useState<CcdcRow | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);

  const load = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    const qs = new URLSearchParams({ loai: loaiMan });
    try {
      const [r, h] = await Promise.all([
        api.get<{ rows: PhieuRow[] }>(`/phieu-xu-ly-ts?${qs}`),
        user && isHcns(user) ? api.get<{ rows: CcdcRow[] }>("/ccdc?trang_thai=Hong") : Promise.resolve({ rows: [] as CcdcRow[] }),
      ]);
      setRows(r.rows);
      setTsHong(h.rows);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được danh sách phiếu.")));
      setRows([]);
    } finally {
      setDangTai(false);
    }
  }, [loaiMan, user]);
  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  const tatCa = rows ?? [];
  const all = tatCa.filter((r) => r.ngay_de_xuat?.startsWith(nam)); // so lieu KPI: nam nay
  const dem = (tt: string) => all.filter((r) => r.trang_thai === tt);
  const tong = (ds: PhieuRow[], k: "so_luong_ccdc" | "nguyen_gia" | "gia_tri_thu_hoi") => ds.reduce((s, r) => s + (r[k] ?? 0), 0);

  async function xacNhanSuaXong(c: CcdcRow) {
    setSuaXong(null);
    try {
      await api.post(`/ccdc/${encodeURIComponent(c.id)}/sua-xong`);
      setMsg(t("Đã đưa {id} trở lại kho sau sửa chữa.", { id: c.id }));
      baoThayDoi();
      await reloadViec();
    } catch (e) {
      setLoi(thongBaoLoi(e));
    }
  }

  if (!user) return null;
  const hc = isHcns(user);
  const namHienTai = Number(homNayVN().slice(0, 4));

  const ttChu = (p: PhieuRow) => TRANG_THAI_XU_LY[p.trang_thai]?.label ?? p.trang_thai;
  const cot: CotBang<PhieuRow>[] = [
    { k: "ma_phieu", l: t("Mã phiếu"), t: "text", v: (p) => p.ma_phieu ?? p.id, r: (p) => <MaCopy ma={p.ma_phieu ?? p.id.slice(0, 8)} onMo={() => moPhieu("xu_ly", p.id)} />, m: "title" },
    { k: "loai", l: t("Loại"), t: "set", v: (p) => LOAI_XU_LY[p.loai] ?? p.loai, r: (p) => <LoaiChip loai={p.loai} nhan={LOAI_XU_LY[p.loai] ?? p.loai} />, m: "sub" },
    { k: "so_luong_ccdc", l: t("Số TS"), t: "num", al: "r", m: "meta" },
    { k: "tom_tat", l: t("Tài sản"), t: "text", r: (p) => <span className="o-gon" title={p.tom_tat ?? ""}>{p.tom_tat}</span>, m: "sub" },
    { k: "ly_do", l: t("Lý do"), t: "text", r: (p) => <GhiChuO text={p.ly_do} /> },
    { k: "ma_eo", l: t("Mã EO"), t: "text", r: (p) => (p.ma_eo ? <MaCopy ma={p.ma_eo} /> : <span className="muted">—</span>), m: "meta" },
    { k: "nguyen_gia", l: t("Nguyên giá"), t: "num", al: "r", v: (p) => p.nguyen_gia ?? 0, r: (p) => <TienTe so={p.nguyen_gia || null} />, m: "amt" },
    ...(laBaoHong ? [] : [{ k: "gia_tri_thu_hoi", l: t("Thu hồi"), t: "num", al: "r", v: (p: PhieuRow) => p.gia_tri_thu_hoi ?? 0 } as CotBang<PhieuRow>]),
    { k: "trang_thai", l: t("Trạng thái"), t: "set", v: ttChu, r: (p) => <StatusBadge label={ttChu(p)} tone={TRANG_THAI_XU_LY[p.trang_thai]?.tone} />, m: "badge" },
    { k: "ngay_de_xuat", l: t("Ngày đề xuất"), t: "date", v: (p) => p.ngay_de_xuat?.slice(0, 10), x: (p) => p.ngay_de_xuat, r: (p) => <NgayCho ngay={p.ngay_de_xuat} dangCho={p.trang_thai === "Cho ke toan duyet"} />, m: "meta" },
    { k: "nguoi_de_xuat", l: t("Người đề xuất"), t: "set" },
  ];
  const cotHong: CotBang<CcdcRow>[] = [
    { k: "id", l: t("Mã tài sản"), t: "text", r: (c) => <MaCopy ma={c.id} onMo={() => moTaiSan(c.id)} />, m: "title" },
    { k: "ten_ccdc", l: t("Tên tài sản"), t: "text", m: "sub" },
    { k: "ten_kho", l: t("Kho"), t: "set", v: (c) => c.ten_kho ?? "", m: "meta" },
    { k: "nguyen_gia", l: t("Nguyên giá"), t: "num", al: "r", v: (c) => c.nguyen_gia ?? 0, m: "amt" },
    {
      k: "tac", l: "", m: "badge",
      r: (c) => (
        <div className="row-actions">
          <button className="btn btn-outline btn-sm" onClick={() => setSuaXong(c)}>{t("Sửa xong")}</button>
          <button className="btn btn-outline btn-sm" onClick={() => moTaiSan(c.id)}>{t("Thanh lý / tiêu hủy…")}</button>
        </div>
      ),
    },
  ];
  const thaoTacTl = hc ? [{ label: <><Trash2 size={14} /> {t("Đề xuất tiêu hủy")}</>, onClick: () => setForm("Tieu huy") }] : [];

  return (
    <div className="dashboard-container">
      <PageHeader title={laBaoHong ? t("Báo hỏng tài sản") : t("Thanh lý & tiêu hủy")} />

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="yellow"
          icon={<Clock size={20} className="text-white" />}
          watermark={<Clock size={52} />}
          label={t("Chờ Kế toán duyệt")}
          value={fmtSo(dem("Cho ke toan duyet").length)}
          tangLaXau
          trend={<div className="kpi-trend trend-warning"><span className="trend-sub">{fmtSo(tong(dem("Cho ke toan duyet"), "so_luong_ccdc"))} {t("tài sản")}</span></div>}
          subtext={t("Nguyên giá: {x}", { x: fmtGiaTriDong(tong(dem("Cho ke toan duyet"), "nguyen_gia")) })}
          onClick={() => datLoc(locTT("Cho ke toan duyet"))}
        />
        {laBaoHong ? (
          <KpiCard
            tone="red"
            icon={<AlertTriangle size={20} className="text-white" />}
            watermark={<AlertTriangle size={52} />}
            label={t("Tài sản hỏng chờ xử lý")}
            value={hc ? fmtSo(tsHong.length) : fmtSo(tong(dem("Da duyet"), "so_luong_ccdc"))}
            trend={<div className="kpi-trend trend-danger"><span className="trend-sub">{hc ? t("Sửa xong hoặc đề xuất thanh lý / tiêu hủy") : t("Đã được KT xác nhận hỏng")}</span></div>}
            subtext={hc ? t("Nguyên giá: {x}", { x: fmtGiaTriDong(tsHong.reduce((s, c) => s + (c.nguyen_gia ?? 0), 0)) }) : undefined}
            onClick={() => datLoc(locTT("Da duyet"))}
          />
        ) : (
          <KpiCard
            tone="blue"
            icon={<Wrench size={20} className="text-white" />}
            watermark={<Wrench size={52} />}
            label={t("Đã duyệt - chờ hoàn tất")}
            value={fmtSo(dem("Da duyet").length)}
            trend={<div className="kpi-trend"><span className="trend-sub">{t("HCNS xử lý vật lý rồi bấm hoàn tất")}</span></div>}
            subtext={t("{x} tài sản", { x: fmtSo(tong(dem("Da duyet"), "so_luong_ccdc")) })}
            onClick={() => datLoc(locTT("Da duyet"))}
          />
        )}
        <KpiCard
          tone="cyan"
          icon={<CheckCircle2 size={20} className="text-white" />}
          watermark={<CheckCircle2 size={52} />}
          label={laBaoHong ? t("Phiếu báo hỏng {x}", { x: nam ? t("năm {nam}", { nam }) : "" }) : t("Đã hoàn tất {x}", { x: nam ? t("năm {nam}", { nam }) : "" })}
          value={fmtSo(laBaoHong ? all.length : dem("Da hoan tat").length)}
          trend={
            <div className="kpi-trend trend-up">
              <span className="trend-sub">
                {laBaoHong ? t("{x} tài sản được báo hỏng", { x: fmtSo(tong(all, "so_luong_ccdc")) }) : t("{x} tài sản đã xử lý", { x: fmtSo(tong(dem("Da hoan tat"), "so_luong_ccdc")) })}
              </span>
            </div>
          }
          subtext={laBaoHong ? t("Nguyên giá: {x}", { x: fmtGiaTriDong(tong(all, "nguyen_gia")) }) : t("Nguyên giá: {x}", { x: fmtGiaTriDong(tong(dem("Da hoan tat"), "nguyen_gia")) })}
          onClick={() => datLoc(laBaoHong ? { ngay_de_xuat: [`${nam}-01-01`, `${nam}-12-31`] } : locTT("Da hoan tat"))}
        />
        {laBaoHong ? (
          <KpiCard
            tone="purple"
            icon={<XCircle size={20} className="text-white" />}
            watermark={<XCircle size={52} />}
            label={t("KT từ chối")}
            value={fmtSo(dem("Tu choi").length)}
            trend={<div className="kpi-trend"><span className="trend-sub">{t("Tài sản đã trả về trạng thái cũ")}</span></div>}
            onClick={() => datLoc(locTT("Tu choi"))}
          />
        ) : (
          <KpiCard
            tone="purple"
            icon={<Coins size={20} className="text-white" />}
            watermark={<Coins size={52} />}
            label={t("Giá trị thu hồi (thanh lý)")}
            value={fmtGiaTri(tong(dem("Da hoan tat"), "gia_tri_thu_hoi"))}
            trend={
              <div className="kpi-trend">
                <span className="trend-sub">
                  {t("so với nguyên giá")} {fmtGiaTri(tong(dem("Da hoan tat").filter((r) => r.loai === "Thanh ly"), "nguyen_gia"))}
                </span>
              </div>
            }
            onClick={() => datLoc(locTT("Da hoan tat"))}
          />
        )}
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {loi && <div className="alert alert-error">{loi}</div>}
      {!laBaoHong && <div className="alert alert-warning">{t("Chỉ tài sản đang trong kho; qua Kế toán duyệt. Tiêu hủy bắt buộc mã EO.")}</div>}

      <div>
        <BangDemo<PhieuRow>
          key={locBd.key}
          id={laBaoHong ? "phieu-bao-hong" : "phieu-thanh-ly"}
          tieuDe={laBaoHong ? t("Phiếu báo hỏng") : t("Phiếu thanh lý / tiêu hủy")}
          cot={cot}
          dong={tatCa}
          trong={rows === null ? t("Đang tải…") : t("Không có phiếu nào.")}
          bam={(p) => moPhieu("xu_ly", p.id)}
          locBanDau={locBd.F}
          soDongTrang={[20, 50, 100]}
          tenFile={laBaoHong ? `Phieu_bao_hong_${homNayVN()}` : `Phieu_thanh_ly_${homNayVN()}`}
        />
      </div>

      {hc && tsHong.length > 0 && (
        <div>
          <BangDemo<CcdcRow> id="ts-hong-o-kho" lenTren={false} tieuDe={t("Tài sản hỏng đang ở kho — chờ sửa hoặc đề xuất thanh lý / tiêu hủy")} cot={cotHong} dong={tsHong}
            khoa={(c) => c.id} bam={(c) => moTaiSan(c.id)} noq tenFile="Tai_san_hong_o_kho" />
        </div>
      )}

      <ThanhViec
        buoc={laBaoHong ? t("Báo hỏng") : t("Thanh lý & tiêu hủy")}
        vaiTro={laBaoHong ? t("Người giữ · HCNS") : t("HCNS đề xuất · Kế toán duyệt")}
        moTa={laBaoHong ? t("Báo hỏng → Kế toán duyệt → sửa xong hoặc đề xuất thanh lý / tiêu hủy") : t("Đề xuất cho tài sản trong kho; duyệt xong HCNS xử lý rồi bấm hoàn tất")}
        chinh={laBaoHong ? { label: <><Plus size={14} /> {t("Báo hỏng")} ›</>, onClick: () => setForm("Bao hong") }
          : hc ? { label: <><Plus size={14} /> {t("Đề xuất thanh lý")} ›</>, onClick: () => setForm("Thanh ly") } : null}
        phu={laBaoHong ? [] : thaoTacTl}
      />

      {form && (
        <DeXuatModal
          loai={form}
          onClose={() => setForm(null)}
          onDone={async (id) => {
            setForm(null);
            setMsg(t("Đã gửi phiếu {x} - chờ Kế toán duyệt.", { x: LOAI_XU_LY[form].toLowerCase() }));
            baoThayDoi();
            await reloadViec();
            moPhieu("xu_ly", id);
          }}
        />
      )}

      {suaXong && (
        <Modal title={t("Xác nhận sửa xong")} onClose={() => setSuaXong(null)}>
          <p>
            {t("Tài sản")} <b>{suaXong.id}</b> - {suaXong.ten_ccdc} {t("đã sửa xong, đưa lại trạng thái")} <b>{t("Trong kho")}</b> {t("để cấp phát tiếp?")}
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setSuaXong(null)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" onClick={() => xacNhanSuaXong(suaXong)}>
              {t("Đã sửa xong")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
function DeXuatModal({ loai, onClose, onDone }: { loai: LoaiDeXuat; onClose: () => void; onDone: (id: string) => void }) {
  const [ungVien, setUngVien] = useState<CcdcRow[] | null>(null);
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [lyDo, setLyDo] = useState("");
  const [maEo, setMaEo] = useState("");
  const [tep, setTep] = useState<TepCho[]>([]);
  const [tim, setTim] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const trangThais = loai === "Bao hong" ? ["Trong kho", "Dang cap phat", "Dang bao tri"] : ["Trong kho", "Hong"];
    Promise.all(trangThais.map((t) => api.get<{ rows: CcdcRow[] }>(`/ccdc?trang_thai=${encodeURIComponent(t)}`)))
      .then((lists) => setUngVien(lists.flatMap((l) => l.rows).filter((c) => loai === "Bao hong" || !c.nguoi_dang_giu)))
      .catch((e) => setErr(thongBaoLoi(e)));
  }, [loai]);

  const loc = useMemo(() => {
    const q = tim.trim().toLowerCase();
    const ds = ungVien ?? [];
    return (q ? ds.filter((c) => `${c.id} ${c.ten_ccdc} ${c.nguoi_dang_giu_ten ?? ""} ${c.ten_kho ?? ""}`.toLowerCase().includes(q)) : ds).slice(0, 300);
  }, [ungVien, tim]);

  async function gui() {
    if (!lyDo.trim()) return setErr(t("Vui lòng nhập lý do."));
    if (loai === "Tieu huy" && !maEo.trim()) return setErr(t("Tiêu hủy bắt buộc nhập mã EO."));
    if (chon.size === 0) return setErr(t("Chọn ít nhất 1 tài sản."));
    setBusy(true);
    setErr(null);
    try {
      const r = await api.post<{ id: string }>("/phieu-xu-ly-ts", { loai, ccdc_ids: [...chon], ly_do: lyDo.trim(), ma_eo: loai === "Tieu huy" ? maEo.trim() : undefined });
      // Tep loi van mo phieu binh thuong - nguoi dung tai lai trong popup chi tiet phieu.
      if (tep.length) await taiLenTepCho("xu_ly", r.id, tep);
      onDone(r.id);
    } catch (e) {
      setErr(thongBaoLoi(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal size="lg" title={loai === "Bao hong" ? t("Báo hỏng tài sản") : t("Đề xuất {x}", { x: LOAI_XU_LY[loai].toLowerCase() })} onClose={onClose}>
      <div className="field-group">
        <label className="field-label">
          {t("Chọn tài sản (")}{chon.size} {t("đã chọn)")}
          {loai !== "Bao hong" && t(" - chỉ tài sản đang nằm trong kho (Trong kho / Hỏng), không có người giữ")}
        </label>
        <input type="text" placeholder={t("Tìm mã, tên, người giữ, kho...")} value={tim} onChange={(e) => setTim(e.target.value)} />
        <div className="pick-list">
          {ungVien === null && <div className="muted small">{t("Đang tải…")}</div>}
          {ungVien !== null && loc.length === 0 && <div className="muted small">{t("Không có tài sản phù hợp.")}</div>}
          {loc.map((c) => (
            <label key={c.id} className="check-label">
              <input
                type="checkbox"
                checked={chon.has(c.id)}
                onChange={() => {
                  const n = new Set(chon);
                  if (n.has(c.id)) n.delete(c.id);
                  else n.add(c.id);
                  setChon(n);
                }}
              />
              <span className="code-text">{c.id}</span> {c.ten_ccdc}
              <span className="muted small">
                · {TRANG_THAI_TS[c.trang_thai_hien_tai]?.label ?? c.trang_thai_hien_tai} · {c.nguoi_dang_giu_ten ?? c.ten_kho ?? ""}
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="field-group">
        <label className="field-label">{loai === "Bao hong" ? t("Mô tả hư hỏng *") : t("Lý do *")}</label>
        <textarea rows={2} value={lyDo} onChange={(e) => setLyDo(e.target.value)} />
      </div>
      {loai === "Tieu huy" && (
        <div className="field-group">
          <label className="field-label">{t("Mã EO *")}</label>
          <input type="text" value={maEo} onChange={(e) => setMaEo(e.target.value)} placeholder={t("Mã phê duyệt EO cho việc tiêu hủy")} />
        </div>
      )}
      <ChonTep tep={tep} onDoi={setTep} loaiMacDinh={loai === "Bao hong" ? "Bang chung" : "Chung tu"} />
      {err && <div className="alert alert-error">{err}</div>}
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>
          {t("Huỷ")}
        </button>
        <button className="btn btn-primary" disabled={busy} onClick={gui}>
          {busy ? t("Đang gửi…") : t("Gửi Kế toán duyệt ({size} TS)", { size: chon.size })}
        </button>
      </div>
    </Modal>
  );
}
