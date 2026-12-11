import { t } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState } from "react";
import { QrCode, AlertTriangle, CheckCircle2, Inbox, Package, PackageCheck, Search, Wrench } from "lucide-react";
import { api } from "../api/client";
import { useAuth, useRefreshUser } from "../auth/AuthContext";
import { SearchSelect } from "../components/SearchSelect";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { FilterTabs } from "../components/FilterTabs";
import { StatusBadge } from "../components/StatusBadge";
import { useChiTiet } from "../components/ChiTiet";
import { useDuLieuChung } from "../lib/duLieuChung";
import { fmtGiaTri, fmtGiaTriDong, fmtNgay, fmtNgayGio, fmtSo } from "../lib/format";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { LOAI_KHO, TRANG_THAI_TS, isHcns, laKhoTon, tenVaiTro, thongBaoLoi } from "../lib/nhan";
import { BangDemo, type CotBang } from "../gd/Bang";
import { useThanhTren } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";
import { QrScannerModal } from "../components/QrScanner";
import { TongTheoCongTyCaNhan } from "../components/TongTheoCongTy";

interface CcdcRow {
  id: string;
  ten_ccdc: string;
  ten_nhom: string | null;
  so_seri: string | null;
  nguyen_gia: number | null;
  trang_thai_hien_tai: string;
  cong_ty_id?: number;
}
interface PhieuGnRow {
  id: string;
  ma_phieu: string | null;
  loai_phieu: string;
  nhan_vien_id: string | null;
  nhan_vien_ten: string | null;
  nhan_vien_nhan_moi_id: string | null;
  tu_kho_ten: string | null;
  den_kho_ten: string | null;
  ngay_lap: string;
  da_xac_nhan: number;
  so_luong_ccdc: number;
  tom_tat: string | null;
}
interface TieuHaoRow {
  id: string;
  ma_phieu: string | null;
  tu_kho_ten: string | null;
  tom_tat: string | null;
  tong_tien: number | null;
  trang_thai: string;
  created_at: string;
  da_xac_nhan: number;
  tu_cong_ty_id?: number;
}
interface BaoHongRow {
  id: string;
  ma_phieu: string | null;
  nguoi_de_xuat: string;
  trang_thai: string;
}

type Tab = "tscd" | "tieu-hao" | "lich-su";
const LOAI_GN: Record<string, string> = { "Cap phat": t("Cấp phát"), "Thu hoi": t("Thu hồi"), "Dieu chuyen": t("Điều chuyển"), "Chuyen kho": t("Chuyển kho") };

