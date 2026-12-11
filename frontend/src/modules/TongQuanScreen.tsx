import { t, tS } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { DateRangeFilter, khoangMacDinh, type KhoangNgay } from "../components/DateRangeFilter";
import { KhoFilter } from "../components/KhoFilter";
import type { XuHuong } from "../components/KpiCard";
import { ViecTable } from "../components/ViecTable";
import type { CanhBao } from "../components/CanhBaoRow";
import { useDuLieuChung } from "../lib/duLieuChung";
import { useNav, type NavParams, type TabKey } from "../lib/navigation";
import { duocMoTab } from "../lib/menu";
import { useKhiThayDoi } from "../lib/suKien";
import { fmtGiaTri, fmtGiaTriDong, fmtSo, fmtThang } from "../lib/format";
import { tenVaiTro, thongBaoLoi, TRANG_THAI_TS } from "../lib/nhan";
import { ThanhViec } from "../components/ThanhViec";
import { useThanhTren } from "../gd/ThanhTren";
import { DaiLuong, Kpi, TheViec } from "../gd/Khoi";

// Tong quan tai san - moi phan tu lay tu /api/dashboard/tong-quan + /viec-can-lam + /canh-bao (loc theo
// quyen o server). Bo cuc/kieu dang giu nguyen mau giao dien.png.

interface ChiSo {
  so_luong: number;
  gia_tri: number;
  xu_huong: XuHuong;
}
interface TongQuan {
  cap_nhat_luc: string;
  tu: string;
  den: string;
  ky_truoc: { tu: string; den: string; ngay_chup: string | null };
  toan_bo: boolean;
  kpi: {
    tong_ts: ChiSo;
    trong_kho: ChiSo & { nhan: string };
    dang_su_dung: ChiSo;
    tieu_hao_da_cap: ChiSo & { so_phieu: number };
    cho_ke_toan: ChiSo;
  };
  theo_thang: { thang: string; tong_gia_tri: number; chi_phi_mua: number }[];
  ts_thieu_ngay_mua: number;
  theo_nhom: { ten: string; gia_tri: number; so_luong: number; loai: "nhom" | "khac" | "tieu_hao"; nhom_id?: number | null }[];
  theo_trang_thai?: Record<string, number>;
  luong: Record<"nhap_hang" | "cho_ke_toan" | "kho_hcns" | "ban_giao" | "dang_su_dung" | "xu_ly" | "bao_hong", number>;
}

type TabViec = "tat-ca" | "cho-duyet" | "cap-phat" | "ban-giao" | "khac";

const MAU_NHOM = [
  { mau: "#00A2B4", dot: "dot-teal" },
  { mau: "#1D70B8", dot: "dot-blue" },
  { mau: "#7952CC", dot: "dot-purple" },
  { mau: "#F59E0B", dot: "dot-amber" },
  { mau: "#94A3B8", dot: "dot-gray" },
];
const MAU_TIEU_HAO = { mau: "#10B981", dot: "dot-green" };

