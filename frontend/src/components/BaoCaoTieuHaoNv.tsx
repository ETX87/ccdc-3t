import { t } from "../lib/i18n";
import { useMemo, useState } from "react";
import { BarChart2, Building2, Clock, Package, Users, Wallet } from "lucide-react";
import { KpiCard } from "./KpiCard";
import { Modal } from "./Modal";
import { BangLoc } from "./BangLoc";
import { BangDemo, type Loc } from "../gd/Bang";
import { NguoiTag, TienTe } from "./NoiBat";
import { exportRowsToExcel } from "../lib/exportExcel";
import { fmtGiaTri, fmtNgay, fmtSo, homNayVN } from "../lib/format";

// Bao cao "Tieu hao cap cho nhan vien" (GET /bao-cao/tieu-hao-nv): vat tu tieu hao da cap thang cho nguoi (phieu
// Cap phat NV - he thong tinh la DA TIEU HAO, khong con ton). 3 goc nhin: phong ban / nhan vien / vat tu, kem tan suat
// (lan nhan / thang), trung binh, khoang cach TB giua 2 lan nhan. So lieu tinh o client tu dong (nguoi x vat tu).

export interface DongTh {
  nguoi_key: string;
  vt_id: string;
  ten_vt: string;
  don_vi_tinh: string | null;
  ten_nhom: string | null;
  so_luong: number;
  so_phieu: number;
  gia_tri: number;
}
export interface NguoiTh {
  nguoi_key: string;
  ma_nv: string | null;
  ten_nv: string;
  bo_phan: string | null;
  chuc_vu: string | null;
  so_phieu: number;
  lan_dau: string;
  lan_cuoi: string;
  chua_xac_nhan: number;
  kho_xuat: string | null;
}
export interface TieuHaoNvRes {
  tu: string;
  den: string;
  dong: DongTh[];
  nguoi: NguoiTh[];
}
export type CheDoTh = "bo-phan" | "nhan-vien" | "vat-tu";

// ---------------------------------------------------------------------------------------------- ky xem
/** "m:YYYY-MM" (1 thang) | "3" / "6" / "12" (N thang gan nhat, tinh ca thang nay) | "nam" (tu dau nam). */
export function khoangKy(ky: string): { tu: string; den: string; soThang: number } {
  const homNay = homNayVN();
  const [y, m] = homNay.slice(0, 7).split("-").map(Number);
  const thang = (yy: number, mm: number) => new Date(Date.UTC(yy, mm - 1, 1)).toISOString().slice(0, 7);
  if (ky.startsWith("m:")) {
    const v = ky.slice(2);
    const [yy, mm] = v.split("-").map(Number);
    const cuoi = String(new Date(Date.UTC(yy, mm, 0)).getUTCDate()).padStart(2, "0");
    return { tu: `${v}-01`, den: `${v}-${cuoi}`, soThang: 1 };
  }
  if (ky === "nam") return { tu: `${y}-01-01`, den: homNay, soThang: m };
  const n = Number(ky) || 3;
  return { tu: `${thang(y, m - n + 1)}-01`, den: homNay, soThang: n };
}

export function luaChonKy(): { value: string; label: string }[] {
  const [y, m] = homNayVN().slice(0, 7).split("-").map(Number);
  return [
    { value: "3", label: t("3 tháng gần nhất") },
    { value: "6", label: t("6 tháng gần nhất") },
    { value: "12", label: t("12 tháng gần nhất") },
    { value: "nam", label: t("Từ đầu năm {x}", { x: y }) },
    ...Array.from({ length: 12 }, (_, i) => {
      const v = new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7);
      return { value: `m:${v}`, label: t("Tháng {x}", { x: `${v.slice(5)}/${v.slice(0, 4)}` }) };
    }),
  ];
}

// ---------------------------------------------------------------------------------------------- tong hop
const NGOAI_DANH_BA = () => t("Ngoài danh bạ (KTV/CTV)");
const CHUA_BO_PHAN = () => t("(Chưa có bộ phận)");
const boPhanCua = (n: NguoiTh) => n.bo_phan?.trim() || (n.ma_nv ? CHUA_BO_PHAN() : NGOAI_DANH_BA());
const ngayGiua = (a: string, b: string) => (Date.parse(b.replace(" ", "T")) - Date.parse(a.replace(" ", "T"))) / 86_400_000;

