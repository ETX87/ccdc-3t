/**
 * v0.177 BANG DUNG CHUNG = DUNG bang Excel T() cua demo (markup .tbar / .tw / .tbl / .mcards / .mfil / .pop):
 *  - tieu de cot: bam ten = sap xep (▲▼), nut pheu = popover loc theo kieu (chu: tim khong dau; set: chon nhieu co dem; so / ngay: tu - den)
 *  - cot dang loc to cam + chip "Cot: gia tri ×" tren thanh bang; "n / tong dong"; o tim thanh tren (useTimKiem) loc cot chu
 *  - ☆ Bo loc (luu tren may, dat mac dinh), Cot ▾ (an / hien cot, nho tren may), ↓ Excel (dung cac dong dang loc)
 *  - dien thoai: moi dong = 1 the (.mcard: m = title / amt / sub / badge / meta) + hang nut loc (.mfil)
 *  - chon nhieu (chon): o tick dau dong + "chon tat ca"; trang doc ds da chon de doi thanh viec.
 * Bang phan trang phia server: truyen `ngoai` (dong da loc san) - dot sau.
 */
import { t } from "../lib/i18n";
import { Fragment, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { gocGd, KhungCtx, TamTruot, useChiemTb, useMayTinh, useTimKiem, useToast } from "./ThanhTren";
import { exportRowsToXlsx } from "../lib/exportXlsx";

export type KieuCot = "text" | "set" | "num" | "date";
export interface CotBang<R> {
  k: string; l: string; t?: KieuCot;
  /** gia tri loc / sap xep (mac dinh r[k]); mang = nhieu gia tri */
  v?: (r: R) => unknown;
  /** o hien thi (mac dinh: ngay dd/mm/yyyy, so tach nghin, chu) */
  r?: (r: R) => ReactNode;
  al?: "r";
  /** vi tri tren the dien thoai */
  m?: "title" | "amt" | "sub" | "badge" | "meta";
  /** gia tri xuat Excel (mac dinh v) */
  x?: (r: R) => string | number | null | undefined;
  /** v0.184: LUON xuat Excel ke ca khi cot dang an tren bang (vd Don PO: ID CRM, ID dat hang, kho, ghi chu, cac ngay) */
  xls?: boolean;
  /** khong dua vao file Excel (vd cot chi co nut / anh) */
  noX?: boolean;
}
export type Loc = Record<string, string | string[]>;
export type SapXep = { k: string | null; d: 1 | -1 };
/** Bang phan trang PHIA SERVER (vd phieu tieu hao 13k+ dong): bang KHONG tu loc / sap xep - bao bo loc + sap xep len trang de gui server
 *  (luat chu he thong 07/11/2026 "bang phan trang server thi loc / sap xep phai gui len server"). */
export interface BangNgoai<R> {
  /** tong so dong khop bo loc (server tra) */ tong: number;
  /** trang dang xem (tu 1) + so dong / trang (server co dinh) */ trang: number; coTrang: number; onTrang: (n: number) => void;
  /** bo loc / sap xep doi -> trang goi lai API (ve trang 1) */ onLoc: (F: Loc, S: SapXep) => void;
  /** gia tri cho o chon nhieu cua cot "set" (server khong tra het dong nen bang khong tu dem duoc) */ giaTri?: Record<string, string[]>;
  /** Excel: lay TOAN BO dong khop bo loc (khong chi trang dang xem) */ xuat?: () => Promise<R[]>;
  dangTai?: boolean;
}

export const boDau = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
export const soVN = (n: unknown) => Number(n || 0).toLocaleString("vi-VN");
export const ngayVN = (s?: string | null) => { if (!s) return "—"; const [y, m, d] = String(s).slice(0, 10).split("-"); return `${d}/${m}/${y}`; };

const docLS = <T,>(k: string, mac: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : mac; } catch { return mac; } };

