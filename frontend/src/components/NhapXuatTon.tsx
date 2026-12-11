import { t } from "../lib/i18n";
import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { Modal } from "./Modal";
import { ChonLoc } from "./ChonLoc";
import { BangLoc, type CotBang } from "./BangLoc";
import { SoTon, TienTe } from "./NoiBat";
import { TheKhoModal } from "./TheKho";
import { fmtGiaTri, fmtNgay, fmtSo, homNayVN } from "../lib/format";
import { thongBaoLoi } from "../lib/nhan";

// Nhap - xuat - ton tieu hao theo ky (2026-10-14, user: "o moi kho can xem SL nhap, SL xuat, ton; chon theo ngay /
// thang / nam"). So lieu: GET /kho/nhap-xuat-ton (cung quy tac v_ton_kho - ky ket thuc hom nay thi ton cuoi = ton hien tai).

export type KieuKy = "ngay" | "thang" | "nam";
export interface Ky {
  kieu: KieuKy;
  gia_tri: string; // YYYY-MM-DD | YYYY-MM | YYYY
}

export interface DongNxt {
  ton_dau: number;
  nhap: number;
  xuat: number;
  ton_cuoi: number;
  gt_dau: number;
  gt_nhap: number;
  gt_xuat: number;
  gt_cuoi: number;
  so_mat_hang_ps: number;
}
export interface DongNxtKho extends DongNxt {
  kho_id: number;
}
interface DongNxtVt extends DongNxt {
  vt_id: string;
  ten_vt: string;
  don_vi_tinh: string | null;
}

export function kyMacDinh(kieu: KieuKy = "thang"): Ky {
  const h = homNayVN();
  return { kieu, gia_tri: kieu === "ngay" ? h : kieu === "thang" ? h.slice(0, 7) : h.slice(0, 4) };
}

/** Ky -> khoang ngay (den toi da hom nay - ky dang chay tinh toi hien tai). */
export function khoangKyNxt(k: Ky): { tu: string; den: string } {
  const h = homNayVN();
  let tu: string;
  let den: string;
  if (k.kieu === "ngay") {
    tu = den = k.gia_tri || h;
  } else if (k.kieu === "thang") {
    const [y, m] = (k.gia_tri || h.slice(0, 7)).split("-").map(Number);
    tu = `${y}-${String(m).padStart(2, "0")}-01`;
    den = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  } else {
    const y = k.gia_tri || h.slice(0, 4);
    tu = `${y}-01-01`;
    den = `${y}-12-31`;
  }
  return { tu, den: den > h ? h : den };
}

export function nhanKy(k: Ky): string {
  const { tu, den } = khoangKyNxt(k);
  return tu === den ? fmtNgay(tu) : t("{tu} → {den}", { tu: fmtNgay(tu), den: fmtNgay(den) });
}