// ---------------------------------------------------------------------------------------------
// Bieu do cot (chi phi mua sam - truc phai) + duong (tong gia tri - truc trai), ve tu du lieu that.
function mocDep(max: number): number {
  if (max <= 0) return 1;
  const mu = Math.pow(10, Math.floor(Math.log10(max)));
  const buoc = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((b) => b * mu >= max) ?? 10;
  return buoc * mu;
}
function donVi(max: number): { chia: number; ten: string } {
  return max >= 1e9 ? { chia: 1e9, ten: t("Tỷ đồng") } : { chia: 1e6, ten: t("Triệu đồng") };
}
function duongCong(pts: { x: number; y: number }[]): string {
  if (!pts.length) return "";
  let d = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x},${p2.y}`;
  }
  return d;
}

function BieuDoThang({ data }: { data: TongQuan["theo_thang"] }) {
  const X0 = 30;
  const X1 = 426;
  const Y0 = 20;
  const Y1 = 128;
  const buoc = data.length > 1 ? (X1 - X0 - 16) / (data.length - 1) : 0;
  const maxTong = mocDep(Math.max(...data.map((d) => d.tong_gia_tri), 0));
  const maxMua = mocDep(Math.max(...data.map((d) => d.chi_phi_mua), 0));
  const dvTrai = donVi(maxTong);
  const dvPhai = donVi(maxMua);
  const y = (v: number, max: number) => Y1 - (v / max) * (Y1 - Y0);
  const pts = data.map((d, i) => ({ x: X0 + 8 + i * buoc, y: +y(d.tong_gia_tri, maxTong).toFixed(1) }));
  const nhan = (v: number, dv: { chia: number }) => fmtSo(v / dv.chia, v / dv.chia < 10 && v % dv.chia ? 1 : 0);

  return (
    <div className="monthly-chart-wrap">
      <div className="y-axis-label">{dvTrai.ten}</div>
      <div className="y-axis-label y-axis-label-right">{dvPhai.ten}</div>
      <svg className="monthly-chart-svg" viewBox="0 0 460 160" preserveAspectRatio="none">
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9BE3EA" />
            <stop offset="100%" stopColor="#D5F4F7" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => {
          const yy = Y0 + (i * (Y1 - Y0)) / 3;
          return (
            <g key={i}>
              <line x1={X0} y1={yy} x2={X1} y2={yy} stroke={i === 3 ? "#E2E8F0" : "#F1F5F9"} strokeWidth="1" strokeDasharray={i === 3 ? undefined : "3 3"} />
              <text x={X0 - 6} y={yy + 3} fontSize="9" fill="#94A3B8" textAnchor="end">
                {nhan((maxTong * (3 - i)) / 3, dvTrai)}
              </text>
              <text x={X1 + 5} y={yy + 3} fontSize="9" fill="#94A3B8" textAnchor="start">
                {nhan((maxMua * (3 - i)) / 3, dvPhai)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = Y1 - y(d.chi_phi_mua, maxMua);
          return (
            <rect key={d.thang} x={pts[i].x - 6.5} y={Y1 - h} width="13" height={Math.max(h, d.chi_phi_mua > 0 ? 1 : 0)} rx="1.5" fill="url(#barGrad)">
              <title>{t("{x} - Chi phí mua sắm: {x2}", { x: fmtThang(d.thang), x2: fmtGiaTri(d.chi_phi_mua) })}</title>
            </rect>
          );
        })}
        <path d={duongCong(pts)} fill="none" stroke="#00A2B4" strokeWidth="2.2" strokeLinecap="round" />
        {data.map((d, i) => (
          <circle key={d.thang} cx={pts[i].x} cy={pts[i].y} r="3.2" fill="#00A2B4" stroke="#FFFFFF" strokeWidth="1.5">
            <title>{t("{x} - Tổng giá trị: {x2}", { x: fmtThang(d.thang), x2: fmtGiaTri(d.tong_gia_tri) })}</title>
          </circle>
        ))}
        {data.map((d, i) => (
          <text key={d.thang} x={pts[i].x} y="144" fontSize="8.5" fill="#94A3B8" textAnchor="middle">
            {fmtThang(d.thang)}
          </text>
        ))}
      </svg>
    </div>
  );
}


// ---------------------------------------------------------------------------------------------
/** v1.013 (demo sep duyet, GD5): bo cuc Tong quan giong demo - Viec cua ban (4 the) · So lieu chinh (4 so) · dai trang thai TS
 *  (bam = mo Danh muc TS loc san) · bieu do gia tri theo thang + canh bao theo loai · bang viec dang mo · thanh viec day. */
export function TongQuanScreen() {
  const auth = useAuth();
  const { params, navigate } = useNav();
  const { viec, reload: reloadViec } = useDuLieuChung();
  const [khoang, setKhoang] = useState<KhoangNgay>(() => khoangMacDinh("nam-nay"));
  const [khoId, setKhoId] = useState(params.kho_id ?? "");
  const [data, setData] = useState<TongQuan | null>(null);
  const [canhBao, setCanhBao] = useState<CanhBao[] | null>(null);
  const [soThang, setSoThang] = useState(12);
  const [loi, setLoi] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoi(null);
    const qs = new URLSearchParams({ tu: khoang.tu, den: khoang.den });
    if (khoId) qs.set("kho_id", khoId);
    const qsCb = khoId ? `?kho_id=${khoId}` : "";
    try {
      const [tq, cb] = await Promise.all([
        api.get<TongQuan>(`/dashboard/tong-quan?${qs}`),
        api.get<{ rows: CanhBao[] }>(`/dashboard/canh-bao${qsCb}`),
        reloadViec(),
      ]);
      setData(tq);
      setCanhBao(cb.rows);
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được số liệu tổng quan.")));
    }
  }, [khoang, khoId, reloadViec]);

  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  const user = auth.status === "authenticated" ? auth.user : null;
  /** Chuyen man neu nguoi dung duoc mo (nut/the khong co quyen thi khong bam duoc). */
  const diToi = (tab: TabKey, p?: NavParams) => (user && duocMoTab(user, tab) ? () => navigate(tab, p) : undefined);

  useThanhTren(
    {
      tieuDe: t("Tổng quan"),
      phu: user ? t("Xin chào {x}", { x: user.ten || user.email }) : undefined,
      sau: (
        <span className="tren-chon tren-ky">
          <DateRangeFilter value={khoang} onChange={setKhoang} />
          <KhoFilter value={khoId} onChange={setKhoId} />
        </span>
      ),
    },
    [khoang, khoId, user?.ten],
  );

  const rows = viec?.rows ?? [];
  const nhomViec: { k: TabViec; l: string }[] = [
    { k: "cho-duyet", l: t("Chờ duyệt") },
    { k: "ban-giao", l: t("Chờ nhận / bàn giao") },
    { k: "cap-phat", l: t("Cấp phát") },
    { k: "khac", l: t("Việc khác") },
  ];
  const theViec = nhomViec.map((g) => {
    const ds = rows.filter((r) => r.tab === g.k);
    const theoLoai = new Map<string, number>();
    for (const r of ds) theoLoai.set(r.loai, (theoLoai.get(r.loai) ?? 0) + 1);
    const dong: [ReactNode, ReactNode][] = [...theoLoai.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([l, n]) => [tS(l), n]);
    const qua = ds.filter((r) => r.qua_han).length;
    if (qua) dong.push([t("Quá hạn 48 giờ"), qua]);
    if (!dong.length) dong.push([t("Không có việc"), "—"]);
    return { ...g, c: ds.length, qua, dong };
  });

  const k = data?.kpi;
  const cb = (loai: string) => canhBao?.find((x) => x.loai === loai)?.so_luong ?? 0;
  const thang = data ? data.theo_thang.slice(-soThang) : [];
  const tt = data?.theo_trang_thai ?? {};
  const ttDefs = Object.entries(TRANG_THAI_TS).filter(([code]) => tt[code]).map(([code, x]) => ({ k: x.label, l: x.label, code }));
  const ttDem = Object.fromEntries(ttDefs.map((d) => [d.k, tt[d.code]]));
  const cbMax = Math.max(1, ...(canhBao ?? []).map((x) => x.so_luong));
  const viecMo = [...rows].sort((a, b) => Number(b.qua_han) - Number(a.qua_han) || a.thoi_gian.localeCompare(b.thoi_gian));

  return (
    <div className="dashboard-container">
      {loi && <div className="alert alert-error">{loi}</div>}

      <div className="sec">{t("Việc cần xử lý của bạn")} {rows.length > 0 && <span className="badge b-err">{rows.length}</span>}</div>
      <div className="g4" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))" }}>
        {theViec.map((v) => (
          <TheViec key={v.k} l={v.l} c={v.c} cam={!v.qua} dong={v.dong} onClick={() => navigate("viec-can-lam", { tab: v.k })} />
        ))}
      </div>

      <div className="sec">{t("Số liệu chính")}</div>
      <div className="g4">
        <Kpi l={t("Tổng tài sản")} v={k ? fmtSo(k.tong_ts.so_luong) : "…"} s={k ? t("nguyên giá {x}", { x: fmtGiaTriDong(k.tong_ts.gia_tri) }) : ""} onClick={diToi("tai-san")} />
        <Kpi
          l={t("Đang sử dụng")}
          v={k ? fmtSo(k.dang_su_dung.so_luong) : "…"}
          s={k && k.tong_ts.so_luong ? t("{x}% tổng tài sản", { x: Math.round((k.dang_su_dung.so_luong / k.tong_ts.so_luong) * 100) }) : ""}
          cls="ok"
          onClick={diToi("tai-san", { trang_thai: "Dang cap phat" })}
        />
        <Kpi l={t("Sắp hết bảo hành")} v={fmtSo(cb("sap-het-bao-hanh"))} s={t("trong 30 ngày tới")} cls="cam" onClick={diToi("bao-cao", { tab: "sap-het-bao-hanh" })} />
        <Kpi l={t("Vật tư dưới tối thiểu")} v={fmtSo(cb("duoi-ton-toi-thieu"))} s={t("gồm hết hàng + dưới mức")} cls="red" onClick={diToi("canh-bao", { loai: "duoi-ton-toi-thieu" })} />
      </div>

      <div style={{ height: 14 }} />
      {ttDefs.length > 0 && (
        <DaiLuong
          tieuDe={t("Tài sản theo trạng thái")}
          defs={ttDefs}
          dem={ttDem}
          chon={null}
          onChon={(x) => { const d = ttDefs.find((y) => y.k === x); if (d) diToi("tai-san", { trang_thai: d.code })?.(); }}
          donVi={t("tài sản")}
        />
      )}

      <div className="g2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3>
            {t("Giá trị tài sản theo tháng")}
            <span className="sp" />
            <span className="seg">
              <button className={soThang === 6 ? "on" : ""} onClick={() => setSoThang(6)}>{t("6 tháng")}</button>
              <button className={soThang === 12 ? "on" : ""} onClick={() => setSoThang(12)}>{t("12 tháng")}</button>
            </span>
          </h3>
          {data ? <BieuDoThang data={thang} /> : <div className="monthly-chart-wrap" />}
          {data && data.ts_thieu_ngay_mua > 0 && (
            <div className="chart-note" title={t("Tài sản nhập từ dữ liệu cũ không có ngày mua được tính vào giá trị đầu kỳ, không tính vào chi phí mua sắm theo tháng.")}>
              * {fmtSo(data.ts_thieu_ngay_mua)} {t("tài sản thiếu ngày mua - tính vào giá trị đầu kỳ")}
            </div>
          )}
        </div>
        <div className="card">
          <h3>
            {t("Cảnh báo theo loại")}
            <span className="sp" />
            <button className="lnk" onClick={() => navigate("canh-bao", khoId ? { kho_id: khoId } : undefined)}>{t("Xem tất cả ›")}</button>
          </h3>
          {!canhBao && <div className="muted">{t("Đang tải…")}</div>}
          <div className="bars">
            {canhBao?.map((x) => (
              <div key={x.loai} className="bar" role="button" style={{ cursor: "pointer" }} onClick={() => navigate("canh-bao", { loai: x.loai, ...(khoId ? { kho_id: khoId } : {}) })} title={tS(x.mo_ta)}>
                <span>{tS(x.tieu_de)}</span>
                <span className="tr">
                  <i style={{ width: `${(x.so_luong / cbMax) * 100}%`, background: x.muc_do === "cao" ? "#ff3b30" : x.muc_do === "trung_binh" ? "#ff9500" : "#af52de" }} />
                </span>
                <span className="v">{fmtSo(x.so_luong)}</span>
              </div>
            ))}
          </div>
          <div className="note blue" style={{ marginTop: 14 }}>
            {t("Cảnh báo \"theo dõi\" (sắp hết bảo hành, giá bất thường) bỏ qua được và hoàn tác được; loại cần hành động thì không.")}
          </div>
        </div>
      </div>

      <ViecTable id="tq-viec" tieuDe={t("Việc đang mở")} rows={viecMo} max={12} trong={viec ? t("Không có việc cần xử lý.") : t("Đang tải…")} />

      <ThanhViec
        buoc={t("Hôm nay")}
        vaiTro={user ? tenVaiTro(user.vai_tro) : undefined}
        moTa={rows.length ? t("{x} việc đang chờ bạn · {y} việc quá hạn", { x: rows.length, y: rows.filter((r) => r.qua_han).length }) : t("Không có việc nào đang chờ bạn")}
        chinh={{ label: <>{t("Xử lý việc")} ›</>, onClick: () => navigate("viec-can-lam") }}
        phu={[
          ...(diToi("canh-bao") ? [{ label: t("Cảnh báo"), onClick: () => navigate("canh-bao") }] : []),
          ...(diToi("bao-cao") ? [{ label: t("Báo cáo"), onClick: () => navigate("bao-cao") }] : []),
        ]}
      />
    </div>
  );
}