// "Tai san cua toi" cho moi nguoi: TSCD dang giu (+ bao hong qua popup tai san), phieu can xac nhan
// da nhan (TSCD + tieu hao), lich su giao nhan. Ho so NV lay tu user.ma_nv (nhan_vien.email_dang_nhap).
export function XacNhanNhanScreen() {
  const auth = useAuth();
  const user = auth.status === "authenticated" ? auth.user : null;
  const maNv = user?.ma_nv ?? null;
  const { moTaiSan, moPhieu } = useChiTiet();
  const { reload: reloadViec } = useDuLieuChung();

  const [ccdcs, setCcdcs] = useState<CcdcRow[] | null>(null);
  const [gn, setGn] = useState<PhieuGnRow[]>([]);
  const [tieuHao, setTieuHao] = useState<TieuHaoRow[]>([]);
  const [baoHong, setBaoHong] = useState<BaoHongRow[]>([]);
  const [tab, setTab] = useState<Tab>("tscd");
  const [quet, setQuet] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!maNv) return;
    setDangTai(true);
    try {
      const nv = encodeURIComponent(maNv);
      const [cc, ph, th, bh] = await Promise.all([
        api.get<{ rows: CcdcRow[] }>(`/ccdc?nguoi_dang_giu=${nv}`),
        api.get<{ rows: PhieuGnRow[] }>(`/phieu-giao-nhan?nhan_vien_id=${nv}`),
        api.get<{ rows: TieuHaoRow[] }>(`/phieu-chuyen-kho?nhan_vien_id=${nv}&limit=200`),
        api.get<{ rows: BaoHongRow[] }>(`/phieu-xu-ly-ts?loai=Bao hong&trang_thai=Cho ke toan duyet`).catch(() => ({ rows: [] as BaoHongRow[] })),
      ]);
      setCcdcs(cc.rows.filter((c) => !["Da thanh ly", "Da tieu huy"].includes(c.trang_thai_hien_tai)));
      setGn(ph.rows);
      setTieuHao(th.rows);
      setBaoHong(bh.rows.filter((r) => r.nguoi_de_xuat === user?.email));
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được dữ liệu.")));
      setCcdcs([]);
    } finally {
      setDangTai(false);
    }
  }, [maNv, user?.email]);

  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  // Phieu MINH la ben nhan: Cap phat cho minh / Dieu chuyen toi minh (Thu hoi thi minh la ben giao).
  const laBenNhan = (p: PhieuGnRow) => (p.loai_phieu === "Cap phat" && p.nhan_vien_id === maNv) || (p.loai_phieu === "Dieu chuyen" && p.nhan_vien_nhan_moi_id === maNv);
  const gnCho = gn.filter((p) => laBenNhan(p) && !p.da_xac_nhan);
  const thCho = tieuHao.filter((p) => p.trang_thai === "Da giao" && !p.da_xac_nhan);
  const thang = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7);
  const thThang = tieuHao.filter((p) => p.created_at.slice(0, 7) === thang);

  async function xacNhan(path: string, okMsg: string) {
    setBusy(path);
    setMsg(null);
    setLoi(null);
    try {
      await api.post(path);
      setMsg(okMsg);
      baoThayDoi();
      await Promise.all([load(), reloadViec()]);
    } catch (e) {
      setLoi(thongBaoLoi(e));
    } finally {
      setBusy(null);
    }
  }

  type Cho = { k: "gn" | "th"; id: string; ma: string; loai: string; nd: string; tu: string; ngay: string };
  const dsCho: Cho[] = [
    ...gnCho.map((p) => ({ k: "gn" as const, id: p.id, ma: p.ma_phieu ?? p.id.slice(0, 8), loai: `${t("TSCĐ ·")} ${LOAI_GN[p.loai_phieu] ?? p.loai_phieu}`, nd: `${fmtSo(p.so_luong_ccdc)} TS: ${p.tom_tat ?? "-"}`, tu: p.tu_kho_ten ?? p.nhan_vien_ten ?? "-", ngay: p.ngay_lap })),
    ...thCho.map((p) => ({ k: "th" as const, id: p.id, ma: p.ma_phieu ?? p.id.slice(0, 8), loai: t("Tiêu hao"), nd: p.tom_tat ?? "-", tu: p.tu_kho_ten ?? "-", ngay: p.created_at })),
  ];
  const moCho = (x: Cho) => moPhieu(x.k === "gn" ? "giao_nhan" : "chuyen_kho", x.id);
  const xacNhanCho = (x: Cho) =>
    xacNhan(x.k === "gn" ? `/phieu-giao-nhan/${x.id}/xac-nhan` : `/phieu-chuyen-kho/${x.id}/xac-nhan`, t("Đã xác nhận nhận {x}.", { x: x.ma }));
  const ttTs = (c: CcdcRow) => TRANG_THAI_TS[c.trang_thai_hien_tai]?.label ?? c.trang_thai_hien_tai;
  const cotCho: CotBang<Cho>[] = [
    { k: "ma", l: t("Mã phiếu"), t: "text", r: (x) => <MaCopy ma={x.ma} onMo={() => moCho(x)} />, m: "title" },
    { k: "loai", l: t("Loại"), t: "set", m: "badge" },
    { k: "nd", l: t("Nội dung"), t: "text", m: "sub" },
    { k: "tu", l: t("Từ"), t: "set", m: "meta" },
    { k: "ngay", l: t("Ngày"), t: "date", v: (x) => x.ngay?.slice(0, 10), m: "meta" },
    { k: "tac", l: "", r: (x) => <button className="btn btn-primary btn-sm" disabled={busy !== null} onClick={() => xacNhanCho(x)}><CheckCircle2 size={13} /> {t("Đã nhận")}</button> },
  ];
  const cotTs: CotBang<CcdcRow>[] = [
    { k: "id", l: t("Mã tài sản"), t: "text", r: (c) => <MaCopy ma={c.id} onMo={() => moTaiSan(c.id)} />, m: "title" },
    { k: "ten_ccdc", l: t("Tên tài sản"), t: "text", v: (c) => `${c.ten_ccdc} ${c.so_seri ?? ""}`, x: (c) => c.ten_ccdc, r: (c) => <div className="cell-stack"><span className="strong">{c.ten_ccdc}</span>{c.so_seri && <span className="small text-secondary">Seri: {c.so_seri}</span>}</div>, m: "sub" },
    { k: "ten_nhom", l: t("Nhóm"), t: "set", v: (c) => c.ten_nhom ?? "", m: "sub" },
    { k: "nguyen_gia", l: t("Nguyên giá"), t: "num", al: "r", v: (c) => c.nguyen_gia ?? 0, r: (c) => (c.nguyen_gia ? fmtGiaTri(c.nguyen_gia) : "-"), m: "amt" },
    { k: "trang_thai", l: t("Trạng thái"), t: "set", v: ttTs, r: (c) => <StatusBadge label={ttTs(c)} tone={TRANG_THAI_TS[c.trang_thai_hien_tai]?.tone} />, m: "badge" },
    { k: "tac", l: "", r: (c) => (c.trang_thai_hien_tai === "Dang cap phat" ? <button className="btn btn-outline btn-sm danger-outline" onClick={() => moTaiSan(c.id)}>{t("Báo hỏng")}</button> : <button className="btn btn-outline btn-sm" onClick={() => moTaiSan(c.id)}>{t("Chi tiết")}</button>) },
  ];
  const cotTh: CotBang<TieuHaoRow>[] = [
    { k: "ma_phieu", l: t("Mã phiếu"), t: "text", v: (p) => p.ma_phieu ?? p.id, r: (p) => <MaCopy ma={p.ma_phieu ?? p.id.slice(0, 8)} onMo={() => moPhieu("chuyen_kho", p.id)} />, m: "title" },
    { k: "created_at", l: t("Ngày"), t: "date", v: (p) => p.created_at?.slice(0, 10), r: (p) => fmtNgayGio(p.created_at), x: (p) => p.created_at, m: "meta" },
    { k: "tom_tat", l: t("Vật tư"), t: "text", m: "sub" },
    { k: "tu_kho_ten", l: t("Từ kho"), t: "set", v: (p) => p.tu_kho_ten ?? "", m: "sub" },
    { k: "tong_tien", l: t("Giá trị"), t: "num", al: "r", v: (p) => p.tong_tien ?? 0, r: (p) => (p.tong_tien ? fmtGiaTri(p.tong_tien) : "-"), m: "amt" },
    { k: "xac_nhan", l: t("Xác nhận"), t: "set", v: (p) => (p.da_xac_nhan ? t("Đã xác nhận") : t("Chưa xác nhận")), r: (p) => (p.da_xac_nhan ? <StatusBadge label={t("Đã xác nhận")} tone="success" /> : <StatusBadge label={t("Chưa xác nhận")} tone="warning" />), m: "badge" },
  ];
  const xnGn = (p: PhieuGnRow) => (p.da_xac_nhan ? t("Đã xác nhận") : laBenNhan(p) ? t("Chờ tôi xác nhận") : t("Chưa xác nhận"));
  const cotGn: CotBang<PhieuGnRow>[] = [
    { k: "ma_phieu", l: t("Mã phiếu"), t: "text", v: (p) => p.ma_phieu ?? p.id, r: (p) => <MaCopy ma={p.ma_phieu ?? p.id.slice(0, 8)} onMo={() => moPhieu("giao_nhan", p.id)} />, m: "title" },
    { k: "loai_phieu", l: t("Loại"), t: "set", v: (p) => LOAI_GN[p.loai_phieu] ?? p.loai_phieu, m: "sub" },
    { k: "tom_tat", l: t("Tài sản"), t: "text", v: (p) => `${fmtSo(p.so_luong_ccdc)} TS: ${p.tom_tat ?? "-"}`, m: "sub" },
    { k: "tu_den", l: t("Từ / đến"), t: "text", v: (p) => (p.loai_phieu === "Thu hoi" ? `→ ${p.den_kho_ten ?? "-"}` : `${p.tu_kho_ten ?? p.nhan_vien_ten ?? "-"} →`), m: "meta" },
    { k: "ngay_lap", l: t("Ngày"), t: "date", v: (p) => p.ngay_lap?.slice(0, 10), m: "meta" },
    { k: "xac_nhan", l: t("Xác nhận"), t: "set", v: xnGn, r: (p) => <StatusBadge label={xnGn(p)} tone={p.da_xac_nhan ? "success" : laBenNhan(p) ? "warning" : "neutral"} />, m: "badge" },
  ];
  const coHoSo = !!maNv;
  useThanhTren(
    coHoSo
      ? {
          tieuDe: t("Tài sản của tôi"),
          tabs: [
            { k: "tscd", l: t("Tài sản cố định"), c: ccdcs?.length ?? 0 },
            { k: "tieu-hao", l: t("Tiêu hao đã nhận"), c: tieuHao.length },
            { k: "lich-su", l: t("Lịch sử giao nhận"), c: gn.length },
          ],
          tab,
          onTab: (k) => setTab(k as Tab),
        }
      : { tieuDe: t("Tài sản của tôi") },
    [coHoSo, tab, ccdcs?.length, tieuHao.length, gn.length],
  );

  if (!user) return null;
  // Admin/HCNS/KT "phu trach" moi kho (~70) - liet ke het thanh 1 khoi chu dai: >3 kho chi hien so luong,
  // ten day du o tooltip.
  const khoInfo = user.kho_phu_trach.filter(laKhoTon);
  const tenKho = khoInfo.map((k) => `${k.ten_kho} (${LOAI_KHO[k.loai]})`).join(", ");
  const moTa = `${tenVaiTro(user.vai_tro)}${khoInfo.length ? t(" · Thủ kho: {x}", { x: khoInfo.length <= 3 ? tenKho : `${fmtSo(khoInfo.length)} kho` }) : ""}`;
  const phuDe = <span className="muted small" title={khoInfo.length > 3 ? tenKho : undefined}>{moTa}</span>;

  if (!maNv) {
    return (
      <div className="dashboard-container">
        <PageHeader title={t("Tài sản của tôi")} filters={phuDe} />
        <div className="content-card task-empty">
          {t("Tài khoản")} <b>{user.email}</b> {t("chưa được liên kết với hồ sơ nhân viên nào")}
          {isHcns(user) ? t(" - chọn hồ sơ của bạn bên dưới để liên kết.") : t(" - nhờ HCNS nhập email này vào mục “Email đăng nhập” của bạn ở màn Nhân viên.")}
        </div>
        {isHcns(user) && <LienKetHoSo email={user.email} />}
      </div>
    );
  }

  const tongGt = (ccdcs ?? []).reduce((s, c) => s + (c.nguyen_gia ?? 0), 0);
  const soHong = (ccdcs ?? []).filter((c) => c.trang_thai_hien_tai === "Hong" || c.trang_thai_hien_tai === "Cho duyet bao hong").length;

  return (
    <div className="dashboard-container">
      <div className="muted small" style={{ margin: "-4px 2px 0" }}>{phuDe}</div>
      {msg && <div className="alert alert-success">{msg}</div>}
      {loi && <div className="alert alert-error">{loi}</div>}

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<Package size={20} className="text-white" />}
          watermark={<Package size={52} />}
          label={t("Tài sản cố định đang giữ")}
          value={fmtSo(ccdcs?.length ?? 0)}
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtGiaTriDong(tongGt)}</span></div>}
          onClick={() => setTab("tscd")}
        />
        <KpiCard
          tone={gnCho.length + thCho.length ? "yellow" : "blue-light"}
          icon={<Inbox size={20} className="text-white" />}
          watermark={<Inbox size={52} />}
          label={t("Chờ tôi xác nhận đã nhận")}
          value={fmtSo(gnCho.length + thCho.length)}
          trend={
            <div className="kpi-trend">
              <span className="trend-sub">
                {fmtSo(gnCho.length)} {t("phiếu TSCĐ ·")} {fmtSo(thCho.length)} {t("phiếu tiêu hao")}
              </span>
            </div>
          }
        />
        <KpiCard
          tone="purple"
          icon={<PackageCheck size={20} className="text-white" />}
          watermark={<PackageCheck size={52} />}
          label={t("Tiêu hao nhận tháng này")}
          value={fmtSo(thThang.length)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("phiếu ·")} {fmtGiaTri(thThang.reduce((s, p) => s + (p.tong_tien ?? 0), 0))}</span></div>}
          onClick={() => setTab("tieu-hao")}
        />
        <KpiCard
          tone={soHong ? "red" : "blue"}
          icon={<Wrench size={20} className="text-white" />}
          watermark={<Wrench size={52} />}
          label={t("Báo hỏng chờ kế toán duyệt")}
          value={fmtSo(baoHong.length)}
          tangLaXau
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(soHong)} {t("tài sản tôi giữ đang hỏng / chờ duyệt")}</span></div>}
        />
      </div>

      {dsCho.length > 0 && (
        <div>
          <BangDemo<Cho> id="cho-toi-nhan" lenTren={false} tieuDe={t("Cần xác nhận đã nhận")} cot={cotCho} dong={dsCho} khoa={(x) => `${x.k}-${x.id}`} bam={moCho} noq tenFile="Cho_toi_xac_nhan" />
        </div>
      )}

      {(user?.cong_ty.length ?? 0) > 1 && ccdcs && (
        <TongTheoCongTyCaNhan
          congTy={user?.cong_ty ?? []}
          taiSan={ccdcs.map((c) => ({ cong_ty_id: c.cong_ty_id, gia_tri: c.nguyen_gia }))}
          tieuHao={tieuHao.map((p) => ({ cong_ty_id: p.tu_cong_ty_id, gia_tri: p.tong_tien }))}
        />
      )}

      <div>
        {tab === "tscd" && (
          <BangDemo<CcdcRow> key="tscd" id="ts-cua-toi" tieuDe={t("Tài sản cố định đang giữ")} cot={cotTs} dong={ccdcs ?? []} khoa={(c) => c.id} bam={(c) => moTaiSan(c.id)}
            trong={ccdcs === null ? t("Đang tải…") : t("Bạn hiện không giữ tài sản cố định nào.")} tenFile="Tai_san_cua_toi" />
        )}
        {tab === "tieu-hao" && (
          <BangDemo<TieuHaoRow> key="th" id="tieu-hao-cua-toi" tieuDe={t("Tiêu hao đã nhận")} cot={cotTh} dong={tieuHao} bam={(p) => moPhieu("chuyen_kho", p.id)}
            trong={t("Chưa có phiếu cấp phát tiêu hao nào cho bạn.")} soDongTrang={[20, 50, 100]} tenFile="Tieu_hao_cua_toi" />
        )}
        {tab === "lich-su" && (
          <BangDemo<PhieuGnRow> key="ls" id="giao-nhan-cua-toi" tieuDe={t("Lịch sử giao nhận")} cot={cotGn} dong={gn} bam={(p) => moPhieu("giao_nhan", p.id)}
            trong={t("Chưa có phiếu giao nhận tài sản nào liên quan đến bạn.")} soDongTrang={[20, 50, 100]} tenFile="Lich_su_giao_nhan_cua_toi" />
        )}
      </div>

      <ThanhViec
        buoc={t("Tài sản của tôi")}
        vaiTro={t("Nhân viên")}
        moTa={dsCho.length ? t("{x} phiếu chờ bạn xác nhận — mở phiếu, kiểm đủ rồi bấm Đã nhận", { x: dsCho.length }) : t("Hỏng thì bấm vào tài sản để báo hỏng; quét tem QR để tra tài sản")}
        chinh={dsCho.length ? { label: <>{t("Mở phiếu chờ nhận")} ›</>, onClick: () => moCho(dsCho[0]) } : { label: <><QrCode size={14} /> {t("Quét QR")} ›</>, onClick: () => setQuet(true) }}
        phu={dsCho.length ? [{ label: <><QrCode size={14} /> {t("Quét QR")}</>, onClick: () => setQuet(true) }] : []}
      />
      {quet && <QrScannerModal onClose={() => setQuet(false)} onResult={(ma) => { setQuet(false); moTaiSan(ma); }} />}
    </div>
  );
}

