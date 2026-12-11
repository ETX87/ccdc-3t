import { t } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ChevronDown, Download, Layers, Package, Search, Truck } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { KpiCard } from "../components/KpiCard";
import { useNav } from "../lib/navigation";
import { laQuanTri } from "../lib/menu";
import { useKhiThayDoi } from "../lib/suKien";
import { fmtGiaTri, fmtGiaTriDong, fmtSo, homNayVN } from "../lib/format";
import { LOAI_KHO, laKhoTon, thongBaoLoi } from "../lib/nhan";
import type { LoaiKho } from "../types";
import { TonTheoKho, TonVtCacKhoModal } from "../components/TonTheoKho";
import { useChiTiet } from "../components/ChiTiet";
import { DieuChinhTonModal, TheKhoModal } from "../components/TheKho";
import { isHcns } from "../lib/nhan";
import { SoTon, TienTe } from "../components/NoiBat";
import { ChonLoc } from "../components/ChonLoc";
import { BangDemo, type CotBang, type Loc } from "../gd/Bang";
import { DaiLuong } from "../gd/Khoi";
import { useThanhTren } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";

interface KhoRow {
  id: number;
  ten_kho: string;
  loai: LoaiKho;
  bat_tat: number;
  cong_ty_id?: number;
}
interface TonRow {
  id: string;
  ten_vt: string;
  don_vi_tinh: string | null;
  ten_nhom: string | null;
  don_gia_tham_khao: number | null;
  ton: number;
  dang_chuyen_den?: number;
  so_kho_con_hang?: number;
  so_kho_am?: number;
}

