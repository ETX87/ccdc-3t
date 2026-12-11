import { t } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api/client";
import { Modal } from "./Modal";
import { BangDemo, type CotBang as CotDemo } from "../gd/Bang";
import { BangLoc } from "./BangLoc";
import { TamTruot } from "../gd/ThanhTren";
import { TheKhoModal } from "./TheKho";
import { useChiTiet } from "./ChiTiet";
import { KhoTag, SoTon } from "./NoiBat";
import { boDau } from "./ChonLoc";
import { fmtSo, homNayVN } from "../lib/format";
import { useKhiThayDoi } from "../lib/suKien";
import { LOAI_KHO, thongBaoLoi } from "../lib/nhan";
import type { LoaiKho } from "../types";

// Ma tran ton tieu hao: dong = vat tu, cot = kho (nguoi xem chon cot, luu tren may - localStorage). Bam 1 o -> the kho.
// Mac dinh cot: kho HCNS + kho mien + kho trung chuyen. Vat tu con ton o BAT KY kho nao deu hien (khong chi cac cot dang
// chon) - cot "Kho khac" cong ton cac kho khong hien thi, bam vao -> danh sach tung kho (TonVtCacKhoModal).
// Nut "Chi kho co hang": chon cot = cac kho dang co ton cua nhung vat tu dang loc (vd go "bang keo" -> dung kho con).

interface Kho {
  id: number;
  ten_kho: string;
  loai: string;
  cong_ty_id: number;
}
interface Vt {
  id: string;
  ten_vt: string;
  don_vi_tinh: string | null;
  ten_nhom: string | null;
}
interface DuLieuTon {
  kho: Kho[];
  vt: Vt[];
  ton: { kho_id: number; vt_id: string; ton: number }[];
}
const KEY = "ccdc_cot_kho_ton";

function docCot(): number[] | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return Array.isArray(v) ? v.map(Number) : null;
  } catch {
    return null;
  }
}