export function BangDemo<R>({ id, cot, dong, tieuDe = t("Danh sách"), khoa = (r: any) => r.id, chon, onChon, bam, chan, chanCot, tongTxt, congCu, max = 200, trong, noq, tenFile, anMacDinh = [], lenTren = true, soDongTrang, ngoai, locBanDau, lopDong }: {
  id: string; cot: CotBang<R>[]; dong: R[];
  tieuDe?: ReactNode; khoa?: (r: R) => string | number;
  /** chon nhieu: tap khoa dang chon + doi */
  chon?: Set<string | number>; onChon?: (s: Set<string | number>) => void;
  /** bam dong; rs = cac dong dang hien (sau loc / sap xep) - vd luu thu tu cho ‹ › */
  bam?: (r: R, rs: R[]) => void;
  /** dong tong cuoi bang (cac <td>) theo dong dang loc */
  chan?: (rs: R[]) => ReactNode;
  /** dong tong theo COT (khoa cot -> o); o cot dau tien hien nhan "Cong n dong"; tu khop khi an / hien cot */
  chanCot?: (rs: R[]) => Record<string, ReactNode>;
  /** cot an mac dinh (nguoi dung bat lai o Cot ▾) */
  anMacDinh?: string[];
  /** v0.195: bang chinh dua ten + so dong + Bo loc / Cot / Excel len thanh tren (mac dinh co; bang phu dat false) */
  lenTren?: boolean;
  /** v0.197 phan trang: cac lua chon so dong / trang (vd [10, 20, 50, 100, 200]); mac dinh 20 (neu co) hoac phan tu dau. Khong truyen = hien toi da `max` dong nhu cu */
  soDongTrang?: number[];
  tongTxt?: (rs: R[]) => string;
  /** nut them tren thanh bang (truoc ↓ Excel) */
  congCu?: ReactNode;
  max?: number; trong?: string; noq?: boolean; tenFile?: string;
  /** bo loc ban dau (vd bam the KPI / link tu man khac) - doi = dat lai bo loc bang (trang doi `key` cua bang de ap dung) */
  locBanDau?: Loc;
  /** che do loc / sap xep / phan trang phia server */
  ngoai?: BangNgoai<R>;
  /** class them cho dong (vd to dong tre han) */
  lopDong?: (r: R) => string;
}) {
  const q = useTimKiem();
  // v0.189 (chu he thong 02/12 "nhan vien vao xem lk ton nhung lai ko nhin thay gi ca"): o tim thanh tren dang loc bang -> hien ro + xoa 1 cham
  const { datQ } = useContext(KhungCtx);
  const uid = useId();
  const mayTinh = useMayTinh();
  const slot = useChiemTb(`${id}${uid}`, lenTren && mayTinh);
  const toast = useToast();
  const [F, setF] = useState<Loc>(() => locBanDau ?? docLS<{ ten: string; F: Loc; mac?: boolean }[]>(`bang-luu:${id}`, []).find((x) => x.mac)?.F ?? {});
  const [S, setS] = useState<{ k: string | null; d: 1 | -1 }>({ k: null, d: 1 });
  // v0.184: cot moi them sau lan nguoi dung luu "Cot ▾" (khong co trong danh sach cot da biet luc luu) -> theo mac dinh (an neu nam trong anMacDinh)
  const [an, setAn] = useState<string[]>(() => {
    const luu = localStorage.getItem(`bang-cot:${id}`); if (!luu) return anMacDinh;
    const a = docLS<string[]>(`bang-cot:${id}`, anMacDinh);
    const biet = docLS<string[] | null>(`bang-cot-biet:${id}`, null);
    return [...a, ...anMacDinh.filter((k) => !a.includes(k) && (biet ? !biet.includes(k) : !!cot.find((c) => c.k === k)?.xls))];
  });
  const [pop, setPop] = useState<{ k: string; x: number; y: number } | null>(null);
  const [tam, setTam] = useState<null | "cot" | "luu">(null);
  const V = (c: CotBang<R>, r: R): unknown => (c.v ? c.v(r) : (r as any)[c.k]);
  const vals = (c: CotBang<R>, r: R) => ([] as unknown[]).concat(V(c, r) ?? "").map((x) => (x === "" ? t("(Trống)") : String(x)));
  const qua = (r: R, bo?: string) => {
    if (q && !noq) { const s = boDau(q); if (!cot.some((c) => c.t === "text" && boDau(V(c, r)).includes(s))) return false; }
    return cot.every((c) => {
      const f = F[c.k]; if (!f || c.k === bo) return true;
      if (c.t === "text") return boDau(V(c, r)).includes(boDau(f));
      if (c.t === "set") return vals(c, r).some((v) => (f as string[]).includes(v));
      if (c.t === "num") { const x = Number(V(c, r)); return (f[0] === "" || x >= +f[0]) && (f[1] === "" || x <= +f[1]); }
      if (c.t === "date") { const d = String(V(c, r) ?? "").slice(0, 10); return (!f[0] || d >= f[0]) && (!f[1] || d <= f[1]); }
      return true;
    });
  };
  const rs = useMemo(() => {
    if (ngoai) return dong;
    let a = dong.filter((r) => qua(r));
    if (S.k) {
      const c = cot.find((x) => x.k === S.k)!;
      a = [...a].sort((p, n) => {
        let x: any = V(c, p), y: any = V(c, n);
        if (Array.isArray(x)) x = x.length; if (Array.isArray(y)) y = y.length; x = x ?? ""; y = y ?? "";
        return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "vi")) * S.d;
      });
    }
    return a;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dong, F, S, q, cot, ngoai]);
  const daBao = useRef(false);
  useEffect(() => { if (!ngoai) return; if (!daBao.current) { daBao.current = true; if (!Object.keys(F).length && !S.k) return; } ngoai.onLoc(F, S); }, [F, S]); // eslint-disable-line react-hooks/exhaustive-deps
  const cols = cot.filter((c) => !an.includes(c.k));
  // v0.197 phan trang (soDongTrang): so dong / trang luu tren may theo id bang; doi bo loc / sap xep / o tim -> ve trang 1
  const [coTrang, setCoTrang] = useState<number>(() => { const v = Number(localStorage.getItem(`bang-trang:${id}`)); return soDongTrang?.includes(v) ? v : soDongTrang?.includes(20) ? 20 : soDongTrang?.[0] ?? max; });
  const [trang, setTrang] = useState(0);
  useEffect(() => { setTrang(0); }, [F, S, q, dong.length]);
  const soTrang = soDongTrang ? Math.max(1, Math.ceil(rs.length / coTrang)) : 1;
  const trangDung = Math.min(trang, soTrang - 1);
  const shown = ngoai ? rs : soDongTrang ? rs.slice(trangDung * coTrang, trangDung * coTrang + coTrang) : rs.slice(0, max);
  const sel = chon ?? new Set<string | number>();
  const doiChon = (k: string | number, on: boolean) => { if (!onChon) return; const s = new Set(sel); on ? s.add(k) : s.delete(k); onChon(s); };
  const allOn = rs.length > 0 && rs.every((r) => sel.has(khoa(r)));
  const o = (c: CotBang<R>, r: R): ReactNode => (c.r ? c.r(r) : c.t === "date" ? ngayVN(V(c, r) as string) : c.t === "num" ? soVN(V(c, r)) : ((V(c, r) as ReactNode) ?? "—"));
  const fs = (c: CotBang<R>) => { const f = F[c.k]; if (!f) return ""; if (c.t === "set") return f[0] + (f.length > 1 ? ` +${f.length - 1}` : ""); if (Array.isArray(f)) return `${f[0] || "…"} – ${f[1] || "…"}`; return f; };
  const xoa = (k: string) => setF((x) => { const y = { ...x }; delete y[k]; return y; });
  const moPop = (k: string, el: HTMLElement) => {
    if (pop?.k === k) { setPop(null); return; }
    const rc = el.getBoundingClientRect();
    setPop({ k, x: Math.max(8, Math.min(rc.left - 10, innerWidth - 284)), y: Math.min(rc.bottom + 6, innerHeight - 380) });
  };
  const byM = (m: string) => cols.filter((c) => c.m === m);
  const sc = S.k ? cot.find((c) => c.k === S.k) : null;
  // v0.194 (chu he thong 02/12 "file excel tai ve thieu cac cot"): Excel LUON du moi cot thong tin (ke ca dang an tren bang); bo cot chi co nut (khong nhan / khong gia tri)
  const xuat = async () => exportRowsToXlsx(ngoai?.xuat ? await ngoai.xuat() : rs, cot.filter((c) => c.l && !c.noX && (c.t || c.v || c.x)).map((c) => ({ header: c.l, get: (r: R) => { const v = c.x ? c.x(r) : V(c, r); return Array.isArray(v) ? v.join(", ") : (v as any); } })),
    `${tenFile ?? id}.xlsx`);

  const rongTxt: ReactNode = q && !noq && dong.length ? <>{t("Không có dòng nào khớp ô tìm “")}{q}” <button className="lnk" onClick={() => datQ("")}>{t("Xoá ô tìm ×")}</button></>
    : trong ?? t("Không có dòng nào khớp bộ lọc");
  return (
    <>
      {(() => {
        const ten = <><div className="sec">{tieuDe}</div>
          <span className="cnt tnum" title={tongTxt ? tongTxt(rs) : undefined}>{ngoai ? `${soVN(ngoai.tong)} ${t("dòng")}${ngoai.dangTai ? " · …" : ""}` : <>{rs.length} / {dong.length} {t("dòng")}</>}{!slot && tongTxt ? " · " + tongTxt(rs) : ""}{!soDongTrang && rs.length > shown.length ? t(" · hiện {length}", { length: shown.length }) : ""}</span></>;
        const chips = (q && !noq) || cot.some((c) => F[c.k]) ? <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }} className="chipsx">
          {q && !noq && <span className="chip qchip" title={t("Chữ đang gõ ở ô tìm trên cùng cũng lọc bảng này")}>{t("Ô tìm: “")}{q}”<button onClick={() => datQ("")} aria-label={t("Xoá ô tìm")}>×</button></span>}
          {cot.filter((c) => F[c.k]).map((c) => <span key={c.k} className="chip">{c.l}: {fs(c)}<button onClick={() => xoa(c.k)} aria-label={t("Xoá lọc")}>×</button></span>)}
        </span> : null;
        const nutLoc = <>
          <button className="btn sm xls" title={t("Bộ lọc cá nhân lưu trên máy")} onClick={() => setTam("luu")}>{t("☆ Bộ lọc")}</button>
          <button className="btn sm xls" title={t("Chọn cột hiển thị")} onClick={() => setTam("cot")}>{t("Cột ▾")}</button>
          <button className="btn sm xls" title={t("Xuất Excel mọi cột, đúng các dòng đang lọc")} onClick={() => { xuat().then(() => toast(t("Đã xuất Excel đúng các dòng đang lọc"))); }}>↓ Excel</button>
        </>;
        if (slot) return <>
          {createPortal(<div className="tb-noi">{ten}{nutLoc}</div>, slot)}
          {(chips || congCu) && <div className="tbar tbar-gon">{chips}<div className="sp" />{congCu}</div>}
        </>;
        return <div className="tbar">{ten}{chips}<div className="sp" />{nutLoc}{congCu}</div>;
      })()}
      <div className="mfil">
        {(() => { const c0 = sc ?? cot.find((c) => c.t); return c0 ? <button className={sc ? "so" : ""} onClick={(e) => moPop(c0.k, e.currentTarget)}>⇅ {sc ? sc.l + (S.d > 0 ? " ▲" : " ▼") : t("Sắp xếp")}</button> : null; })()}
        {cot.filter((c) => c.t).map((c) => <button key={c.k} className={F[c.k] ? "on" : ""} onClick={(e) => moPop(c.k, e.currentTarget)}>{c.l}{F[c.k] ? ": " + fs(c) : ""} ▾</button>)}
      </div>
      <div className="tw">
        <table className="tbl">
          <thead><tr>
            {onChon && <th style={{ width: 34 }}><input type="checkbox" checked={allOn} aria-label={t("Chọn tất cả")} onChange={(e) => onChon(e.target.checked ? new Set([...sel, ...rs.map(khoa)]) : new Set())} /></th>}
            {cols.map((c) => (
              <th key={c.k} className={`${c.al ?? ""} ${F[c.k] ? "act" : ""}`}>
                <span className="th">
                  <button className="s" onClick={() => setS((s) => (s.k === c.k ? (s.d > 0 ? { k: c.k, d: -1 } : { k: null, d: 1 }) : { k: c.k, d: 1 }))}>
                    {c.l}<span className="ar">{S.k === c.k ? (S.d > 0 ? "▲" : "▼") : ""}</span></button>
                  {c.t && <button className="f" aria-label={t("Lọc {l}", { l: c.l })} onClick={(e) => { e.stopPropagation(); moPop(c.k, e.currentTarget); }}><svg viewBox="0 0 24 24"><path d="M3 5h18l-7 8v6l-4 2v-8z" /></svg></button>}
                </span>
              </th>
            ))}
          </tr></thead>
          <tbody>
            {shown.length ? shown.map((r) => { const k = khoa(r); return (
              <tr key={String(k)} className={`${bam ? "ck" : ""} ${sel.has(k) ? "sel" : ""} ${lopDong?.(r) ?? ""}`}
                onClick={(e) => { if (bam && !(e.target as HTMLElement).closest("button,input,a,select")) bam(r, rs); }}>
                {onChon && <td><input type="checkbox" checked={sel.has(k)} onChange={(e) => doiChon(k, e.target.checked)} /></td>}
                {cols.map((c) => <td key={c.k} className={c.al ?? ""}>{o(c, r)}</td>)}
              </tr>); })
              : <tr><td colSpan={cols.length + 1} className="empty">{rongTxt}</td></tr>}
          </tbody>
          {chan && <tfoot><tr>{onChon && <td />}{chan(rs)}</tr></tfoot>}
          {chanCot && (() => { const tc = chanCot(rs); return <tfoot><tr>{onChon && <td />}{cols.map((c, i) => <td key={c.k} className={c.al ?? ""}>{i === 0 ? t("Cộng {length} dòng", { length: rs.length }) : tc[c.k] ?? ""}</td>)}</tr></tfoot>; })()}
        </table>
      </div>
      <div className="mcards">
        {shown.length ? shown.map((r) => { const k = khoa(r); const sub = byM("sub").map((c) => o(c, r)).filter((x) => x != null && x !== "" && x !== "—"); return (
          <div key={String(k)} className={`mcard ${sel.has(k) ? "sel" : ""}`} onClick={(e) => { if (bam && !(e.target as HTMLElement).closest("button,input,a,select")) bam(r, rs); }}>
            <div className="r1">
              {onChon && <input type="checkbox" checked={sel.has(k)} onChange={(e) => doiChon(k, e.target.checked)} style={{ marginTop: 3 }} />}
              <div className="t">{byM("title").map((c, i) => <span key={c.k}>{i > 0 && " "}{o(c, r)}</span>)}</div>
              <div className="a">{byM("amt").map((c) => <span key={c.k}>{o(c, r)}</span>)}</div>
            </div>
            {sub.length > 0 && <div className="r2">{sub.map((x, i) => <span key={i}>{i > 0 && " · "}{x}</span>)}</div>}
            {byM("badge").length > 0 && <div className="r3">{byM("badge").map((c) => <Fragment key={c.k}>{o(c, r)} </Fragment>)}</div>}
            {byM("meta").length > 0 && <div className="r4">{byM("meta").slice(0, 3).map((c) => <div key={c.k}><i>{c.l}</i>{o(c, r)}</div>)}</div>}
          </div>); })
          : <div className="empty">{rongTxt}</div>}
      </div>
      {ngoai && ngoai.tong > ngoai.coTrang && (() => { const soT = Math.ceil(ngoai.tong / ngoai.coTrang), tr = ngoai.trang; return (
        <div className="tpg">
          <span className="muted">{t("Hiển thị")} {soVN((tr - 1) * ngoai.coTrang + 1)}–{soVN(Math.min(ngoai.tong, tr * ngoai.coTrang))} / {soVN(ngoai.tong)}</span>
          <div className="sp" />
          <button className="btn sm" disabled={tr <= 1} onClick={() => ngoai.onTrang(1)} aria-label={t("Trang đầu")}>«</button>
          <button className="btn sm" disabled={tr <= 1} onClick={() => ngoai.onTrang(tr - 1)} aria-label={t("Trang trước")}>‹</button>
          <span className="tnum">{t("Trang {x} / {y}", { x: tr, y: soT })}</span>
          <button className="btn sm" disabled={tr >= soT} onClick={() => ngoai.onTrang(tr + 1)} aria-label={t("Trang sau")}>›</button>
          <button className="btn sm" disabled={tr >= soT} onClick={() => ngoai.onTrang(soT)} aria-label={t("Trang cuối")}>»</button>
        </div>); })()}
      {!ngoai && soDongTrang && rs.length > 0 && (
        <div className="tpg">
          <span className="muted">{t("Hiển thị")} {trangDung * coTrang + 1}–{Math.min(rs.length, (trangDung + 1) * coTrang)} / {rs.length}</span>
          <select className="inp" value={coTrang} aria-label={t("Số dòng mỗi trang")}
            onChange={(e) => { const v = Number(e.target.value); setCoTrang(v); setTrang(0); localStorage.setItem(`bang-trang:${id}`, String(v)); }}>
            {soDongTrang.map((n) => <option key={n} value={n}>{n}</option>)}
          </select><span className="muted">{t("dòng / trang")}</span>
          <div className="sp" />
          <button className="btn sm" disabled={trangDung === 0} onClick={() => setTrang(0)} aria-label={t("Trang đầu")}>«</button>
          <button className="btn sm" disabled={trangDung === 0} onClick={() => setTrang(trangDung - 1)} aria-label={t("Trang trước")}>‹</button>
          <span className="tnum">Trang {trangDung + 1} / {soTrang}</span>
          <button className="btn sm" disabled={trangDung >= soTrang - 1} onClick={() => setTrang(trangDung + 1)} aria-label="Trang sau">›</button>
          <button className="btn sm" disabled={trangDung >= soTrang - 1} onClick={() => setTrang(soTrang - 1)} aria-label={t("Trang cuối")}>»</button>
        </div>
      )}

      {pop && <PopLoc c={cot.find((c) => c.k === pop.k)!} x={pop.x} y={pop.y} f={F[pop.k]} sapDang={S.k === pop.k ? S.d : 0}
        demGiaTri={() => { const n: Record<string, number> = {}; const c = cot.find((x) => x.k === pop.k)!;
          if (ngoai) { (ngoai.giaTri?.[c.k] ?? []).forEach((v) => (n[v] = -1)); dong.forEach((r) => vals(c, r).forEach((v) => (n[v] = -1))); return n; } // server: khong biet so dem -> -1 = an so
          dong.forEach((r) => vals(c, r).forEach((v) => (n[v] = n[v] ?? 0))); dong.filter((r) => qua(r, pop.k)).forEach((r) => vals(c, r).forEach((v) => (n[v] += 1))); return n; }}
        onSap={(d) => { setS({ k: pop.k, d }); setPop(null); }}
        onDat={(v) => { setF((x) => { const y = { ...x }; if (v == null) delete y[pop.k]; else y[pop.k] = v; return y; }); setPop(null); }}
        onClose={() => setPop(null)} />}

      {tam === "cot" && <ChonCot cot={cot} an={an} onXong={(a) => { setAn(a); localStorage.setItem(`bang-cot:${id}`, JSON.stringify(a)); localStorage.setItem(`bang-cot-biet:${id}`, JSON.stringify(cot.map((c) => c.k))); setTam(null); }} onClose={() => setTam(null)} />}
      {tam === "luu" && <BoLocLuu id={id} F={F} onApDung={(f) => { setF(f); setTam(null); }} onClose={() => setTam(null)} />}
    </>
  );
}