/** O chon ky: Ngay / Thang / Nam + o nhap tuong ung. */
export function ChonKyNxt({ value, onChange }: { value: Ky; onChange: (k: Ky) => void }) {
  const namNay = Number(homNayVN().slice(0, 4));
  const dsNam = Array.from({ length: namNay - 2023 }, (_, i) => String(namNay - i));
  return (
    <>
      <ChonLoc value={value.kieu} onChange={(e) => onChange(kyMacDinh(e.target.value as KieuKy))} aria-label={t("Xem theo")}>
        <option value="ngay">{t("Theo ngày")}</option>
        <option value="thang">{t("Theo tháng")}</option>
        <option value="nam">{t("Theo năm")}</option>
      </ChonLoc>
      {value.kieu === "ngay" && (
        <input type="date" value={value.gia_tri} max={homNayVN()} onChange={(e) => e.target.value && onChange({ ...value, gia_tri: e.target.value })} aria-label={t("Ngày")} />
      )}
      {value.kieu === "thang" && (
        <input type="month" value={value.gia_tri} max={homNayVN().slice(0, 7)} onChange={(e) => e.target.value && onChange({ ...value, gia_tri: e.target.value })} aria-label={t("Tháng")} />
      )}
      {value.kieu === "nam" && (
        <ChonLoc value={value.gia_tri} onChange={(e) => onChange({ ...value, gia_tri: e.target.value })} aria-label={t("Năm")}>
          {dsNam.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </ChonLoc>
      )}
    </>
  );
}

/** O so luong nhap / xuat: 0 -> xam, con lai mau (nhap xanh +, xuat cam -), kem gia tri. */
export function SoPhatSinh({ so, gt, dau, onClick }: { so: number; gt: number; dau: "+" | "-"; onClick?: () => void }) {
  if (!so) return <span className="muted">0</span>;
  const noiDung = (
    <span className={dau === "+" ? "nb-nhap" : "nb-xuat"}>
      {dau}
      {fmtSo(so, 2)}
    </span>
  );
  return (
    <>
      {onClick ? (
        <button type="button" className="so-link" onClick={onClick} title={t("Xem chi tiết theo mặt hàng")}>
          {noiDung}
        </button>
      ) : (
        noiDung
      )}
      {gt > 0 && <div className="muted small">{fmtGiaTri(gt)}</div>}
    </>
  );
}

/** Popup nhap - xuat - ton tung mat hang cua 1 kho trong ky; bam dong -> the kho. */
export function NxtKhoModal({ kho, ky, onClose }: { kho: { id: number; ten_kho: string }; ky: Ky; onClose: () => void }) {
  const { tu, den } = khoangKyNxt(ky);
  const [rows, setRows] = useState<DongNxtVt[] | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [theKho, setTheKho] = useState<DongNxtVt | null>(null);

  useEffect(() => {
    api
      .get<{ rows: DongNxtVt[] }>(`/kho/nhap-xuat-ton?tu=${tu}&den=${den}&kho_id=${kho.id}`)
      .then((r) => setRows(r.rows))
      .catch((e) => setLoi(thongBaoLoi(e, t("Không tải được số liệu nhập xuất tồn."))));
  }, [tu, den, kho.id]);

  // v1.013: bang dung chung - o tim / "chi mat hang co phat sinh" thanh bo loc tren tieu de cot (Mat hang, Phat sinh trong ky)
  const cotNxt = useMemo<CotBang<DongNxtVt>[]>(
    () => [
      {
        key: "ten",
        nhan: t("Mặt hàng"),
        kieu: "chu",
        giaTri: (r) => `${r.ten_vt} · ${r.vt_id}`,
        hien: (r) => (
          <>
            <div className="strong">{r.ten_vt}</div>
            <div className="muted small">{r.vt_id}</div>
          </>
        ),
      },
      { key: "ma", nhan: t("Mã"), kieu: "chu", giaTri: (r) => r.vt_id, chiXuat: true },
      { key: "dvt", nhan: t("ĐVT"), kieu: "chon", giaTri: (r) => r.don_vi_tinh ?? "", chiXuat: true },
      { key: "ps", nhan: t("Phát sinh trong kỳ"), kieu: "chon", giaTri: (r) => (r.nhap || r.xuat ? t("Có phát sinh") : t("Không phát sinh")), chiXuat: true },
      { key: "ton_dau", nhan: t("Tồn đầu kỳ"), kieu: "so", canPhai: true, giaTri: (r) => r.ton_dau, hien: (r) => <SoTon so={r.ton_dau} dvt={r.don_vi_tinh} /> },
      { key: "nhap", nhan: t("Nhập"), kieu: "so", canPhai: true, giaTri: (r) => r.nhap, hien: (r) => <SoPhatSinh so={r.nhap} gt={r.gt_nhap} dau="+" /> },
      { key: "xuat", nhan: t("Xuất"), kieu: "so", canPhai: true, giaTri: (r) => r.xuat, hien: (r) => <SoPhatSinh so={r.xuat} gt={r.gt_xuat} dau="-" /> },
      {
        key: "ton_cuoi",
        nhan: t("Tồn cuối kỳ"),
        kieu: "so",
        canPhai: true,
        giaTri: (r) => r.ton_cuoi,
        hien: (r) => (
          <>
            <SoTon so={r.ton_cuoi} dvt={r.don_vi_tinh} />
            {r.gt_cuoi > 0 && (
              <div className="muted small">
                <TienTe so={r.gt_cuoi} />
              </div>
            )}
          </>
        ),
      },
      { key: "gt_cuoi", nhan: t("Giá trị tồn cuối"), kieu: "so", canPhai: true, giaTri: (r) => r.gt_cuoi, chiXuat: true },
    ],
    [],
  );

  return (
    <Modal size="lg" title={t("Nhập xuất tồn: {kho} · {ky}", { kho: kho.ten_kho, ky: nhanKy(ky) })} onClose={onClose}>
      {loi && <div className="alert alert-error">{loi}</div>}
      {rows === null && !loi && <div className="empty-state">{t("Đang tải…")}</div>}
      {rows !== null && (
        <BangLoc
          id="phu:nxt-kho"
          cot={cotNxt}
          rows={rows}
          rowKey={(r) => r.vt_id}
          onRowClick={(r) => setTheKho(r)}
          rowClass={(r) => (r.ton_cuoi < 0 ? "row-canh-bao" : "")}
          tenFile={`NXT_${kho.ten_kho.replace(/[^\w-]+/g, "_")}_${tu}_${den}`}
          rong={t("Không có mặt hàng nào trong kỳ.")}
          chanCot={(rs) => {
            const g = rs.reduce((a, r) => ({ dau: a.dau + r.gt_dau, nhap: a.nhap + r.gt_nhap, xuat: a.xuat + r.gt_xuat, cuoi: a.cuoi + r.gt_cuoi }), { dau: 0, nhap: 0, xuat: 0, cuoi: 0 });
            return { ton_dau: <TienTe so={g.dau} />, nhap: <TienTe so={g.nhap} />, xuat: <TienTe so={g.xuat} />, ton_cuoi: <TienTe so={g.cuoi} /> };
          }}
        />
      )}
      <div className="field-hint">{t("Giá trị tính theo giá tham khảo hiện tại của mặt hàng. Bấm 1 dòng để xem thẻ kho (từng phiếu).")}</div>
      {theKho && (
        <TheKhoModal khoId={kho.id} tenKho={kho.ten_kho} vt={{ id: theKho.vt_id, ten_vt: theKho.ten_vt, don_vi_tinh: theKho.don_vi_tinh }} onClose={() => setTheKho(null)} />
      )}
    </Modal>
  );
}