interface HangNv extends NguoiTh {
  bo_phan_hien: string;
  so_mat_hang: number;
  so_luong: number;
  gia_tri: number;
  tb_lan: number; // gia tri TB moi lan nhan
  tan_suat: number; // lan / thang
  cach_tb: number | null; // so ngay TB giua 2 lan nhan
}
interface HangBp {
  bo_phan: string;
  so_nv: number;
  so_phieu: number;
  so_luong: number;
  gia_tri: number;
  tb_nv: number;
  tan_suat: number; // lan / NV / thang
  top_vt: string;
}
interface HangVt {
  vt_id: string;
  ten_vt: string;
  don_vi_tinh: string | null;
  ten_nhom: string | null;
  so_nguoi: number;
  so_phieu: number;
  so_luong: number;
  tb_nguoi: number;
  gia_tri: number;
  top_bp: string;
}

function tongHop(res: TieuHaoNvRes, soThang: number) {
  const theoNguoi = new Map<string, DongTh[]>();
  for (const d of res.dong) theoNguoi.set(d.nguoi_key, [...(theoNguoi.get(d.nguoi_key) ?? []), d]);
  const nv: HangNv[] = res.nguoi.map((n) => {
    const ds = theoNguoi.get(n.nguoi_key) ?? [];
    const gt = ds.reduce((s, d) => s + Number(d.gia_tri), 0);
    return {
      ...n,
      bo_phan_hien: boPhanCua(n),
      so_mat_hang: ds.length,
      so_luong: ds.reduce((s, d) => s + Number(d.so_luong), 0),
      gia_tri: gt,
      tb_lan: n.so_phieu ? gt / n.so_phieu : 0,
      tan_suat: n.so_phieu / soThang,
      cach_tb: n.so_phieu > 1 ? ngayGiua(n.lan_dau, n.lan_cuoi) / (n.so_phieu - 1) : null,
    };
  });
  nv.sort((a, b) => b.gia_tri - a.gia_tri);

  const bpMap = new Map<string, HangNv[]>();
  for (const n of nv) bpMap.set(n.bo_phan_hien, [...(bpMap.get(n.bo_phan_hien) ?? []), n]);
  const bp: HangBp[] = [...bpMap.entries()].map(([ten, ds]) => {
    const keys = new Set(ds.map((x) => x.nguoi_key));
    const vtGt = new Map<string, number>();
    for (const d of res.dong) if (keys.has(d.nguoi_key)) vtGt.set(d.ten_vt, (vtGt.get(d.ten_vt) ?? 0) + Number(d.gia_tri));
    const gt = ds.reduce((s, x) => s + x.gia_tri, 0);
    const soPhieu = ds.reduce((s, x) => s + x.so_phieu, 0);
    return {
      bo_phan: ten,
      so_nv: ds.length,
      so_phieu: soPhieu,
      so_luong: ds.reduce((s, x) => s + x.so_luong, 0),
      gia_tri: gt,
      tb_nv: gt / ds.length,
      tan_suat: soPhieu / ds.length / soThang,
      top_vt: [...vtGt.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-",
    };
  });
  bp.sort((a, b) => b.gia_tri - a.gia_tri);

  const bpCuaNguoi = new Map(nv.map((n) => [n.nguoi_key, n.bo_phan_hien]));
  const vtMap = new Map<string, DongTh[]>();
  for (const d of res.dong) vtMap.set(d.vt_id, [...(vtMap.get(d.vt_id) ?? []), d]);
  const vt: HangVt[] = [...vtMap.values()].map((ds) => {
    const bpGt = new Map<string, number>();
    for (const d of ds) {
      const b = bpCuaNguoi.get(d.nguoi_key) ?? "-";
      bpGt.set(b, (bpGt.get(b) ?? 0) + Number(d.so_luong));
    }
    const sl = ds.reduce((s, d) => s + Number(d.so_luong), 0);
    return {
      vt_id: ds[0].vt_id,
      ten_vt: ds[0].ten_vt,
      don_vi_tinh: ds[0].don_vi_tinh,
      ten_nhom: ds[0].ten_nhom,
      so_nguoi: ds.length,
      so_phieu: ds.reduce((s, d) => s + Number(d.so_phieu), 0),
      so_luong: sl,
      tb_nguoi: sl / ds.length,
      gia_tri: ds.reduce((s, d) => s + Number(d.gia_tri), 0),
      top_bp: [...bpGt.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-",
    };
  });
  vt.sort((a, b) => b.gia_tri - a.gia_tri);
  return { nv, bp, vt };
}

const tanSuat = (x: number) => t("{x} lần/tháng", { x: fmtSo(x, 1) });

// ---------------------------------------------------------------------------------------------- xuat Excel
export async function xuatExcelTieuHaoNv(res: TieuHaoNvRes, cheDo: CheDoTh, soThang: number) {
  const { nv, bp, vt } = tongHop(res, soThang);
  const ky = `${res.tu}_${res.den}`;
  if (cheDo === "bo-phan")
    return exportRowsToExcel(
      bp.map((r) => ({ ...r, tan_suat: Math.round(r.tan_suat * 100) / 100, tb_nv: Math.round(r.tb_nv) })),
      `Tieu_hao_theo_phong_ban_${ky}.xlsx`,
      "Theo phong ban",
      { bo_phan: t("Phòng ban"), so_nv: t("Số NV nhận"), so_phieu: t("Số lần cấp"), so_luong: t("Tổng số lượng"), gia_tri: t("Giá trị (đ)"), tb_nv: t("TB / nhân viên (đ)"), tan_suat: t("Lần / NV / tháng"), top_vt: t("Vật tư dùng nhiều nhất") },
    );
  if (cheDo === "vat-tu")
    return exportRowsToExcel(
      vt.map((r) => ({ ...r, tb_nguoi: Math.round(r.tb_nguoi * 100) / 100 })),
      `Tieu_hao_theo_vat_tu_${ky}.xlsx`,
      "Theo vat tu",
      { vt_id: t("Mã vật tư"), ten_vt: t("Tên vật tư"), ten_nhom: t("Nhóm"), don_vi_tinh: t("ĐVT"), so_nguoi: t("Số người nhận"), so_phieu: t("Số lần cấp"), so_luong: t("Tổng số lượng"), tb_nguoi: t("TB / người"), gia_tri: t("Giá trị (đ)"), top_bp: t("Phòng ban nhận nhiều nhất") },
    );
  return exportRowsToExcel(
    nv.map((r) => ({
      ma_nv: r.ma_nv ?? "",
      ten_nv: r.ten_nv,
      bo_phan: r.bo_phan_hien,
      chuc_vu: r.chuc_vu ?? "",
      so_phieu: r.so_phieu,
      so_mat_hang: r.so_mat_hang,
      so_luong: r.so_luong,
      gia_tri: r.gia_tri,
      tb_lan: Math.round(r.tb_lan),
      tan_suat: Math.round(r.tan_suat * 100) / 100,
      cach_tb: r.cach_tb == null ? "" : Math.round(r.cach_tb),
      lan_cuoi: r.lan_cuoi,
      chua_xac_nhan: r.chua_xac_nhan,
      kho_xuat: r.kho_xuat ?? "",
    })),
    `Tieu_hao_theo_nhan_vien_${ky}.xlsx`,
    "Theo nhan vien",
    {
      ma_nv: t("Mã NV"),
      ten_nv: t("Họ tên"),
      bo_phan: t("Phòng ban"),
      chuc_vu: t("Chức vụ"),
      so_phieu: t("Số lần nhận"),
      so_mat_hang: t("Số mặt hàng"),
      so_luong: t("Tổng số lượng"),
      gia_tri: t("Giá trị (đ)"),
      tb_lan: t("TB mỗi lần (đ)"),
      tan_suat: t("Lần / tháng"),
      cach_tb: t("Cách TB giữa 2 lần (ngày)"),
      lan_cuoi: t("Lần nhận gần nhất"),
      chua_xac_nhan: t("Phiếu chưa xác nhận"),
      kho_xuat: t("Kho xuất"),
    },
  );
}

// ---------------------------------------------------------------------------------------------- giao dien
export function BaoCaoTieuHaoNv({ res, soThang, cheDo, onCheDo }: { res: TieuHaoNvRes; soThang: number; cheDo: CheDoTh; onCheDo: (c: CheDoTh) => void }) {
  const { nv, bp, vt } = useMemo(() => tongHop(res, soThang), [res, soThang]);
  const [chiTiet, setChiTiet] = useState<HangNv | null>(null);
  // v1.013: bang dung chung - o tim rieng bo (loc tren tieu de cot + o tim thanh tren); bam phong ban -> bang nhan vien loc san phong ban
  const [locNv, setLocNv] = useState<{ key: number; F?: Loc }>({ key: 0 });
  const tongGt = nv.reduce((s, r) => s + r.gia_tri, 0);
  const tongLan = nv.reduce((s, r) => s + r.so_phieu, 0);
  const chuaXn = nv.reduce((s, r) => s + Number(r.chua_xac_nhan), 0);
  const maxGtNv = Math.max(1, ...nv.map((r) => r.gia_tri));
  const maxGtBp = Math.max(1, ...bp.map((r) => r.gia_tri));
  // Nhan nhieu bat thuong: gia tri > 3 lan trung binh moi nguoi (de soat nhanh).
  const tbNguoi = nv.length ? tongGt / nv.length : 0;
  const batThuong = (gt: number) => nv.length >= 5 && gt > tbNguoi * 3;

  return (
    <>
      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="purple"
          icon={<Wallet size={20} className="text-white" />}
          watermark={<Wallet size={52} />}
          label={t("Giá trị đã cấp cho nhân viên")}
          value={fmtGiaTri(tongGt)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("TB {x} / tháng", { x: fmtGiaTri(tongGt / soThang) })}</span></div>}
        />
        <KpiCard
          tone="cyan"
          icon={<Users size={20} className="text-white" />}
          watermark={<Users size={52} />}
          label={t("Nhân viên đã nhận")}
          value={fmtSo(nv.length)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("{x} phòng ban · {y} lần cấp", { x: bp.length, y: fmtSo(tongLan) })}</span></div>}
          onClick={() => onCheDo("nhan-vien")}
        />
        <KpiCard
          tone="blue-light"
          icon={<BarChart2 size={20} className="text-white" />}
          watermark={<BarChart2 size={52} />}
          label={t("Trung bình mỗi nhân viên")}
          value={fmtGiaTri(tbNguoi)}
          trend={<div className="kpi-trend"><span className="trend-sub">{tanSuat(nv.length ? tongLan / nv.length / soThang : 0)}</span></div>}
          onClick={() => onCheDo("bo-phan")}
        />
        <KpiCard
          tone={chuaXn ? "yellow" : "cyan"}
          icon={<Clock size={20} className="text-white" />}
          watermark={<Clock size={52} />}
          label={t("Phiếu NV chưa xác nhận nhận")}
          value={fmtSo(chuaXn)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("{x} mặt hàng khác nhau", { x: vt.length })}</span></div>}
        />
      </div>

      <div className="content-card task-card-full">
        <div className="card-header">
          <div className="card-title-wrap">
            <Package size={17} className="card-title-icon text-teal" />
            <h2 className="card-title">{t("Tiêu hao cấp cho nhân viên · {tu} – {den}", { tu: fmtNgay(res.tu), den: fmtNgay(res.den) })}</h2>
          </div>
        </div>
        <p className="muted small" style={{ margin: "0 0 10px" }}>
          {t("Hàng cấp thẳng cho người (phiếu Cấp phát NV) - hệ thống tính là ĐÃ TIÊU HAO, không còn tồn. Tần suất = số lần nhận / số tháng của kỳ ({x} tháng).", { x: soThang })}
        </p>

        {cheDo === "bo-phan" && (
          <BangDemo<HangBp>
            id="bc-th-nv-bo-phan"
            tieuDe={t("Theo phòng ban")}
            cot={[
              {
                k: "bo_phan",
                l: t("Phòng ban"),
                t: "text",
                m: "title",
                r: (r) => (
                  <span className="nb-tag">
                    <span className="nb-tag-icon nb-cyan">
                      <Building2 size={11} strokeWidth={2.4} />
                    </span>
                    <span className="strong">{r.bo_phan}</span>
                  </span>
                ),
              },
              { k: "so_nv", l: t("NV nhận"), t: "num", al: "r", m: "sub", r: (r) => <span className="so-link">{fmtSo(r.so_nv)}</span> },
              { k: "so_phieu", l: t("Lần cấp"), t: "num", al: "r", m: "sub" },
              { k: "so_luong", l: t("Số lượng"), t: "num", al: "r", r: (r) => fmtSo(r.so_luong, 2) },
              { k: "gia_tri", l: t("Giá trị"), t: "num", m: "amt", r: (r) => <ThanhGiaTri gt={r.gia_tri} max={maxGtBp} /> },
              { k: "tb_nv", l: t("TB / nhân viên"), t: "num", al: "r", v: (r) => Math.round(r.tb_nv), r: (r) => <TienTe so={Math.round(r.tb_nv)} />, m: "meta" },
              { k: "tan_suat", l: t("Tần suất / NV"), t: "num", al: "r", v: (r) => Math.round(r.tan_suat * 100) / 100, r: (r) => tanSuat(r.tan_suat), m: "meta" },
              { k: "top_vt", l: t("Dùng nhiều nhất"), t: "text", r: (r) => <span className="text-secondary">{r.top_vt}</span> },
            ]}
            dong={bp}
            khoa={(r) => r.bo_phan}
            bam={(r) => {
              setLocNv((x) => ({ key: x.key + 1, F: { bo_phan: [r.bo_phan] } }));
              onCheDo("nhan-vien");
            }}
            chanCot={(rs) => ({ so_nv: fmtSo(rs.reduce((a, r) => a + r.so_nv, 0)), so_phieu: fmtSo(rs.reduce((a, r) => a + r.so_phieu, 0)), gia_tri: <TienTe so={rs.reduce((a, r) => a + r.gia_tri, 0)} /> })}
            soDongTrang={[20, 50, 100]}
            trong={bp.length ? undefined : t("Chưa có cấp phát cho nhân viên trong kỳ.")}
            tenFile={`Tieu_hao_theo_phong_ban_${res.tu}_${res.den}`}
          />
        )}

        {cheDo === "nhan-vien" && (
          <>
            <BangDemo<HangNv>
              key={locNv.key}
              id="bc-th-nv-nhan-vien"
              tieuDe={t("Theo nhân viên")}
              cot={[
                {
                  k: "ten_nv",
                  l: t("Nhân viên"),
                  t: "text",
                  m: "title",
                  v: (r) => `${r.ten_nv} ${r.ma_nv ?? ""}`,
                  x: (r) => r.ten_nv,
                  r: (r) => (
                    <>
                      <NguoiTag ten={r.ten_nv} ma={r.ma_nv} />
                      <div className="muted small">
                        {r.ma_nv ?? t("Ngoài danh bạ")}
                        {r.chuc_vu ? ` · ${r.chuc_vu}` : ""}
                      </div>
                    </>
                  ),
                },
                { k: "ma_nv", l: t("Mã NV"), t: "text", v: (r) => r.ma_nv ?? "", xls: true },
                { k: "bo_phan", l: t("Phòng ban"), t: "set", m: "sub", v: (r) => r.bo_phan_hien, r: (r) => <span className="text-secondary">{r.bo_phan_hien}</span> },
                { k: "chuc_vu", l: t("Chức vụ"), t: "set", v: (r) => r.chuc_vu ?? "", xls: true },
                {
                  k: "so_phieu",
                  l: t("Lần nhận"),
                  t: "num",
                  al: "r",
                  m: "meta",
                  r: (r) => (
                    <>
                      <span className="strong">{fmtSo(r.so_phieu)}</span>
                      {r.chua_xac_nhan > 0 && (
                        <div>
                          <span className="nb-tuoi nb-amber">{t("{x} chưa xác nhận", { x: r.chua_xac_nhan })}</span>
                        </div>
                      )}
                    </>
                  ),
                },
                { k: "chua_xac_nhan", l: t("Phiếu chưa xác nhận"), t: "num", v: (r) => Number(r.chua_xac_nhan), xls: true },
                { k: "so_mat_hang", l: t("Mặt hàng"), t: "num", al: "r", r: (r) => <span className="so-link">{fmtSo(r.so_mat_hang)}</span> },
                { k: "gia_tri", l: t("Giá trị"), t: "num", m: "amt", r: (r) => <ThanhGiaTri gt={r.gia_tri} max={maxGtNv} canhBao={batThuong(r.gia_tri)} /> },
                { k: "tb_lan", l: t("TB mỗi lần"), t: "num", al: "r", v: (r) => Math.round(r.tb_lan), r: (r) => <TienTe so={Math.round(r.tb_lan)} /> },
                {
                  k: "tan_suat",
                  l: t("Tần suất"),
                  t: "num",
                  al: "r",
                  m: "meta",
                  v: (r) => Math.round(r.tan_suat * 100) / 100,
                  r: (r) => (
                    <>
                      <div className="strong">{tanSuat(r.tan_suat)}</div>
                      {r.cach_tb != null && <div className="muted small">{t("~{x} ngày/lần", { x: fmtSo(r.cach_tb, 0) })}</div>}
                    </>
                  ),
                },
                { k: "lan_cuoi", l: t("Lần gần nhất"), t: "date", m: "meta" },
                { k: "kho_xuat", l: t("Kho xuất"), t: "set", v: (r) => r.kho_xuat ?? "", xls: true },
                { k: "muc", l: t("Mức nhận"), t: "set", v: (r) => (batThuong(r.gia_tri) ? t("Cao bất thường (> 3 lần TB)") : t("Bình thường")), xls: true },
              ]}
              dong={nv}
              khoa={(r) => r.nguoi_key}
              bam={(r) => setChiTiet(r)}
              lopDong={(r) => (batThuong(r.gia_tri) ? "row-chu-y" : "")}
              locBanDau={locNv.F}
              anMacDinh={["ma_nv", "chuc_vu", "chua_xac_nhan", "kho_xuat", "muc"]}
              chanCot={(rs) => ({ so_phieu: fmtSo(rs.reduce((a, r) => a + r.so_phieu, 0)), gia_tri: <TienTe so={rs.reduce((a, r) => a + r.gia_tri, 0)} /> })}
              soDongTrang={[20, 50, 100, 200]}
              trong={nv.length ? undefined : t("Không có nhân viên khớp bộ lọc.")}
              tenFile={`Tieu_hao_theo_nhan_vien_${res.tu}_${res.den}`}
            />
            {nv.length >= 5 && <p className="muted small">{t("Dòng viền vàng: giá trị nhận cao hơn 3 lần mức trung bình mỗi người ({x}) - nên soát lại.", { x: fmtGiaTri(tbNguoi) })}</p>}
          </>
        )}

        {cheDo === "vat-tu" && (
          <BangDemo<HangVt>
            id="bc-th-nv-vat-tu"
            tieuDe={t("Theo vật tư")}
            cot={[
              {
                k: "ten_vt",
                l: t("Vật tư"),
                t: "text",
                m: "title",
                v: (r) => `${r.ten_vt} · ${r.vt_id}`,
                x: (r) => r.ten_vt,
                r: (r) => (
                  <>
                    <div className="strong">{r.ten_vt}</div>
                    <div className="muted small">{r.vt_id}</div>
                  </>
                ),
              },
              { k: "vt_id", l: t("Mã vật tư"), t: "text", xls: true },
              { k: "ten_nhom", l: t("Nhóm"), t: "set", m: "sub", v: (r) => r.ten_nhom ?? "" },
              { k: "don_vi_tinh", l: t("ĐVT"), t: "set", v: (r) => r.don_vi_tinh ?? "", xls: true },
              { k: "so_nguoi", l: t("Người nhận"), t: "num", al: "r", m: "meta" },
              { k: "so_phieu", l: t("Lần cấp"), t: "num", al: "r", m: "meta" },
              {
                k: "so_luong",
                l: t("Tổng số lượng"),
                t: "num",
                al: "r",
                r: (r) => (
                  <span className="nb-so">
                    {fmtSo(r.so_luong, 2)}
                    {r.don_vi_tinh && <span className="nb-dvt">{r.don_vi_tinh}</span>}
                  </span>
                ),
              },
              { k: "tb_nguoi", l: t("TB / người"), t: "num", al: "r", v: (r) => Math.round(r.tb_nguoi * 100) / 100, r: (r) => fmtSo(r.tb_nguoi, 1) },
              { k: "gia_tri", l: t("Giá trị"), t: "num", al: "r", m: "amt", r: (r) => <TienTe so={r.gia_tri} /> },
              { k: "top_bp", l: t("Phòng ban nhận nhiều nhất"), t: "set", m: "sub", r: (r) => <span className="text-secondary">{r.top_bp}</span> },
            ]}
            dong={vt}
            khoa={(r) => r.vt_id}
            anMacDinh={["vt_id", "don_vi_tinh"]}
            chanCot={(rs) => ({ so_phieu: fmtSo(rs.reduce((a, r) => a + r.so_phieu, 0)), gia_tri: <TienTe so={rs.reduce((a, r) => a + r.gia_tri, 0)} /> })}
            soDongTrang={[20, 50, 100, 200]}
            trong={vt.length ? undefined : t("Không có vật tư khớp bộ lọc.")}
            tenFile={`Tieu_hao_theo_vat_tu_${res.tu}_${res.den}`}
          />
        )}
      </div>

      {chiTiet && (
        <Modal size="lg" title={t("Vật tư đã nhận · {x}", { x: chiTiet.ten_nv })} onClose={() => setChiTiet(null)}>
          <div className="info-grid">
            <div className="info-item">
              <div className="info-label">{t("Phòng ban")}</div>
              <div className="info-value">{chiTiet.bo_phan_hien}</div>
            </div>
            <div className="info-item">
              <div className="info-label">{t("Số lần nhận")}</div>
              <div className="info-value">
                {fmtSo(chiTiet.so_phieu)} · {tanSuat(chiTiet.tan_suat)}
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">{t("Tổng giá trị")}</div>
              <div className="info-value strong">{fmtGiaTri(chiTiet.gia_tri)}</div>
            </div>
            <div className="info-item">
              <div className="info-label">{t("Lần đầu / gần nhất")}</div>
              <div className="info-value">
                {fmtNgay(chiTiet.lan_dau)} – {fmtNgay(chiTiet.lan_cuoi)}
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">{t("Kho xuất")}</div>
              <div className="info-value">{chiTiet.kho_xuat ?? "-"}</div>
            </div>
          </div>
          <BangLoc
            id="phu:th-nv-chi-tiet"
            cot={[
              {
                key: "ten",
                nhan: t("Vật tư"),
                kieu: "chu",
                giaTri: (d) => `${d.ten_vt} · ${d.vt_id}`,
                hien: (d) => (
                  <>
                    <div className="strong">{d.ten_vt}</div>
                    <div className="muted small">
                      {d.vt_id}
                      {d.ten_nhom ? ` · ${d.ten_nhom}` : ""}
                    </div>
                  </>
                ),
              },
              { key: "nhom", nhan: t("Nhóm"), kieu: "chon", giaTri: (d) => d.ten_nhom ?? "", chiXuat: true },
              { key: "sl", nhan: t("Số lượng"), kieu: "so", canPhai: true, giaTri: (d) => Number(d.so_luong), hien: (d) => `${fmtSo(Number(d.so_luong), 2)} ${d.don_vi_tinh ?? ""}` },
              { key: "lan", nhan: t("Số lần"), kieu: "so", canPhai: true, giaTri: (d) => Number(d.so_phieu), hien: (d) => fmtSo(d.so_phieu) },
              { key: "gt", nhan: t("Giá trị"), kieu: "so", canPhai: true, giaTri: (d) => Number(d.gia_tri), hien: (d) => <span className="strong">{fmtSo(Number(d.gia_tri))}</span> },
            ]}
            rows={res.dong.filter((d) => d.nguoi_key === chiTiet.nguoi_key).sort((a, b) => Number(b.gia_tri) - Number(a.gia_tri))}
            rowKey={(d) => d.vt_id}
            tenFile={`Tieu_hao_${(chiTiet.ma_nv ?? chiTiet.ten_nv).replace(/[^\w-]+/g, "_")}`}
          />
        </Modal>
      )}
    </>
  );
}

/** Gia tri + thanh ngang ty le so voi dong lon nhat (nhin la thay ai / phong nao dung nhieu). */
function ThanhGiaTri({ gt, max, canhBao }: { gt: number; max: number; canhBao?: boolean }) {
  return (
    <div className="nb-thanh">
      <span className={`nb-tien${canhBao ? " text-orange" : ""}`}>{fmtSo(Math.round(gt))}</span>
      <span className="nb-thanh-nen">
        <span className={canhBao ? "nb-thanh-canh-bao" : undefined} style={{ width: `${Math.max(2, (gt / max) * 100)}%` }} />
      </span>
    </div>
  );
}