// Admin/HCNS tu lien ket tai khoan cua minh voi 1 ho so nhan vien dang lam viec (chi gan email_dang_nhap,
// server chan neu ho so / email da lien ket noi khac).
function LienKetHoSo({ email }: { email: string }) {
  const refreshUser = useRefreshUser();
  const [ds, setDs] = useState<{ ma_nv: string; ten_nv: string }[]>([]);
  const [maNv, setMaNv] = useState("");
  const [busy, setBusy] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ rows: { ma_nv: string; ten_nv: string }[] }>("/nhan-vien?gon=1")
      .then((r) => setDs(r.rows))
      .catch((e) => setLoi(thongBaoLoi(e, t("Không tải được danh sách nhân viên."))));
  }, []);
  const options = useMemo(() => ds.map((n) => ({ value: n.ma_nv, label: `${n.ten_nv} (${n.ma_nv})` })), [ds]);

  async function lienKet() {
    setBusy(true);
    setLoi(null);
    try {
      await api.post(`/nhan-vien/${encodeURIComponent(maNv)}/lien-ket-tai-khoan`, { email });
      baoThayDoi();
      await refreshUser();
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không liên kết được.")));
      setBusy(false);
    }
  }

  return (
    <div className="content-card">
      <div className="card-header">
        <h3 className="card-title">{t("Liên kết hồ sơ nhân viên")}</h3>
      </div>
      {loi && <div className="alert alert-error">{loi}</div>}
      <div className="field-group">
        <label className="field-label">{t("Hồ sơ của bạn")}</label>
        <SearchSelect options={options} value={maNv} onChange={setMaNv} placeholder={t("Tìm theo họ tên hoặc mã NV...")} />
      </div>
      <button className="btn btn-primary" disabled={!maNv || busy} onClick={lienKet}>
        {busy ? t("Đang liên kết...") : t("Liên kết với {email}", { email })}
      </button>
    </div>
  );
}