// Ton tinh DONG theo kho tai thoi diem xem (view v_ton_kho) - khong luu san trong danh muc. Quan tri xem
// toan he thong / moi kho; thu kho chi kho minh phu trach (server kiem lai).
export function TonTieuHaoScreen({ tabs }: { tabs?: ReactNode }) {
  const auth = useAuth();
  const { moVatTu } = useChiTiet();
  const { params, navigate } = useNav();
  const user = auth.status === "authenticated" ? auth.user : null;
  const toanBo = !!user && (laQuanTri(user) || !!user.xem_ton);
  const myKho = useMemo(() => (user?.kho_phu_trach ?? []).filter(laKhoTon), [user]);
  const [khos, setKhos] = useState<KhoRow[]>([]);
  const [khoId, setKhoId] = useState<string>(params.kho_id ?? (!toanBo && myKho.length === 1 ? String(myKho[0].id) : ""));
  const [rows, setRows] = useState<TonRow[] | null>(null);
  // v1.012 bang kieu Excel: "an ton 0" / "chi ton am" -> cot loc "Tinh trang ton" (chon nhieu); bam KPI / link dat lai bo loc.
  const TT_CON = t("Còn hàng"), TT_HET = t("Hết (tồn 0)"), TT_AM = t("Tồn âm"), TT_VE = t("Đang chuyển đến");
  const locMacDinh = (): Loc => (params.ton_am === "1" ? { tinh_trang: [TT_AM] } : { tinh_trang: [TT_CON, TT_AM, TT_VE], ...(params.q ? { ten_vt: params.q } : {}) });
  const [locBd, setLocBd] = useState<{ key: number; F: Loc }>(() => ({ key: 0, F: locMacDinh() }));
  const [moc, setMoc] = useState<string | null>(null);
  const datLoc = (F: Loc) => {
    setLocBd((x) => ({ key: x.key + 1, F }));
    setMoc(Array.isArray(F.tinh_trang) && F.tinh_trang.length === 1 && Object.keys(F).length === 1 ? F.tinh_trang[0] : null);
  };
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  // "vt" = danh sach theo vat tu (1 kho / cong don); "kho" = ma tran vat tu x kho.
  const [cheDo, setCheDo] = useState<"vt" | "kho">(params.che_do === "kho" ? "kho" : "vt");
  const [ccKho, setCcKho] = useState<ReactNode>(null); // v1.013: nut cua ma tran ton theo kho -> thanh tren
  const [theKho, setTheKho] = useState<TonRow | null>(null);
  const [cacKho, setCacKho] = useState<TonRow | null>(null); // ton 1 vat tu o tung kho
  const [dieuChinh, setDieuChinh] = useState<string[] | null>(null);

  useEffect(() => {
    if (toanBo)
      api
        .get<{ rows: KhoRow[] }>("/kho")
        .then((r) => setKhos(r.rows.filter((k) => k.bat_tat && laKhoTon(k))))
        .catch(() => setKhos([]));
    else setKhos(myKho.map((k) => ({ ...k, bat_tat: 1 })));
  }, [toanBo, myKho]);

  const load = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    try {
      const res = await api.get<{ rows: TonRow[] }>(`/bao-cao/ton-kho${khoId ? `?kho_id=${khoId}` : ""}`);
      setRows(res.rows);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được tồn kho.")));
      setRows([]);
    } finally {
      setDangTai(false);
    }
  }, [khoId]);
  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  const tinhTrang = (r: TonRow): string[] => {
    const ds: string[] = [];
    if (r.ton < 0 || (!khoId && (r.so_kho_am ?? 0) > 0)) ds.push(TT_AM);
    if (r.ton > 0) ds.push(TT_CON);
    if (r.ton === 0) ds.push(TT_HET);
    if ((r.dang_chuyen_den ?? 0) > 0) ds.push(TT_VE);
    return ds;
  };
  const tk = useMemo(() => {
    const all = rows ?? [];
    return {
      conHang: all.filter((r) => r.ton > 0).length,
      giaTri: all.reduce((s, r) => s + (r.ton > 0 ? r.ton * (r.don_gia_tham_khao ?? 0) : 0), 0),
      thieuGia: all.filter((r) => r.ton > 0 && !r.don_gia_tham_khao).length,
      am: all.filter((r) => r.ton < 0 || (r.so_kho_am ?? 0) > 0).length,
      dangDen: all.filter((r) => (r.dang_chuyen_den ?? 0) > 0).length,
      tongDangDen: all.reduce((s, r) => s + (r.dang_chuyen_den ?? 0), 0),
    };
  }, [rows]);
  const khoChon = khos.find((k) => String(k.id) === khoId);
  const tenKho = khoChon?.ten_kho ?? (toanBo ? (user && !laQuanTri(user) ? t("Toàn công ty") : t("Toàn hệ thống")) : t("Các kho của tôi"));
  // Dieu chinh ton: HCNS (moi kho cong ty minh) hoac thu kho cua kho dang chon - server kiem lai.
  const duocDieuChinh = !!khoChon && !!user && (isHcns(user) || myKho.some((k) => k.id === khoChon.id));

  useThanhTren(
    {
      tieuDe: t("Tồn kho tiêu hao"),
      tabs: [{ k: "vt", l: t("Theo vật tư") }, { k: "kho", l: t("Tồn theo từng kho") }],
      tab: cheDo,
      onTab: (k) => setCheDo(k as "vt" | "kho"),
      sau:
        cheDo === "vt" ? (
          <label className="header-dropdown select-dropdown tren-chon" title={t("Kho tính tồn")}>
            <ChonLoc value={khoId} onChange={(e) => setKhoId(e.target.value)} aria-label={t("Kho")}>
              <option value="">{toanBo ? (user && !laQuanTri(user) ? t("Toàn công ty (cộng mọi kho)") : t("Toàn hệ thống (cộng mọi kho)")) : t("Tất cả kho của tôi")}</option>
              {khos.map((k) => (
                <option key={k.id} value={k.id}>{k.ten_kho} ({LOAI_KHO[k.loai]})</option>
              ))}
            </ChonLoc>
            <ChevronDown size={13} className="dropdown-arrow" />
          </label>
        ) : (
          ccKho
        ),
    },
    [cheDo, khoId, khos, toanBo, ccKho],
  );
  const cot: CotBang<TonRow>[] = [
    { k: "id", l: t("Mã"), t: "text", r: (r) => <MaCopy ma={r.id} onMo={() => moVatTu(r.id)} />, m: "title" },
    { k: "ten_vt", l: t("Tên vật tư"), t: "text", r: (r) => <button type="button" className="so-link" title={t("Xem tồn từng kho, lịch sử phiếu")} onClick={() => moVatTu(r.id)}>{r.ten_vt}</button>, x: (r) => r.ten_vt, m: "sub" },
    { k: "ten_nhom", l: t("Nhóm"), t: "set", v: (r) => r.ten_nhom ?? "", m: "sub" },
    { k: "don_vi_tinh", l: t("ĐVT"), t: "set", v: (r) => r.don_vi_tinh ?? "" },
    {
      k: "ton", l: t("Tồn"), t: "num", al: "r", m: "amt",
      r: (r) => <><SoTon so={r.ton} />{!khoId && (r.so_kho_am ?? 0) > 0 && <div><span className="nb-tuoi nb-red">{r.so_kho_am} {t("kho âm")}</span></div>}</>,
    },
    { k: "tinh_trang", l: t("Tình trạng tồn"), t: "set", v: tinhTrang, r: (r) => tinhTrang(r).map((x) => <span key={x} className={`badge ${x === TT_AM ? "b-err" : x === TT_HET ? "" : x === TT_VE ? "b-info" : "b-ok"}`} style={{ marginRight: 4 }}>{x}</span>), m: "badge" },
    { k: "don_gia_tham_khao", l: t("Giá tham khảo"), t: "num", al: "r", v: (r) => r.don_gia_tham_khao ?? 0, xls: true },
    { k: "gia_tri", l: t("Giá trị tồn"), t: "num", al: "r", v: (r) => (r.ton > 0 && r.don_gia_tham_khao ? r.ton * r.don_gia_tham_khao : 0), r: (r) => <TienTe so={r.ton > 0 && r.don_gia_tham_khao ? r.ton * r.don_gia_tham_khao : null} />, m: "meta" },
    khoId
      ? { k: "dang_chuyen_den", l: t("Đang chuyển đến"), t: "num", al: "r", v: (r) => r.dang_chuyen_den ?? 0, r: (r) => (r.dang_chuyen_den ? fmtSo(r.dang_chuyen_den, 2) : "-"), m: "meta" }
      : {
          k: "so_kho_con_hang", l: t("Số kho còn hàng"), t: "num", al: "r", v: (r) => r.so_kho_con_hang ?? 0, m: "meta",
          r: (r) => ((r.so_kho_con_hang ?? 0) > 0 || (r.so_kho_am ?? 0) > 0 ? <button type="button" className="so-link" title={t("Xem tồn từng kho")} onClick={() => setCacKho(r)}>{t("{x} kho", { x: fmtSo(r.so_kho_con_hang ?? 0) })}</button> : <span className="muted">0</span>),
        },
    {
      k: "tac", l: "",
      r: (r) => (
        <div className="row-actions">
          {khoChon ? (
            <button className="btn btn-outline btn-sm" onClick={() => setTheKho(r)} title={t("Thẻ kho: nhập / xuất từng phiếu, tồn lũy kế")}>{t("Thẻ kho")}</button>
          ) : (
            <button className="btn btn-outline btn-sm" onClick={() => setCacKho(r)} title={t("Xem tồn từng kho")}>{t("Xem các kho")}</button>
          )}
          {r.ton < 0 && duocDieuChinh && <button className="btn btn-outline btn-sm" onClick={() => setDieuChinh([r.id])}>{t("Điều chỉnh")}</button>}
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-container">
      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<Package size={20} className="text-white" />}
          watermark={<Package size={52} />}
          label={t("Mặt hàng còn tồn")}
          value={fmtSo(tk.conHang)}
          trend={<div className="kpi-trend"><span className="trend-sub">{tenKho}</span></div>}
          subtext={t("{x} mặt hàng có phát sinh", { x: fmtSo((rows ?? []).length) })}
          onClick={() => datLoc({ tinh_trang: [TT_CON, TT_AM, TT_VE] })}
        />
        <KpiCard
          tone="purple"
          icon={<Layers size={20} className="text-white" />}
          watermark={<Layers size={52} />}
          label={t("Giá trị tồn (giá tham khảo)")}
          value={fmtGiaTri(tk.giaTri)}
          trend={
            <div className={`kpi-trend ${tk.thieuGia ? "trend-warning" : "trend-up"}`}>
              <span className="trend-sub">{tk.thieuGia ? t("{x} mặt hàng chưa có giá tham khảo", { x: fmtSo(tk.thieuGia) }) : t("Mọi mặt hàng đều có giá")}</span>
            </div>
          }
          subtext={fmtGiaTriDong(tk.giaTri)}
        />
        <KpiCard
          tone={tk.am ? "red" : "blue-light"}
          icon={<AlertTriangle size={20} className="text-white" />}
          watermark={<AlertTriangle size={52} />}
          label={t("Vật tư tồn âm")}
          value={fmtSo(tk.am)}
          tangLaXau
          trend={<div className={`kpi-trend ${tk.am ? "trend-danger" : "trend-up"}`}><span className="trend-sub">{tk.am ? t("Xuất vượt nhập - cần kiểm kê, điều chỉnh") : t("Không có tồn âm")}</span></div>}
          onClick={() => datLoc({ tinh_trang: [TT_AM] })}
        />
        <KpiCard
          tone="blue"
          icon={<Truck size={20} className="text-white" />}
          watermark={<Truck size={52} />}
          label={t("Đang chuyển đến")}
          value={khoId ? fmtSo(tk.dangDen) : "-"}
          trend={
            <div className="kpi-trend">
              <span className="trend-sub">{khoId ? t("{x} đơn vị trên đường tới kho", { x: fmtSo(tk.tongDangDen) }) : t("Chọn 1 kho để xem hàng đang tới")}</span>
            </div>
          }
          onClick={() => navigate("viec-can-lam", { tab: "ban-giao" })}
        />
      </div>

      {loi && <div className="alert alert-error">{loi}</div>}

      {cheDo === "kho" ? (
        <div className="content-card task-card-full">
          <TonTheoKho tim="" onCongCu={setCcKho} />
        </div>
      ) : (
        <div>
          {/* v1.013 (demo): dai "Theo tinh trang ton" - bam 1 moc = loc bang */}
          {(() => {
            const dem: Record<string, number> = {};
            for (const r of rows ?? []) for (const x of tinhTrang(r)) dem[x] = (dem[x] ?? 0) + 1;
            const defs = [TT_AM, TT_HET, TT_VE, TT_CON].map((k) => ({ k, l: k }));
            return <DaiLuong tieuDe={t("Theo tình trạng tồn")} defs={defs} dem={dem} loi={{ [TT_AM]: dem[TT_AM] ?? 0 }} chon={moc} onChon={(k) => datLoc(k ? { tinh_trang: [k] } : { tinh_trang: [TT_CON, TT_AM, TT_VE] })} donVi={t("mặt hàng")} />;
          })()}
          <p className="muted small" style={{ margin: "0 2px 8px" }}>
            {t("Tồn = hàng đã nhận vào kho − hàng đã xuất (kể cả đang chuyển). Hàng nhập mua chỉ vào tồn sau khi Kế toán duyệt.")}
          </p>
          <BangDemo<TonRow>
            key={`${locBd.key}-${khoId}`}
            id="ton-tieu-hao"
            tieuDe={t("Tồn theo vật tư")}
            cot={cot}
            dong={rows ?? []}
            trong={rows === null ? t("Đang tải…") : t("Không có vật tư khớp bộ lọc.")}
            bam={(r) => moVatTu(r.id)}
            locBanDau={locBd.F}
            soDongTrang={[20, 50, 100, 200]}
            tongTxt={(rs) => fmtGiaTriDong(rs.reduce((s, r) => s + (r.ton > 0 && r.don_gia_tham_khao ? r.ton * r.don_gia_tham_khao : 0), 0))}
            tenFile={`Ton_kho_${tenKho.replace(/\s+/g, "_")}_${homNayVN()}`}
          />
        </div>
      )}

      <ThanhViec
        buoc={t("Tồn kho tiêu hao")}
        vaiTro={duocDieuChinh ? t("Thủ kho · HCNS") : undefined}
        moTa={tk.am ? t("{x} vật tư tồn âm — kiểm kê rồi lập phiếu điều chỉnh (Kế toán duyệt)", { x: fmtSo(tk.am) }) : t("Tồn tính tại thời điểm xem; bấm vật tư để xem thẻ kho, lịch sử")}
        chinh={cheDo === "vt" && duocDieuChinh ? { label: <><Layers size={14} /> {t("Điều chỉnh tồn")} ›</>, onClick: () => setDieuChinh([]), title: t("Nhập tồn đếm thực tế, lập phiếu điều chỉnh chờ Kế toán duyệt") } : null}
        phu={[{ label: <><Truck size={14} /> {t("Hàng đang về")}</>, onClick: () => navigate("viec-can-lam", { tab: "ban-giao" }) }]}
      />
      {cacKho && <TonVtCacKhoModal vt={cacKho} onClose={() => setCacKho(null)} />}
      {theKho && khoChon && <TheKhoModal khoId={khoChon.id} tenKho={khoChon.ten_kho} vt={theKho} onClose={() => setTheKho(null)} />}
      {dieuChinh && khoChon && (
        <DieuChinhTonModal
          khoId={khoChon.id}
          congTyId={khoChon.cong_ty_id ?? null}
          tenKho={khoChon.ten_kho}
          ds={(rows ?? []).map((r) => ({ id: r.id, ten_vt: r.ten_vt, don_vi_tinh: r.don_vi_tinh, ton: r.ton }))}
          chonSan={dieuChinh}
          onClose={() => setDieuChinh(null)}
        />
      )}
    </div>
  );
}