/** popover loc 1 cot (demo openPop) */
function PopLoc<R>({ c, x, y, f, sapDang, demGiaTri, onSap, onDat, onClose }: {
  c: CotBang<R>; x: number; y: number; f?: string | string[]; sapDang: number; demGiaTri: () => Record<string, number>;
  onSap: (d: 1 | -1) => void; onDat: (v: string | string[] | null) => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [txt, setTxt] = useState(typeof f === "string" ? f : "");
  const [a, setA] = useState(Array.isArray(f) && c.t !== "set" ? f[0] : "");
  const [b, setB] = useState(Array.isArray(f) && c.t !== "set" ? f[1] : "");
  const n = useMemo(() => (c.t === "set" ? demGiaTri() : {}), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [tick, setTick] = useState<string[]>(Array.isArray(f) && c.t === "set" ? f : []);
  const [tim, setTim] = useState("");
  const dt = window.matchMedia("(max-width:979px)").matches;
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as HTMLElement).closest(".th .f,.mfil button")) onClose(); };
    // v0.183: Esc dong o loc cot (may tinh + tam day dien thoai)
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }; // v1.013: khong de Esc dong luon popup phia sau
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [onClose]);
  const ds =Object.keys(n).sort((p, q) => p.localeCompare(q, "vi"));
  const apDung = () => {
    if (c.t === "text") onDat(txt.trim() || null);
    else if (c.t === "num" || c.t === "date") onDat(a || b ? [a, b] : null);
    else if (c.t === "set") onDat(tick.length ? tick : null);
  };
  return createPortal(<>
    {dt && <div className="scrim open" onClick={onClose} />}
    <div ref={ref} className="pop gd-p open" role="dialog" aria-label={t("Bộ lọc cột")} style={{ left: x, top: y }}>
      <div className="h">{c.l}<button className="lnk" style={{ fontSize: 12, textTransform: "none", letterSpacing: 0 }} onClick={() => onDat(null)}>{t("Xoá lọc")}</button></div>
      <div className="sortr"><button className={sapDang > 0 ? "on" : ""} onClick={() => onSap(1)}>{t("▲ Tăng dần")}</button><button className={sapDang < 0 ? "on" : ""} onClick={() => onSap(-1)}>{t("▼ Giảm dần")}</button></div>
      {c.t === "text" && <input className="inp" placeholder={t("Tìm theo từ (không dấu)…")} autoFocus={!dt} value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === "Enter" && apDung()} />}
      {(c.t === "num" || c.t === "date") && (
        <div className="two">
          <div><label>{c.t === "date" ? t("Từ ngày") : t("Từ")}</label><input className="inp" type={c.t === "date" ? "date" : "number"} value={a} onChange={(e) => setA(e.target.value)} /></div>
          <div><label>{c.t === "date" ? t("Đến ngày") : t("Đến")}</label><input className="inp" type={c.t === "date" ? "date" : "number"} value={b} onChange={(e) => setB(e.target.value)} /></div>
        </div>
      )}
      {c.t === "set" && <>
        <input className="inp" placeholder={t("Tìm giá trị…")} autoFocus={!dt} value={tim} onChange={(e) => setTim(e.target.value)} />
        <div className="qa"><button onClick={() => setTick(ds.filter((v) => boDau(v).includes(boDau(tim))))}>{t("Chọn tất cả")}</button><button onClick={() => setTick([])}>{t("Bỏ chọn")}</button></div>
        <div className="lst">
          {ds.map((v) => (
            <label key={v} style={boDau(v).includes(boDau(tim)) ? undefined : { display: "none" }}>
              <input type="checkbox" checked={tick.includes(v)} onChange={(e) => setTick((t) => (e.target.checked ? [...t, v] : t.filter((x) => x !== v)))} />{v}{n[v] >= 0 && <span className="n">{n[v]}</span>}
            </label>
          ))}
        </div>
      </>}
      <div className="ft"><button className="btn sm" onClick={onClose}>{t("Đóng")}</button><button className="btn sm pri" onClick={apDung}>{t("Áp dụng")}</button></div>
    </div>
  </>, gocGd());
}