export function TonTheoKho({ tim, onDangTai, onCongCu }: { tim: string; onDangTai?: (b: boolean) => void; /** v1.013: dua nut cua bang (chon kho, chi kho co hang, gom ton <= 0) len thanh tren cua man */ onCongCu?: (n: ReactNode) => void }) {
  const { moVatTu } = useChiTiet();
  const [data, setData] = useState<DuLieuTon | null>(null);
  const [cot, setCot] = useState<number[] | null>(docCot);
  const [chonCot, setChonCot] = useState(false);
  const [theKho, setTheKho] = useState<{ kho: Kho; vt: Vt } | null>(null);
  const [cacKho, setCacKho] = useState<Vt | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  // Mac dinh chi vat tu con ton (khac 0) o it nhat 1 kho; tich -> ca vat tu het hang (tim mat hang ton <= 0).
  const [caHetHang, setCaHetHang] = useState(false);

  const load = useCallback(async () => {
    onDangTai?.(true);
    try {
      setData(await api.get("/bao-cao/ton-theo-kho"));
      setLoi(null);
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được tồn kho.")));
    } finally {
      onDangTai?.(false);
    }
  }, [onDangTai]);
  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  const khoCot = useMemo(() => {
    const ds = data?.kho ?? [];
    const chon = cot?.filter((id) => ds.some((k) => k.id === id));
    if (chon?.length) return chon.map((id) => ds.find((k) => k.id === id)!);
    return ds.filter((k) => k.loai === "HCNS" || k.loai === "Mien" || k.loai === "Trung chuyen");
  }, [data, cot]);
  const tonMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of data?.ton ?? []) m.set(`${r.kho_id}|${r.vt_id}`, Number(r.ton));
    return m;
  }, [data]);
  // Tong ton + so kho co ton cua tung vat tu tren MOI kho trong pham vi (khong chi cot dang hien).
  const tongVt = useMemo(() => {
    const m = new Map<string, { tong: number; soKho: number }>();
    for (const r of data?.ton ?? []) {
      const x = m.get(r.vt_id) ?? { tong: 0, soKho: 0 };
      x.tong += Number(r.ton);
      x.soKho += 1;
      m.set(r.vt_id, x);
    }
    return m;
  }, [data]);
  const q = boDau(tim.trim());
  const dong = useMemo(
    () =>
      (data?.vt ?? []).filter((v) => caHetHang || tongVt.has(v.id)).filter((v) => !q || boDau(v.id).includes(q) || boDau(v.ten_vt).includes(q) || boDau(v.ten_nhom ?? "").includes(q)),
    [data, tongVt, q, caHetHang],
  );
  const idCot = useMemo(() => new Set(khoCot.map((k) => k.id)), [khoCot]);
  const khoKhac = (vtId: string) => {
    let tong = 0;
    let so = 0;
    for (const k of data?.kho ?? []) {
      if (idCot.has(k.id)) continue;
      const x = tonMap.get(`${k.id}|${vtId}`);
      if (x) {
        tong += x;
        so += 1;
      }
    }
    return { tong, so };
  };

  function luuCot(ids: number[]) {
    setCot(ids);
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* bo qua */
    }
  }
  /** Cot = cac kho dang co ton (khac 0) cua nhung vat tu khop bo loc. */
  function chiKhoCoHang() {
    const vtIds = new Set(dong.map((v) => v.id));
    const ids = (data?.kho ?? []).filter((k) => (data?.ton ?? []).some((r) => r.kho_id === k.id && vtIds.has(r.vt_id))).map((k) => k.id);
    if (ids.length) luuCot(ids);
  }

  // v1.013: bang dung chung (BangDemo) - cot kho dong theo lua chon; loc / sap xep tren tieu de moi cot; Excel du cot dang hien + Kho khac + Tong
  const cotBang = useMemo<CotDemo<Vt>[]>(
    () => [
      {
        k: "ten_vt",
        l: t("Vật tư"),
        t: "text",
        m: "title",
        v: (v) => `${v.ten_vt} · ${v.id}`,
        x: (v) => v.ten_vt,
        r: (v) => (
          <>
            <button type="button" className="so-link strong" title={t("Xem tồn từng kho, lịch sử phiếu")} onClick={() => moVatTu(v.id)}>
              {v.ten_vt}
            </button>
            <div className="muted small">{v.id}</div>
          </>
        ),
      },
      { k: "id", l: t("Mã vật tư"), t: "text", v: (v) => v.id, xls: true },
      { k: "nhom", l: t("Nhóm"), t: "set", m: "sub", v: (v) => v.ten_nhom ?? "" },
      { k: "dvt", l: t("ĐVT"), t: "set", m: "sub", v: (v) => v.don_vi_tinh ?? "" },
      ...khoCot.map<CotDemo<Vt>>((k) => ({
        k: `k${k.id}`,
        l: k.ten_kho,
        t: "num",
        al: "r",
        m: "meta",
        v: (v) => tonMap.get(`${k.id}|${v.id}`) ?? null,
        x: (v) => tonMap.get(`${k.id}|${v.id}`) ?? 0,
        r: (v) => {
          const x = tonMap.get(`${k.id}|${v.id}`);
          return (
            <button type="button" className={`so-link${x != null && x < 0 ? " so-am" : x ? "" : " so-nhat"}`} title={t("Xem thẻ kho")} onClick={() => setTheKho({ kho: k, vt: v })}>
              {x == null ? "-" : fmtSo(x, 2)}
            </button>
          );
        },
      })),
      {
        k: "khac",
        l: t("Kho khác"),
        t: "num",
        al: "r",
        v: (v) => khoKhac(v.id).tong,
        r: (v) => {
          const khac = khoKhac(v.id);
          return khac.so ? (
            <button type="button" className="so-link" title={t("Xem tồn từng kho")} onClick={() => setCacKho(v)}>
              {fmtSo(khac.tong, 2)}
              <span className="nb-dvt">{t("({x} kho)", { x: khac.so })}</span>
            </button>
          ) : (
            <span className="muted">-</span>
          );
        },
      },
      {
        k: "tong",
        l: t("Tổng"),
        t: "num",
        al: "r",
        m: "amt",
        v: (v) => tongVt.get(v.id)?.tong ?? 0,
        r: (v) => (
          <button type="button" className="so-link" title={t("Xem tồn từng kho")} onClick={() => setCacKho(v)}>
            {fmtSo(tongVt.get(v.id)?.tong ?? 0, 2)}
          </button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [khoCot, tonMap, tongVt, idCot, data, moVatTu],
  );

  useEffect(() => {
    onCongCu?.(
      <button type="button" className="btn sm xls" onClick={() => setChonCot(true)} title={t("Chọn các kho làm cột của bảng · chỉ kho có hàng · gồm tồn ≤ 0")}>
        {t("Kho hiển thị ({x})", { x: khoCot.length })}
        {caHetHang ? " · ≤0" : ""} ▾
      </button>,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [khoCot, caHetHang, dong, onCongCu]);
  useEffect(() => () => onCongCu?.(null), [onCongCu]);

  return (
    <>
      {loi && <div className="alert alert-error">{loi}</div>}
      <p className="muted small" style={{ margin: "0 2px 8px" }}>{t("Bấm vào 1 ô để xem thẻ kho; cột \"Kho khác\" = tồn ở các kho đang không hiển thị.")}</p>
      {chonCot && data && (
        <TamTruot
          tieuDe={t("Kho hiển thị thành cột")}
          onClose={() => setChonCot(false)}
          nutOk={t("Xong")}
          onOk={() => setChonCot(false)}
          chan={
            <button type="button" className="btn sm" onClick={chiKhoCoHang} disabled={!dong.length} title={t("Hiện đúng các kho đang có tồn của những vật tư đang lọc")}>
              {t("Chỉ kho có hàng")}
            </button>
          }
        >
          <label style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 2px 10px", fontSize: 14 }} title={t("Hiện cả vật tư đang hết hàng / tồn âm ở mọi kho trong danh mục")}>
            <input type="checkbox" style={{ accentColor: "var(--brand-h)" }} checked={caHetHang} onChange={(e) => setCaHetHang(e.target.checked)} />
            {t("Gồm cả vật tư tồn ≤ 0 (hết hàng / âm ở mọi kho)")}
          </label>
          <div className="lst" style={{ background: "var(--s100)", borderRadius: 12, padding: 6 }}>
            {data.kho.map((k) => (
              <label key={k.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "7px 8px", fontSize: 14 }}>
                <input
                  type="checkbox"
                  style={{ accentColor: "var(--brand-h)" }}
                  checked={idCot.has(k.id)}
                  onChange={(e) => luuCot(e.target.checked ? [...khoCot.map((x) => x.id), k.id] : khoCot.map((x) => x.id).filter((id) => id !== k.id))}
                />
                {k.ten_kho}
              </label>
            ))}
          </div>
        </TamTruot>
      )}
      {!data ? (
        <div className="empty-state">{t("Đang tải…")}</div>
      ) : (
        <BangDemo<Vt>
          id="ton-theo-kho"
          tieuDe={t("Tồn theo kho")}
          cot={cotBang}
          dong={dong}
          anMacDinh={["id"]}
          soDongTrang={[20, 50, 100, 200]}
          tenFile={`Ton_theo_kho_${homNayVN()}`}
          trong={t("Không có vật tư khớp bộ lọc.")}
        />
      )}
      {theKho && <TheKhoModal khoId={theKho.kho.id} tenKho={theKho.kho.ten_kho} vt={theKho.vt} onClose={() => setTheKho(null)} />}
      {cacKho && <TonVtCacKhoModal vt={cacKho} duLieu={data} onClose={() => setCacKho(null)} />}
    </>
  );
}

/**
 * Ton 1 vat tu o TUNG KHO (kho con ton / am), sap theo so luong - tra loi "kho nao dang con hang". Bam 1 kho -> the kho.
 * `duLieu` co san (ma tran) thi dung luon, khong thi tu tai /bao-cao/ton-theo-kho.
 */
export function TonVtCacKhoModal({ vt, duLieu, onClose }: { vt: Vt | { id: string; ten_vt: string; don_vi_tinh: string | null }; duLieu?: DuLieuTon | null; onClose: () => void }) {
  const [data, setData] = useState<DuLieuTon | null>(duLieu ?? null);
  const [loi, setLoi] = useState<string | null>(null);
  const [theKho, setTheKho] = useState<Kho | null>(null);
  useEffect(() => {
    if (duLieu) return;
    api
      .get<DuLieuTon>("/bao-cao/ton-theo-kho")
      .then(setData)
      .catch((e) => setLoi(thongBaoLoi(e)));
  }, [duLieu]);
  const ds = useMemo(() => {
    if (!data) return [];
    const ton = new Map(data.ton.filter((r) => r.vt_id === vt.id).map((r) => [r.kho_id, Number(r.ton)]));
    return data.kho
      .filter((k) => ton.has(k.id))
      .map((k) => ({ kho: k, ton: ton.get(k.id)! }))
      .sort((a, b) => b.ton - a.ton);
  }, [data, vt.id]);
  const tong = ds.reduce((s, x) => s + x.ton, 0);
  const soAm = ds.filter((x) => x.ton < 0).length;

  return (
    <Modal title={t("Tồn từng kho · {x}", { x: vt.ten_vt })} onClose={onClose}>
      {loi && <div className="alert alert-error">{loi}</div>}
      {!data && !loi && <div className="empty-state">{t("Đang tải…")}</div>}
      {data && (
        <>
          <div className="info-grid">
            <div className="info-item">
              <div className="info-label">{t("Tổng tồn")}</div>
              <div className="info-value">
                <SoTon so={tong} dvt={vt.don_vi_tinh} />
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">{t("Số kho còn hàng")}</div>
              <div className="info-value strong">{fmtSo(ds.filter((x) => x.ton > 0).length)}</div>
            </div>
            {soAm > 0 && (
              <div className="info-item">
                <div className="info-label">{t("Kho tồn âm")}</div>
                <div className="info-value strong text-red">{fmtSo(soAm)}</div>
              </div>
            )}
          </div>
          <BangLoc
            id="phu:ton-vt-cac-kho"
            cot={[
              { key: "kho", nhan: t("Kho"), kieu: "chu", giaTri: (x) => x.kho.ten_kho, hien: (x) => <KhoTag ten={x.kho.ten_kho} loai={x.kho.loai} /> },
              { key: "loai", nhan: t("Loại kho"), kieu: "chon", giaTri: (x) => LOAI_KHO[x.kho.loai as LoaiKho] ?? x.kho.loai },
              { key: "ton", nhan: t("Tồn"), kieu: "so", canPhai: true, giaTri: (x) => x.ton, hien: (x) => <SoTon so={x.ton} dvt={vt.don_vi_tinh} /> },
            ]}
            rows={ds}
            rowKey={(x) => String(x.kho.id)}
            onRowClick={(x) => setTheKho(x.kho)}
            rowClass={(x) => (x.ton < 0 ? "row-canh-bao" : "")}
            tenFile={`Ton_cac_kho_${vt.id}`}
            rong={t("Không kho nào còn tồn vật tư này.")}
          />
        </>
      )}
      {theKho && <TheKhoModal khoId={theKho.id} tenKho={theKho.ten_kho} vt={vt} onClose={() => setTheKho(null)} />}
    </Modal>
  );
}
