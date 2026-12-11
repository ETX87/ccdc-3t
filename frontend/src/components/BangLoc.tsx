import { useMemo, type ReactNode } from "react";
import { BangDemo, type CotBang as CotDemo, type KieuCot as KieuDemo, type Loc } from "../gd/Bang";

// Bang kieu Excel cho BANG PHU (popup / tab trong chi tiet). Tu v1.013 (GD sua giao dien 2) chay bang bang dung chung `gd/Bang` (BangDemo)
// de cung kieu Apple voi cac man chinh: loc + sap xep tren tieu de, chip cot dang loc, Cot ▾, ☆ Bo loc, ↓ Excel, the tren dien thoai.
// Giu nguyen API cu (cot / rows / rowKey...) de cac cho goi khong phai sua. Bang phu khong dua len thanh tren (lenTren=false)
// va khong an theo o tim thanh tren (noq) - o tim do la cua man phia sau popup.

export type KieuCot = "chu" | "chon" | "ngay" | "so";
export interface CotBang<T> {
  key: string;
  nhan: string;
  kieu: KieuCot;
  /** Gia tri goc de loc / sap xep / xuat Excel. */
  giaTri: (r: T) => string | number | null | undefined;
  /** Hien thi trong o (mac dinh = giaTri). */
  hien?: (r: T) => ReactNode;
  canPhai?: boolean;
  /** Khong loc / sap xep cot nay (vd cot nut thao tac). */
  khongLoc?: boolean;
  /** Bo khoi file Excel. */
  khongXuat?: boolean;
  /** CHI co trong file Excel (an tren bang, bat lai duoc o Cot ▾) - vd thong tin phieu lap lai moi dong. */
  chiXuat?: boolean;
}

const DOI: Record<KieuCot, KieuDemo> = { chu: "text", chon: "set", ngay: "date", so: "num" };

export function BangLoc<T>({
  id,
  cot,
  rows,
  rowKey,
  onRowClick,
  rowClass,
  tenFile,
  rong,
  congCu,
  tieuDe,
  chanCot,
  anMacDinh,
  locBanDau,
}: {
  /** khoa luu Cot ▾ / bo loc tren may (mac dinh theo ten file) */
  id?: string;
  cot: CotBang<T>[];
  rows: T[];
  rowKey: (r: T, i: number) => string;
  onRowClick?: (r: T) => void;
  rowClass?: (r: T) => string;
  /** Ten file Excel. */
  tenFile?: string;
  rong?: string;
  /** Nut / bo loc them o thanh cong cu. */
  congCu?: ReactNode;
  tieuDe?: ReactNode;
  /** dong tong cuoi bang theo cot (khoa cot -> o), tinh tren cac dong dang loc */
  chanCot?: (rs: T[]) => Record<string, ReactNode>;
  /** cot an san (bat lai o Cot ▾) */
  anMacDinh?: string[];
  /** bo loc ban dau (khoa cot -> chu | danh sach gia tri; doi thi trang doi `key` de ap dung lai) */
  locBanDau?: Loc;
}) {
  const goc = (tenFile ?? "bang").replace(/\.xlsx?$/i, "");
  const idBang = id ?? `phu:${goc.replace(/_[0-9A-Za-z-]+$/, "")}`;
  // khoa dong on dinh theo vi tri trong rows goc (rowKey cu nhan (r, i))
  const viTri = useMemo(() => new Map(rows.map((r, i) => [r, i])), [rows]);
  const cotDemo = useMemo<CotDemo<T>[]>(() => {
    let daCoTien = false;
    return cot.map((c, i) => {
      const m: CotDemo<T>["m"] = i === 0 ? "title" : c.canPhai && !daCoTien ? ((daCoTien = true), "amt") : i <= 3 ? "sub" : "meta";
      return {
        k: c.key,
        l: c.nhan,
        t: c.khongLoc ? undefined : DOI[c.kieu],
        v: (r: T) => {
          const v = c.giaTri(r);
          return c.kieu === "so" && v != null && v !== "" ? Number(v) : v;
        },
        r: (r: T) => (c.hien ? c.hien(r) : String(c.giaTri(r) ?? "") || "—"),
        x: c.khongXuat ? undefined : (r: T) => c.giaTri(r) ?? "",
        noX: c.khongXuat,
        al: c.canPhai ? "r" : undefined,
        m,
        xls: c.chiXuat,
      };
    });
  }, [cot]);
  const an = useMemo(() => [...cot.filter((c) => c.chiXuat).map((c) => c.key), ...(anMacDinh ?? [])], [cot, anMacDinh]);
  return (
    <div className="bang-phu gd-p">
      <BangDemo<T>
        id={idBang}
        cot={cotDemo}
        dong={rows}
        khoa={(r) => rowKey(r, viTri.get(r) ?? 0)}
        bam={onRowClick ? (r) => onRowClick(r) : undefined}
        lopDong={rowClass}
        tenFile={goc}
        trong={rows.length ? undefined : rong}
        congCu={congCu}
        tieuDe={tieuDe ?? ""}
        anMacDinh={an}
        chanCot={chanCot}
        locBanDau={locBanDau}
        lenTren={false}
        noq
        soDongTrang={[20, 50, 100, 500]}
      />
    </div>
  );
}