function ChonCot<R>({ cot, an, onXong, onClose }: { cot: CotBang<R>[]; an: string[]; onXong: (a: string[]) => void; onClose: () => void }) {
  const [a, setA] = useState(an);
  return (
    <TamTruot tieuDe={t("Chọn cột hiển thị")} onClose={onClose} nutOk="Xong" onOk={() => onXong(a)}>
      <div className="lst" style={{ background: "var(--s100)", borderRadius: 12, padding: 6 }}>
        {cot.map((c) => (
          <label key={c.k} style={{ display: "flex", gap: 8, alignItems: "center", padding: "7px 8px", fontSize: 14 }}>
            <input type="checkbox" checked={!a.includes(c.k)} style={{ accentColor: "var(--brand-h)" }} onChange={(e) => setA((x) => (e.target.checked ? x.filter((y) => y !== c.k) : [...x, c.k]))} /> {c.l || t("(thao tác)")}
          </label>
        ))}
      </div>
    </TamTruot>
  );
}

/** bo loc ca nhan luu tren may (demo tool 'boluu'): ap dung, dat mac dinh khi mo, xoa, luu bo loc hien tai */
function BoLocLuu({ id, F, onApDung, onClose }: { id: string; F: Loc; onApDung: (f: Loc) => void; onClose: () => void }) {
  const k = `bang-luu:${id}`;
  const [ds, setDs] = useState<{ ten: string; F: Loc; mac?: boolean }[]>(() => docLS(k, []));
  const [ten, setTen] = useState("");
  const luu = (x: typeof ds) => { setDs(x); localStorage.setItem(k, JSON.stringify(x)); };
  return (
    <TamTruot tieuDe={t("Bộ lọc đã lưu (trên máy này)")} onClose={onClose} nutOk={t("＋ Lưu bộ lọc hiện tại")}
      onOk={() => { if (!ten.trim() || !Object.keys(F).length) return; luu([...ds, { ten: ten.trim(), F }]); setTen(""); }}>
      {!ds.length && <div className="empty">{t("Chưa lưu bộ lọc nào.")}</div>}
      {ds.map((x, i) => (
        <div key={i} className="card" style={{ padding: "10px 14px", marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ flex: 1 }}>{x.mac ? "★" : "☆"} {x.ten}</span>
          {x.mac ? <span className="badge b-warn">{t("Mặc định khi mở")}</span> : <button className="lnk" onClick={() => luu(ds.map((y, j) => ({ ...y, mac: j === i })))}>{t("Đặt mặc định")}</button>}
          <button className="lnk" onClick={() => onApDung(x.F)}>{t("Áp dụng")}</button>
          <button className="icb" onClick={() => luu(ds.filter((_, j) => j !== i))} aria-label={t("Xoá")}>×</button>
        </div>
      ))}
      <label className="fl" style={{ marginTop: 10 }}>{t("Lưu bộ lọc hiện tại thành")}</label>
      <input className="inp" placeholder={t("Tên bộ lọc…")} value={ten} onChange={(e) => setTen(e.target.value)} />
      {!Object.keys(F).length && <div className="muted" style={{ fontSize: 12.5, marginTop: 6 }}>{t("Chưa có bộ lọc nào đang bật trên bảng.")}</div>}
    </TamTruot>
  );
}
