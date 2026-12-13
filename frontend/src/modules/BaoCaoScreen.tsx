import { t, tS } from "../lib/i18n";
import { NvLink } from "../components/LienKet";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, Archive, BarChart2, Building2, ChevronDown, ClipboardList, Download, Package, Search, ShieldCheck, Trash2, Users } from "lucide-react";
import { api } from "../api/client";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { KhoFilter } from "../components/KhoFilter";
import { StatusBadge } from "../components/StatusBadge";
import { useChiTiet } from "../components/ChiTiet";
import { exportRowsToExcel } from "../lib/exportExcel";
import { fmtGiaTri, fmtGiaTriDong, fmtNgay, fmtNgayGio, fmtSo, homNayVN } from "../lib/format";
import { useNav } from "../lib/navigation";
import { useKhiThayDoi } from "../lib/suKien";
import { thongBaoLoi, TINH_TRANG_KIEM_KE, TRANG_THAI_TS } from "../lib/nhan";
import { BangDemo, type CotBang, type Loc } from "../gd/Bang";
import { useThanhTren } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";
import { useAuth } from "../auth/AuthContext";
import { laQuanTri } from "../lib/menu";
import { setCongTy } from "../lib/congTy";
import { ChonLoc } from "../components/ChonLoc";
import { BaoCaoTieuHaoNv, khoangKy, luaChonKy, xuatExcelTieuHaoNv, type CheDoTh, type TieuHaoNvRes } from "../components/BaoCaoTieuHaoNv";

type SubTab = "tong-quan" | "theo-cong-ty" | "tieu-dung" | "tieu-hao-nv" | "theo-nhan-vien" | "theo-bo-phan" | "sap-het-bao-hanh" | "kiem-ke-chenh-lech" | "da-thanh-ly";
const SUB_TABS: { key: SubTab; label: string }[] = [
  { key: "tong-quan", label: t("Tổng hợp") },
  { key: "theo-cong-ty", label: t("Theo công ty") },
  { key: "tieu-dung", label: t("Tiêu dùng văn phòng") },
  { key: "tieu-hao-nv", label: t("Tiêu hao cấp cho NV") },
  { key: "theo-nhan-vien", label: t("Theo nhân viên") },
  { key: "theo-bo-phan", label: t("Theo bộ phận") },
  { key: "sap-het-bao-hanh", label: t("Sắp hết bảo hành") },
  { key: "kiem-ke-chenh-lech", label: t("Chênh lệch kiểm kê") },
  { key: "da-thanh-ly", label: t("Đã thanh lý / tiêu hủy") },
];

interface TongQuan {
  theo_trang_thai: { trang_thai: string; so_luong: number; gia_tri: number }[];
  tieu_hao: { so_mat_hang: number; gia_tri: number; so_ton_am: number };
  chuyen_kho_cho_kt: number;
  phieu_dang_chuyen: number;
  xu_ly_ts_cho_kt: number;
  dot_kiem_ke_dang_thuc_hien: number;
  cap_nhat_luc: string;
}
interface TheoKhoRow {
  id: number;
  ten_kho: string;
  loai: string;
  so_luong: number;
  gia_tri: number;
  so_hong: number;
}
interface TheoNhanVienRow {
  ma_nv: string;
  ten_nv: string;
  bo_phan: string | null;
  chuc_vu: string | null;
  dang_lam_viec: number;
  so_luong_ccdc: number;
  gia_tri: number;
  so_hong: number;
}
interface TheoCongTyRow {
  id: number;
  ma: string;
  ten: string;
  so_ts: number;
  gt_ts: number;
  ts_trong_kho: number;
  ts_dang_dung: number;
  ts_hong: number;
  gt_tieu_hao: number;
  ton_am: number;
  so_kho: number;
  so_nv: number;
  cho_kt: number;
}
interface TieuDungRow {
  kho_id: number;
  ten_kho: string;
  vt_id: string;
  ten_vt: string;
  don_vi_tinh: string | null;
  ten_nhom: string | null;
  so_luong: number;
  so_phieu: number;
  gia_tri: number;
}
interface TheoBoPhanRow {
  bo_phan: string;
  so_nhan_vien: number;
  so_luong_ccdc: number;
  gia_tri: number;
}
interface BaoHanhRow {
  id: string;
  ten_ccdc: string;
  han_bao_hanh: string;
  trang_thai_hien_tai: string;
  nha_cung_cap: string | null;
  nguyen_gia: number | null;
  nguoi_dang_giu_ten: string | null;
  ten_kho: string | null;
  con_lai: number;
}
interface BaoHanhRes {
  rows: BaoHanhRow[];
  so_ngay: number;
  thong_ke: { tong: number; co_han: number; da_het: number };
}
interface ChenhLechRow {
  id: number;
  dot_kiem_ke_id: string;
  ten_dot: string;
  ma_dot: string | null;
  ccdc_id: string;
  ten_ccdc: string;
  nguyen_gia: number | null;
  tinh_trang_thuc_te: string;
  he_thong_nguoi_giu_ten: string | null;
  he_thong_kho: string | null;
  nguoi_dang_giu_thuc_te_ten: string | null;
  ghi_chu: string | null;
  kiem_ke_luc: string;
}
interface DaThanhLyRow {
  id: string;
  ma_phieu: string | null;
  loai: string;
  ly_do: string | null;
  ngay_de_xuat: string;
  nguoi_de_xuat: string;
  nguoi_de_xuat_ten: string | null;
  gia_tri_thu_hoi: number | null;
  so_luong_ccdc: number;
  nguyen_gia: number;
  tom_tat: string | null;
}
interface DotOpt {
  id: string;
  ma_phieu: string | null;
  ten_dot: string;
}

type DuLieu =
  | { tab: "tong-quan"; tq: TongQuan; kho: TheoKhoRow[] }
  | { tab: "theo-cong-ty"; rows: TheoCongTyRow[] }
  | { tab: "tieu-dung"; rows: TieuDungRow[] }
  | { tab: "tieu-hao-nv"; res: TieuHaoNvRes }
  | { tab: "theo-nhan-vien"; rows: TheoNhanVienRow[] }
  | { tab: "theo-bo-phan"; rows: TheoBoPhanRow[] }
  | { tab: "sap-het-bao-hanh"; res: BaoHanhRes }
  | { tab: "kiem-ke-chenh-lech"; rows: ChenhLechRow[] }
  | { tab: "da-thanh-ly"; rows: DaThanhLyRow[] };

const nowVNStr = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " ");
const coChua = (q: string, ...xs: (string | null | undefined)[]) => {
  const tuKhoa = q.trim().toLowerCase();
  return !tuKhoa || xs.some((x) => (x ?? "").toLowerCase().includes(tuKhoa));
};

function TyLe({ phan, tong }: { phan: number; tong: number }) {
  const pct = tong > 0 ? (phan / tong) * 100 : 0;
  return (
    <div className="ty-le">
      <div className="ty-le-bar">
        <span style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className="ty-le-so">{fmtSo(pct, 1)}%</span>
    </div>
  );
}

function Rong({ cot, children }: { cot: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={cot} className="task-empty">
        {children}
      </td>
    </tr>
  );
}

// Bao cao: 6 bao cao, moi bao cao = KPI that + bang (loc / tim / xuat Excel / bam dong de di tiep).
// Pham vi du lieu do server quyet (quan tri: toan he thong; QL / thu kho: kho + nhom minh).
export function BaoCaoScreen() {
  const { params, navigate } = useNav();
  const { moTaiSan, moPhieu } = useChiTiet();
  const auth = useAuth();
  const user = auth.status === "authenticated" ? auth.user : null;
  // Da phap nhan: bao cao so sanh cac cong ty - chi vai tro toan quyen va duoc xem tu 2 cong ty.
  const subTabs = SUB_TABS.filter((x) => x.key !== "theo-cong-ty" || (!!user && laQuanTri(user) && user.cong_ty.length > 1));
  const [tab, setTab] = useState<SubTab>(subTabs.some((x) => x.key === params.tab) ? (params.tab as SubTab) : "tong-quan");
  const [khoId, setKhoId] = useState(params.kho_id ?? "");
  // v1.012: bo loc cot (bang dung chung) thay o tim rieng; locNv = bo loc dat san cho bang Theo nhan vien (bam bo phan / NV da nghi).
  const [locNv, setLocNv] = useState<{ key: number; F: Loc }>({ key: 0, F: { ...(params.q ? { ten_nv: params.q } : {}), ...(params.bo_phan ? { bo_phan: [params.bo_phan] } : {}) } });
  const [soNgay, setSoNgay] = useState("30");
  const [nam, setNam] = useState("");
  const [dotId, setDotId] = useState("");
  const [thangTd, setThangTd] = useState(homNayVN().slice(0, 7)); // tieu-dung: thang xem
  const [kyTh, setKyTh] = useState(params.ky ?? "3"); // tieu-hao-nv: ky xem (khoangKy)
  const [cheDoTh, setCheDoTh] = useState<CheDoTh>("bo-phan");
  const [dots, setDots] = useState<DotOpt[]>([]);
  const [data, setData] = useState<DuLieu | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);

  const load = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    const p = new URLSearchParams();
    if (khoId) p.set("kho_id", khoId);
    try {
      let d: DuLieu;
      if (tab === "tong-quan") {
        const [tq, kho] = await Promise.all([api.get<TongQuan>(`/bao-cao/tong-quan?${p}`), api.get<{ rows: TheoKhoRow[] }>(`/bao-cao/ts-theo-kho?${p}`)]);
        d = { tab, tq, kho: kho.rows };
      } else if (tab === "tieu-hao-nv") {
        const k = khoangKy(kyTh);
        p.set("tu", k.tu);
        p.set("den", k.den);
        d = { tab, res: await api.get<TieuHaoNvRes>(`/bao-cao/tieu-hao-nv?${p}`) };
      } else if (tab === "sap-het-bao-hanh") {
        p.set("ngay", soNgay);
        d = { tab, res: await api.get<BaoHanhRes>(`/bao-cao/sap-het-bao-hanh?${p}`) };
      } else {
        if (tab === "kiem-ke-chenh-lech" && dotId) p.set("dot_id", dotId);
        if (tab === "da-thanh-ly" && nam) p.set("nam", nam);
        if (tab === "tieu-dung") {
          const [y, m] = thangTd.split("-").map(Number);
          p.set("tu", `${thangTd}-01`);
          p.set("den", `${thangTd}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0")}`);
        }
        const r = await api.get<{ rows: never[] }>(`/bao-cao/${tab}?${p}`);
        d = { tab, rows: r.rows } as DuLieu;
      }
      setData(d);
      setCapNhatLuc(nowVNStr());
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được báo cáo.")));
      setData(null);
    } finally {
      setDangTai(false);
    }
  }, [tab, khoId, soNgay, nam, dotId, thangTd, kyTh]);

  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  useEffect(() => {
    if (tab !== "kiem-ke-chenh-lech" || dots.length) return;
    api
      .get<{ rows: DotOpt[] }>("/dot-kiem-ke")
      .then((r) => setDots(r.rows))
      .catch(() => undefined);
  }, [tab, dots.length]);

  function doiTab(k: SubTab) {
    setTab(k);
    setData(null);
  }

  const namHienTai = Number(homNayVN().slice(0, 4));
  const d = data && data.tab === tab ? data : null;

  // ---------------------------------------------------------------- Xuat Excel theo bao cao dang xem
  async function xuatExcel() {
    if (!d) return;
    const ngay = homNayVN();
    if (d.tab === "tong-quan") {
      await exportRowsToExcel(
        [
          ...d.tq.theo_trang_thai.map((r) => ({ nhom: t("Theo trạng thái"), ten: TRANG_THAI_TS[r.trang_thai]?.label ?? r.trang_thai, so_luong: r.so_luong, gia_tri: r.gia_tri })),
          ...d.kho.map((r) => ({ nhom: "Theo kho", ten: r.ten_kho, so_luong: r.so_luong, gia_tri: r.gia_tri })),
          { nhom: t("Tiêu hao"), ten: t("Tồn kho tiêu hao (theo đơn giá tham khảo)"), so_luong: d.tq.tieu_hao.so_mat_hang, gia_tri: d.tq.tieu_hao.gia_tri },
        ],
        `Bao_cao_tong_hop_${ngay}.xlsx`,
        "Tong hop",
        { nhom: t("Nhóm"), ten: t("Chỉ tiêu"), so_luong: t("Số lượng"), gia_tri: t("Giá trị (đ)") },
      );
    } else if (d.tab === "tieu-hao-nv") {
      await xuatExcelTieuHaoNv(d.res, cheDoTh, khoangKy(kyTh).soThang);
    } else if (d.tab === "tieu-dung") {
      await exportRowsToExcel(
        d.rows.map((r) => ({ kho: r.ten_kho, ma: r.vt_id, ten: r.ten_vt, nhom: r.ten_nhom ?? "", dvt: r.don_vi_tinh ?? "", so_luong: r.so_luong, gia_tri: r.gia_tri, so_phieu: r.so_phieu })),
        `Bao_cao_tieu_dung_VP_${thangTd}.xlsx`,
        "Tieu dung VP",
        { kho: t("Kho tiêu hao"), ma: t("Mã vật tư"), ten: t("Tên vật tư"), nhom: t("Nhóm"), dvt: t("ĐVT"), so_luong: t("Số lượng"), gia_tri: t("Giá trị (đ)"), so_phieu: t("Số phiếu") },
      );
    } else if (d.tab === "theo-cong-ty") {
      await exportRowsToExcel(
        d.rows.map((r) => ({
          ma: r.ma,
          ten: r.ten,
          so_kho: r.so_kho,
          so_nv: r.so_nv,
          so_ts: r.so_ts,
          gt_ts: r.gt_ts,
          trong_kho: r.ts_trong_kho,
          dang_dung: r.ts_dang_dung,
          hong: r.ts_hong,
          gt_th: r.gt_tieu_hao,
          ton_am: r.ton_am,
          cho_kt: r.cho_kt,
        })),
        `Bao_cao_theo_cong_ty_${ngay}.xlsx`,
        "Theo cong ty",
        {
          ma: t("Mã công ty"),
          ten: t("Tên công ty"),
          so_kho: t("Số kho"),
          so_nv: t("Số NV"),
          so_ts: t("Số TS"),
          gt_ts: t("Nguyên giá (đ)"),
          trong_kho: t("Trong kho"),
          dang_dung: t("Đang cấp phát"),
          hong: t("Hỏng"),
          gt_th: t("Tồn tiêu hao (đ)"),
          ton_am: t("Tồn âm"),
          cho_kt: t("Chờ KT duyệt"),
        },
      );
    } else if (d.tab === "theo-nhan-vien") {
      await exportRowsToExcel(
        d.rows.map((r) => ({ ma_nv: r.ma_nv, ten_nv: r.ten_nv, bo_phan: r.bo_phan ?? "", so_luong: r.so_luong_ccdc, gia_tri: r.gia_tri, so_hong: r.so_hong })),
        `Bao_cao_theo_nhan_vien_${ngay}.xlsx`,
        "Theo nhan vien",
        { ma_nv: t("Mã NV"), ten_nv: t("Họ tên"), bo_phan: t("Bộ phận"), so_luong: t("Số TS đang giữ"), gia_tri: t("Nguyên giá (đ)"), so_hong: t("Số TS hỏng") },
      );
    } else if (d.tab === "theo-bo-phan") {
      await exportRowsToExcel(
        d.rows.map((r) => ({ bo_phan: r.bo_phan, so_nv: r.so_nhan_vien, so_luong: r.so_luong_ccdc, gia_tri: r.gia_tri })),
        `Bao_cao_theo_bo_phan_${ngay}.xlsx`,
        "Theo bo phan",
        { bo_phan: t("Bộ phận"), so_nv: t("Số NV giữ TS"), so_luong: t("Số TS"), gia_tri: t("Nguyên giá (đ)") },
      );
    } else if (d.tab === "sap-het-bao-hanh") {
      await exportRowsToExcel(
        d.res.rows.map((r) => ({ ma: r.id, ten: r.ten_ccdc, han: r.han_bao_hanh, con_lai: r.con_lai, ncc: r.nha_cung_cap ?? "", vi_tri: r.nguoi_dang_giu_ten ?? r.ten_kho ?? "" })),
        `Bao_cao_sap_het_bao_hanh_${ngay}.xlsx`,
        "Sap het BH",
        { ma: t("Mã TS"), ten: t("Tên tài sản"), han: t("Hạn bảo hành"), con_lai: t("Còn (ngày)"), ncc: t("Nhà cung cấp"), vi_tri: t("Người giữ / kho") },
      );
    } else if (d.tab === "kiem-ke-chenh-lech") {
      await exportRowsToExcel(
        d.rows.map((r) => ({
          dot: r.ma_dot ?? r.ten_dot,
          ma: r.ccdc_id,
          ten: r.ten_ccdc,
          he_thong: r.he_thong_nguoi_giu_ten ?? r.he_thong_kho ?? "",
          thuc_te: TINH_TRANG_KIEM_KE[r.tinh_trang_thuc_te]?.label ?? r.tinh_trang_thuc_te,
          nguoi_giu: r.nguoi_dang_giu_thuc_te_ten ?? "",
          nguyen_gia: r.nguyen_gia ?? 0,
          ghi_chu: r.ghi_chu ?? "",
          luc: r.kiem_ke_luc,
        })),
        `Bao_cao_chenh_lech_kiem_ke_${ngay}.xlsx`,
        "Chenh lech",
        { dot: t("Đợt"), ma: t("Mã TS"), ten: t("Tên tài sản"), he_thong: t("Hệ thống ghi nhận"), thuc_te: t("Thực tế"), nguoi_giu: t("Người giữ thực tế"), nguyen_gia: t("Nguyên giá (đ)"), ghi_chu: t("Ghi chú"), luc: t("Thời điểm") },
      );
    } else {
      await exportRowsToExcel(
        d.rows.map((r) => ({
          ma: r.ma_phieu ?? r.id,
          loai: r.loai === "Tieu huy" ? t("Tiêu hủy") : t("Thanh lý"),
          ngay: r.ngay_de_xuat,
          so_ts: r.so_luong_ccdc,
          tai_san: r.tom_tat ?? "",
          nguyen_gia: r.nguyen_gia,
          thu_hoi: r.gia_tri_thu_hoi ?? 0,
          ly_do: r.ly_do ?? "",
        })),
        `Bao_cao_thanh_ly_tieu_huy_${ngay}.xlsx`,
        "Thanh ly",
        { ma: t("Mã phiếu"), loai: t("Hình thức"), ngay: t("Ngày đề xuất"), so_ts: t("Số TS"), tai_san: t("Tài sản"), nguyen_gia: t("Nguyên giá (đ)"), thu_hoi: t("Thu hồi (đ)"), ly_do: t("Lý do") },
      );
    }
  }

  // ---------------------------------------------------------------- Danh sach da loc (tim kiem)


  // ---------------------------------------------------------------- Bo loc rieng tung bao cao
  const locRieng =
    tab === "sap-het-bao-hanh" ? (
      <label className="header-dropdown select-dropdown">
        <ChonLoc value={soNgay} onChange={(e) => setSoNgay(e.target.value)} aria-label={t("Khoảng thời gian")}>
          {["30", "60", "90", "180", "365"].map((n) => (
            <option key={n} value={n}>
              {t("Trong {n} ngày tới", { n })}
            </option>
          ))}
        </ChonLoc>
        <ChevronDown size={13} className="dropdown-arrow" />
      </label>
    ) : tab === "da-thanh-ly" ? (
      <label className="header-dropdown select-dropdown">
        <ChonLoc value={nam} onChange={(e) => setNam(e.target.value)} aria-label={t("Năm")}>
          <option value="">{t("Mọi năm")}</option>
          {[0, 1, 2, 3].map((i) => (
            <option key={i} value={String(namHienTai - i)}>
              {t("Năm")} {namHienTai - i}
            </option>
          ))}
        </ChonLoc>
        <ChevronDown size={13} className="dropdown-arrow" />
      </label>
    ) : tab === "tieu-hao-nv" ? (
      <label className="header-dropdown select-dropdown">
        <ChonLoc value={kyTh} onChange={(e) => setKyTh(e.target.value)} aria-label={t("Kỳ báo cáo")}>
          {luaChonKy().map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </ChonLoc>
        <ChevronDown size={13} className="dropdown-arrow" />
      </label>
    ) : tab === "tieu-dung" ? (
      <label className="header-dropdown select-dropdown">
        <ChonLoc value={thangTd} onChange={(e) => setThangTd(e.target.value)} aria-label={t("Tháng")}>
          {Array.from({ length: 12 }, (_, i) => {
            const [y, m] = homNayVN().slice(0, 7).split("-").map(Number);
            const v = new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7);
            return (
              <option key={v} value={v}>
                {t("Tháng {x}", { x: `${v.slice(5)}/${v.slice(0, 4)}` })}
              </option>
            );
          })}
        </ChonLoc>
        <ChevronDown size={13} className="dropdown-arrow" />
      </label>
    ) : tab === "kiem-ke-chenh-lech" ? (
      <label className="header-dropdown select-dropdown">
        <ChonLoc value={dotId} onChange={(e) => setDotId(e.target.value)} aria-label={t("Đợt kiểm kê")}>
          <option value="">{t("Mọi đợt kiểm kê")}</option>
          {dots.map((o) => (
            <option key={o.id} value={o.id}>
              {o.ma_phieu ? `${o.ma_phieu} · ` : ""}
              {o.ten_dot}
            </option>
          ))}
        </ChonLoc>
        <ChevronDown size={13} className="dropdown-arrow" />
      </label>
    ) : null;

  useThanhTren(
    {
      tieuDe: subTabs.find((x) => x.key === tab)?.label ?? t("Báo cáo"),
      // v1.013: Tieu hao cap NV - 3 goc nhin thanh tab chu tren thanh tren (truoc o trong the bang)
      ...(tab === "tieu-hao-nv"
        ? {
            tabs: [
              { k: "bo-phan", l: t("Phòng ban") },
              { k: "nhan-vien", l: t("Nhân viên") },
              { k: "vat-tu", l: t("Vật tư") },
            ],
            tab: cheDoTh,
            onTab: (k: string) => setCheDoTh(k as CheDoTh),
          }
        : {}),
      sau: (
        <span className="tren-chon tren-ky">
          {tab !== "theo-cong-ty" && tab !== "tieu-dung" && <KhoFilter value={khoId} onChange={setKhoId} />}
          {locRieng}
        </span>
      ),
    },
    [tab, khoId, soNgay, nam, dotId, thangTd, kyTh, dots.length, cheDoTh],
  );
  const nvLink = (ma: string, ten: string) => navigate("tai-san", { nguoi_dang_giu: ma, ten });

  return (
    <div className="dashboard-container">
      {loi && <div className="alert alert-error">{loi}</div>}


      {!d && !loi && <div className="content-card task-empty">{t("Đang tải báo cáo…")}</div>}

      {/* ================================================================ TONG HOP */}
      {d?.tab === "tong-quan" &&
        (() => {
          const conQl = d.tq.theo_trang_thai.filter((r) => !["Da thanh ly", "Da tieu huy"].includes(r.trang_thai));
          const tongSl = conQl.reduce((s, r) => s + r.so_luong, 0);
          const tongGt = conQl.reduce((s, r) => s + r.gia_tri, 0);
          const dangDung = conQl.find((r) => r.trang_thai === "Dang cap phat");
          const hong = conQl.find((r) => r.trang_thai === "Hong");
          const choXl = d.tq.chuyen_kho_cho_kt + d.tq.xu_ly_ts_cho_kt;
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard
                  tone="cyan"
                  icon={<Package size={20} className="text-white" />}
                  watermark={<Package size={52} />}
                  label={t("Tài sản đang quản lý")}
                  value={fmtSo(tongSl)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{fmtGiaTriDong(tongGt)}</span></div>}
                  onClick={() => navigate("tai-san", khoId ? { kho_id: khoId } : {})}
                />
                <KpiCard
                  tone="blue-light"
                  icon={<Users size={20} className="text-white" />}
                  watermark={<Users size={52} />}
                  label={t("Đang cấp phát sử dụng")}
                  value={fmtSo(dangDung?.so_luong ?? 0)}
                  trend={
                    <div className="kpi-trend trend-up">
                      <span className="trend-bold">{tongSl ? fmtSo(((dangDung?.so_luong ?? 0) / tongSl) * 100, 1) : 0}%</span>
                      <span className="trend-sub">· {fmtGiaTri(dangDung?.gia_tri ?? 0)}</span>
                    </div>
                  }
                  subtext={hong ? t("{x} tài sản hỏng ({x2})", { x: fmtSo(hong.so_luong), x2: fmtGiaTri(hong.gia_tri) }) : t("Không có tài sản hỏng")}
                  onClick={() => navigate("tai-san", { trang_thai: "Dang cap phat" })}
                />
                <KpiCard
                  tone="purple"
                  icon={<Archive size={20} className="text-white" />}
                  watermark={<Archive size={52} />}
                  label={t("Tồn kho tiêu hao")}
                  value={fmtGiaTri(d.tq.tieu_hao.gia_tri)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(d.tq.tieu_hao.so_mat_hang)} {t("mặt hàng còn tồn")}</span></div>}
                  subtext={d.tq.tieu_hao.so_ton_am ? t("{x} cặp kho–vật tư tồn âm", { x: fmtSo(d.tq.tieu_hao.so_ton_am) }) : t("Không có tồn âm")}
                  onClick={() => navigate("cap-phat", { tab: "ton-kho", ...(khoId ? { kho_id: khoId } : {}) })}
                />
                <KpiCard
                  tone={choXl ? "yellow" : "blue"}
                  icon={<ClipboardList size={20} className="text-white" />}
                  watermark={<ClipboardList size={52} />}
                  label={t("Phiếu chờ kế toán duyệt")}
                  value={fmtSo(choXl)}
                  trend={
                    <div className="kpi-trend">
                      <span className="trend-sub">
                        {fmtSo(d.tq.chuyen_kho_cho_kt)} {t("nhập/chuyển kho ·")} {fmtSo(d.tq.xu_ly_ts_cho_kt)} {t("TSCĐ")}
                      </span>
                    </div>
                  }
                  subtext={t("{x} phiếu đang chuyển · {x2} đợt kiểm kê mở", { x: fmtSo(d.tq.phieu_dang_chuyen), x2: fmtSo(d.tq.dot_kiem_ke_dang_thuc_hien) })}
                  onClick={() => navigate("viec-can-lam")}
                />
              </div>

              <div className="luoi-bang">
                <div style={{ minWidth: 0 }}>
                  <BangDemo<TongQuan["theo_trang_thai"][number]>
                    id="bc-tq-trang-thai"
                    tieuDe={t("Tài sản theo trạng thái")}
                    cot={[
                      { k: "trang_thai", l: t("Trạng thái"), t: "set", v: (r) => TRANG_THAI_TS[r.trang_thai]?.label ?? r.trang_thai, r: (r) => <StatusBadge label={TRANG_THAI_TS[r.trang_thai]?.label ?? r.trang_thai} tone={TRANG_THAI_TS[r.trang_thai]?.tone ?? "neutral"} />, m: "title" },
                      { k: "so_luong", l: t("Số lượng"), t: "num", al: "r", m: "amt" },
                      { k: "ty_le", l: t("Tỷ lệ"), v: (r) => (tongSl ? Math.round((r.so_luong / tongSl) * 1000) / 10 : 0), r: (r) => <TyLe phan={r.so_luong} tong={tongSl} /> },
                      { k: "gia_tri", l: t("Nguyên giá"), t: "num", al: "r", r: (r) => fmtGiaTri(r.gia_tri), m: "meta" },
                    ]}
                    dong={d.tq.theo_trang_thai}
                    khoa={(r) => r.trang_thai}
                    bam={(r) => navigate("tai-san", { trang_thai: r.trang_thai, ...(khoId ? { kho_id: khoId } : {}) })}
                    trong={t("Không có tài sản trong phạm vi.")}
                    tenFile="Bao_cao_TS_theo_trang_thai"
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <BangDemo<TheoKhoRow>
                    id="bc-tq-kho"
                    lenTren={false}
                    tieuDe={t("Tài sản đang nằm tại kho")}
                    cot={[
                      { k: "ten_kho", l: t("Kho"), t: "text", m: "title" },
                      { k: "so_luong", l: t("Số TS"), t: "num", al: "r", m: "amt" },
                      { k: "so_hong", l: t("Hỏng"), t: "num", al: "r", r: (r) => <span className={r.so_hong ? "text-danger" : undefined}>{fmtSo(r.so_hong)}</span>, m: "meta" },
                      { k: "gia_tri", l: t("Nguyên giá"), t: "num", al: "r", r: (r) => fmtGiaTri(r.gia_tri), m: "meta" },
                    ]}
                    dong={d.kho}
                    bam={(r) => navigate("tai-san", { kho_id: String(r.id) })}
                    noq
                    trong={t("Không có tài sản nằm tại kho trong phạm vi.")}
                    tenFile="Bao_cao_TS_tai_kho"
                  />
                  <p className="chart-note">{t("Tài sản đang cấp phát cho nhân viên không tính vào kho - xem báo cáo “Theo nhân viên”.")}</p>
                </div>
              </div>
            </>
          );
        })()}

      {/* ================================================================ THEO NHAN VIEN */}
      {d?.tab === "theo-nhan-vien" &&
        (() => {
          const tongTs = d.rows.reduce((s, r) => s + r.so_luong_ccdc, 0);
          const tongGt = d.rows.reduce((s, r) => s + r.gia_tri, 0);
          const nghi = d.rows.filter((r) => !r.dang_lam_viec);
          const top = d.rows[0];
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard tone="cyan" icon={<Users size={20} className="text-white" />} watermark={<Users size={52} />} label={t("Nhân viên đang giữ tài sản")} value={fmtSo(d.rows.length)} />
                <KpiCard
                  tone="blue-light"
                  icon={<Package size={20} className="text-white" />}
                  watermark={<Package size={52} />}
                  label={t("Tài sản đang giữ")}
                  value={fmtSo(tongTs)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{fmtGiaTriDong(tongGt)}</span></div>}
                />
                <KpiCard
                  tone="purple"
                  icon={<BarChart2 size={20} className="text-white" />}
                  watermark={<BarChart2 size={52} />}
                  label={t("Giữ nhiều nhất")}
                  value={top ? fmtSo(top.so_luong_ccdc) : "0"}
                  trend={<div className="kpi-trend"><span className="trend-sub">{top?.ten_nv ?? "-"}</span></div>}
                  onClick={top ? () => navigate("tai-san", { nguoi_dang_giu: top.ma_nv, ten: top.ten_nv }) : undefined}
                />
                <KpiCard
                  tone={nghi.length ? "red" : "blue"}
                  icon={<AlertTriangle size={20} className="text-white" />}
                  watermark={<AlertTriangle size={52} />}
                  label={t("NV đã nghỉ còn giữ TS")}
                  value={fmtSo(nghi.length)}
                  tangLaXau
                  trend={
                    <div className={`kpi-trend ${nghi.length ? "trend-danger" : ""}`}>
                      <span className="trend-sub">{fmtSo(nghi.reduce((s, r) => s + r.so_luong_ccdc, 0))} {t("tài sản cần thu hồi")}</span>
                    </div>
                  }
                  onClick={nghi.length ? () => setLocNv((x) => ({ key: x.key + 1, F: { lam_viec: [t("Đã nghỉ")] } })) : undefined}
                />
              </div>
              <div>
                <BangDemo<TheoNhanVienRow>
                  key={locNv.key}
                  id="bc-theo-nhan-vien"
                  tieuDe={t("Tài sản theo nhân viên")}
                  cot={[
                    { k: "ma_nv", l: t("Mã NV"), t: "text", r: (r) => <MaCopy ma={r.ma_nv} />, m: "title" },
                    { k: "ten_nv", l: t("Họ tên"), t: "text", r: (r) => <span className="strong"><NvLink ma={r.ma_nv} ten={r.ten_nv} />{!r.dang_lam_viec && <StatusBadge label={t("Đã nghỉ")} tone="danger" />}</span>, x: (r) => r.ten_nv, m: "sub" },
                    { k: "bo_phan", l: t("Bộ phận"), t: "set", v: (r) => tS(r.bo_phan) || "", m: "sub" },
                    { k: "chuc_vu", l: t("Chức vụ"), t: "set", v: (r) => r.chuc_vu ?? "", xls: true },
                    { k: "lam_viec", l: t("Tình trạng"), t: "set", v: (r) => (r.dang_lam_viec ? t("Đang làm") : t("Đã nghỉ")), xls: true },
                    { k: "so_luong_ccdc", l: t("Số TS"), t: "num", al: "r", m: "amt" },
                    { k: "so_hong", l: t("Hỏng"), t: "num", al: "r", r: (r) => <span className={r.so_hong ? "text-danger" : undefined}>{fmtSo(r.so_hong)}</span>, m: "meta" },
                    { k: "gia_tri", l: t("Nguyên giá"), t: "num", al: "r", r: (r) => fmtGiaTri(r.gia_tri), m: "meta" },
                  ]}
                  dong={d.rows}
                  khoa={(r) => r.ma_nv}
                  bam={(r) => nvLink(r.ma_nv, r.ten_nv)}
                  locBanDau={locNv.F}
                  anMacDinh={["chuc_vu", "lam_viec"]}
                  soDongTrang={[20, 50, 100, 200]}
                  trong={t("Không có nhân viên nào đang giữ tài sản trong phạm vi.")}
                  tenFile="Bao_cao_TS_theo_nhan_vien"
                />
              </div>
            </>
          );
        })()}

      {/* ================================================================ TIEU HAO CAP CHO NHAN VIEN */}
      {d?.tab === "tieu-hao-nv" && <BaoCaoTieuHaoNv res={d.res} soThang={khoangKy(kyTh).soThang} cheDo={cheDoTh} onCheDo={setCheDoTh} />}

      {/* ================================================================ TIEU DUNG VAN PHONG */}
      {d?.tab === "tieu-dung" &&
        (() => {
          const tongGt = d.rows.reduce((s, r) => s + Number(r.gia_tri), 0);
          const theoKho = new Map<string, number>();
          for (const r of d.rows) theoKho.set(r.ten_kho, (theoKho.get(r.ten_kho) ?? 0) + Number(r.gia_tri));
          const top = [...theoKho.entries()].sort((a, b) => b[1] - a[1])[0];
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard tone="cyan" icon={<Building2 size={20} className="text-white" />} watermark={<Building2 size={52} />} label={t("Văn phòng có tiêu dùng")} value={fmtSo(theoKho.size)} />
                <KpiCard tone="blue-light" icon={<Package size={20} className="text-white" />} watermark={<Package size={52} />} label={t("Mặt hàng đã dùng")} value={fmtSo(new Set(d.rows.map((r) => r.vt_id)).size)} />
                <KpiCard tone="purple" icon={<Archive size={20} className="text-white" />} watermark={<Archive size={52} />} label={t("Giá trị tiêu dùng")} value={fmtGiaTri(tongGt)} />
                <KpiCard
                  tone="yellow"
                  icon={<BarChart2 size={20} className="text-white" />}
                  watermark={<BarChart2 size={52} />}
                  label={t("Văn phòng dùng nhiều nhất")}
                  value={top ? fmtGiaTri(top[1]) : "0"}
                  trend={<div className="kpi-trend"><span className="trend-sub">{top?.[0] ?? "-"}</span></div>}
                />
              </div>
              <div>
                <BangDemo<TieuDungRow>
                  id="bc-tieu-dung"
                  tieuDe={t("Vật tư đã xuất vào kho tiêu hao văn phòng")}
                  cot={[
                    { k: "ten_kho", l: t("Kho tiêu hao"), t: "set", m: "title" },
                    { k: "vt_id", l: t("Mã vật tư"), t: "text", r: (r) => <MaCopy ma={r.vt_id} />, m: "meta" },
                    { k: "ten_vt", l: t("Vật tư"), t: "text", m: "sub" },
                    { k: "ten_nhom", l: t("Nhóm"), t: "set", v: (r) => r.ten_nhom ?? "", m: "sub" },
                    { k: "so_luong", l: t("Số lượng"), t: "num", al: "r", v: (r) => Number(r.so_luong), r: (r) => <>{fmtSo(Number(r.so_luong), 2)} {r.don_vi_tinh ?? ""}</>, m: "meta" },
                    { k: "don_vi_tinh", l: t("ĐVT"), xls: true, v: (r) => r.don_vi_tinh ?? "" },
                    { k: "gia_tri", l: t("Giá trị"), t: "num", al: "r", v: (r) => Number(r.gia_tri), r: (r) => fmtGiaTri(Number(r.gia_tri)), m: "amt" },
                    { k: "so_phieu", l: t("Số phiếu"), t: "num", al: "r" },
                  ]}
                  dong={d.rows}
                  khoa={(r) => `${r.kho_id}-${r.vt_id}`}
                  anMacDinh={["don_vi_tinh"]}
                  soDongTrang={[20, 50, 100]}
                  chanCot={(rs) => ({ gia_tri: fmtGiaTri(rs.reduce((s, r) => s + Number(r.gia_tri), 0)) })}
                  trong={t("Chưa có xuất tiêu dùng trong tháng.")}
                  tenFile={`Tieu_dung_van_phong_${thangTd}`}
                />
              </div>
            </>
          );
        })()}

      {/* ================================================================ THEO CONG TY */}
      {d?.tab === "theo-cong-ty" &&
        (() => {
          const cong = (k: keyof TheoCongTyRow) => d.rows.reduce((s, r) => s + Number(r[k] ?? 0), 0);
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard tone="cyan" icon={<Building2 size={20} className="text-white" />} watermark={<Building2 size={52} />} label={t("Công ty")} value={fmtSo(d.rows.length)} />
                <KpiCard
                  tone="blue-light"
                  icon={<Package size={20} className="text-white" />}
                  watermark={<Package size={52} />}
                  label={t("Tài sản đang quản lý")}
                  value={fmtSo(cong("so_ts"))}
                  trend={<div className="kpi-trend"><span className="trend-sub">{fmtGiaTriDong(cong("gt_ts"))}</span></div>}
                />
                <KpiCard tone="purple" icon={<Archive size={20} className="text-white" />} watermark={<Archive size={52} />} label={t("Tồn tiêu hao")} value={fmtGiaTri(cong("gt_tieu_hao"))} />
                <KpiCard
                  tone={cong("cho_kt") ? "yellow" : "blue"}
                  icon={<ShieldCheck size={20} className="text-white" />}
                  watermark={<ShieldCheck size={52} />}
                  label={t("Phiếu chờ KT duyệt")}
                  value={fmtSo(cong("cho_kt"))}
                />
              </div>
              <div>
                <BangDemo<TheoCongTyRow>
                  id="bc-theo-cong-ty"
                  tieuDe={t("So sánh theo công ty")}
                  cot={[
                    { k: "ma", l: t("Công ty"), t: "text", v: (r) => `${r.ma} ${r.ten}`, x: (r) => r.ma, r: (r) => <div className="cell-stack"><span className="strong">{r.ma}</span><span className="small text-secondary">{r.ten}</span></div>, m: "title" },
                    { k: "so_kho", l: t("Số kho"), t: "num", al: "r" },
                    { k: "so_nv", l: t("Số NV"), t: "num", al: "r" },
                    { k: "so_ts", l: t("Số TS"), t: "num", al: "r", m: "amt" },
                    { k: "gt_ts", l: t("Nguyên giá"), t: "num", al: "r", r: (r) => fmtGiaTri(r.gt_ts), m: "meta" },
                    { k: "ts_trong_kho", l: t("Trong kho"), t: "num", al: "r" },
                    { k: "ts_dang_dung", l: t("Đang cấp phát"), t: "num", al: "r" },
                    { k: "ts_hong", l: t("Hỏng"), t: "num", al: "r", r: (r) => <span className={r.ts_hong ? "text-red" : ""}>{fmtSo(r.ts_hong)}</span> },
                    { k: "gt_tieu_hao", l: t("Tồn tiêu hao"), t: "num", al: "r", r: (r) => fmtGiaTri(r.gt_tieu_hao), m: "meta" },
                    { k: "ton_am", l: t("Tồn âm"), t: "num", al: "r", r: (r) => <span className={r.ton_am ? "text-red" : ""}>{fmtSo(r.ton_am)}</span> },
                    { k: "cho_kt", l: t("Chờ KT duyệt"), t: "num", al: "r", r: (r) => (r.cho_kt ? <StatusBadge label={fmtSo(r.cho_kt)} tone="warning" /> : "0"), m: "badge" },
                  ]}
                  dong={d.rows}
                  bam={(r) => setCongTy(String(r.id))}
                  chanCot={(rs) => {
                    const c = (k: keyof TheoCongTyRow) => rs.reduce((s, r) => s + Number(r[k] ?? 0), 0);
                    return { so_kho: fmtSo(c("so_kho")), so_nv: fmtSo(c("so_nv")), so_ts: fmtSo(c("so_ts")), gt_ts: fmtGiaTri(c("gt_ts")), ts_trong_kho: fmtSo(c("ts_trong_kho")), ts_dang_dung: fmtSo(c("ts_dang_dung")), ts_hong: fmtSo(c("ts_hong")), gt_tieu_hao: fmtGiaTri(c("gt_tieu_hao")), ton_am: fmtSo(c("ton_am")), cho_kt: fmtSo(c("cho_kt")) };
                  }}
                  trong={t("Không có dữ liệu.")}
                  tenFile="Bao_cao_theo_cong_ty"
                />
                <p className="chart-note">{t("Bấm 1 công ty để xem riêng số liệu công ty đó")}</p>
              </div>
            </>
          );
        })()}

      {/* ================================================================ THEO BO PHAN */}
      {d?.tab === "theo-bo-phan" &&
        (() => {
          const tongTs = d.rows.reduce((s, r) => s + r.so_luong_ccdc, 0);
          const tongGt = d.rows.reduce((s, r) => s + r.gia_tri, 0);
          const top = d.rows[0];
          const chuaRo = d.rows.find((r) => r.bo_phan === "Chưa rõ bộ phận");
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard tone="cyan" icon={<Building2 size={20} className="text-white" />} watermark={<Building2 size={52} />} label={t("Bộ phận đang giữ tài sản")} value={fmtSo(d.rows.length)} />
                <KpiCard
                  tone="blue-light"
                  icon={<Package size={20} className="text-white" />}
                  watermark={<Package size={52} />}
                  label={t("Tài sản đang cấp phát")}
                  value={fmtSo(tongTs)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{fmtGiaTriDong(tongGt)}</span></div>}
                />
                <KpiCard
                  tone="purple"
                  icon={<BarChart2 size={20} className="text-white" />}
                  watermark={<BarChart2 size={52} />}
                  label={t("Bộ phận nhiều nhất")}
                  value={top ? fmtSo(top.so_luong_ccdc) : "0"}
                  trend={<div className="kpi-trend"><span className="trend-sub">{tS(top?.bo_phan) || "-"}</span></div>}
                />
                <KpiCard
                  tone={chuaRo ? "yellow" : "blue"}
                  icon={<AlertTriangle size={20} className="text-white" />}
                  watermark={<AlertTriangle size={52} />}
                  label={t("TS của NV chưa rõ bộ phận")}
                  value={fmtSo(chuaRo?.so_luong_ccdc ?? 0)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{chuaRo ? t("{x} NV chưa có bộ phận (đồng bộ ETX)", { x: fmtSo(chuaRo.so_nhan_vien) }) : t("Dữ liệu bộ phận đầy đủ")}</span></div>}
                />
              </div>
              <div>
                <BangDemo<TheoBoPhanRow>
                  id="bc-theo-bo-phan"
                  tieuDe={t("Tài sản theo bộ phận")}
                  cot={[
                    { k: "bo_phan", l: t("Bộ phận"), t: "text", v: (r) => tS(r.bo_phan), m: "title" },
                    { k: "so_nhan_vien", l: t("Số NV"), t: "num", al: "r", m: "meta" },
                    { k: "so_luong_ccdc", l: t("Số TS"), t: "num", al: "r", m: "amt" },
                    { k: "ty_le", l: t("Tỷ lệ"), v: (r) => (tongTs ? Math.round((r.so_luong_ccdc / tongTs) * 1000) / 10 : 0), r: (r) => <TyLe phan={r.so_luong_ccdc} tong={tongTs} /> },
                    { k: "gia_tri", l: t("Nguyên giá"), t: "num", al: "r", r: (r) => fmtGiaTri(r.gia_tri), m: "meta" },
                  ]}
                  dong={d.rows}
                  khoa={(r) => r.bo_phan}
                  bam={(r) => navigate("bao-cao", { tab: "theo-nhan-vien", ...(r.bo_phan === "Chưa rõ bộ phận" ? {} : { bo_phan: tS(r.bo_phan) }) })}
                  soDongTrang={[20, 50, 100]}
                  trong={t("Không có dữ liệu.")}
                  tenFile="Bao_cao_theo_bo_phan"
                />
              </div>
            </>
          );
        })()}

      {/* ================================================================ SAP HET BAO HANH */}
      {d?.tab === "sap-het-bao-hanh" &&
        (() => {
          const tk = d.res.thong_ke;
          const gap7 = d.res.rows.filter((r) => r.con_lai <= 7).length;
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard
                  tone={d.res.rows.length ? "yellow" : "cyan"}
                  icon={<ShieldCheck size={20} className="text-white" />}
                  watermark={<ShieldCheck size={52} />}
                  label={t("Hết bảo hành trong {so_ngay} ngày", { so_ngay: d.res.so_ngay })}
                  value={fmtSo(d.res.rows.length)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(gap7)} {t("tài sản còn ≤ 7 ngày")}</span></div>}
                />
                <KpiCard
                  tone={tk.da_het ? "red" : "blue-light"}
                  icon={<AlertTriangle size={20} className="text-white" />}
                  watermark={<AlertTriangle size={52} />}
                  label={t("Đã hết hạn bảo hành")}
                  value={fmtSo(tk.da_het)}
                  tangLaXau
                />
                <KpiCard
                  tone="blue"
                  icon={<Package size={20} className="text-white" />}
                  watermark={<Package size={52} />}
                  label={t("TS có dữ liệu bảo hành")}
                  value={`${fmtSo(tk.co_han)}/${fmtSo(tk.tong)}`}
                  trend={
                    <div className="kpi-trend">
                      <span className="trend-bold">{tk.tong ? fmtSo((tk.co_han / tk.tong) * 100, 1) : 0}%</span>
                      <span className="trend-sub">{t("tài sản đang quản lý")}</span>
                    </div>
                  }
                />
                <KpiCard
                  tone={tk.tong - tk.co_han ? "purple" : "blue"}
                  icon={<ClipboardList size={20} className="text-white" />}
                  watermark={<ClipboardList size={52} />}
                  label={t("Chưa nhập hạn bảo hành")}
                  value={fmtSo(tk.tong - tk.co_han)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{t("Cập nhật ở Danh mục tài sản")}</span></div>}
                  onClick={() => navigate("tai-san")}
                />
              </div>
              <div>
                <BangDemo<BaoHanhRow>
                  id="bc-sap-het-bao-hanh"
                  tieuDe={t("Tài sản sắp hết bảo hành")}
                  cot={[
                    { k: "id", l: t("Mã tài sản"), t: "text", r: (r) => <MaCopy ma={r.id} onMo={() => moTaiSan(r.id)} />, m: "title" },
                    { k: "ten_ccdc", l: t("Tên tài sản"), t: "text", m: "sub" },
                    { k: "han_bao_hanh", l: t("Hạn bảo hành"), t: "date", m: "meta" },
                    { k: "con_lai", l: t("Còn lại"), t: "num", al: "r", r: (r) => <span className={r.con_lai <= 7 ? "text-danger strong" : undefined}>{fmtSo(r.con_lai)} {t("ngày")}</span>, m: "amt" },
                    { k: "nha_cung_cap", l: t("Nhà cung cấp"), t: "set", v: (r) => r.nha_cung_cap ?? "", m: "meta" },
                    { k: "nguoi_kho", l: t("Người giữ / kho"), t: "set", v: (r) => r.nguoi_dang_giu_ten ?? r.ten_kho ?? "", m: "sub" },
                    { k: "nguyen_gia", l: t("Nguyên giá"), t: "num", al: "r", v: (r) => r.nguyen_gia ?? 0, xls: true },
                  ]}
                  dong={d.res.rows}
                  bam={(r) => moTaiSan(r.id)}
                  anMacDinh={["nguyen_gia"]}
                  soDongTrang={[20, 50, 100]}
                  trong={tk.co_han === 0 ? t("Chưa có tài sản nào được nhập hạn bảo hành - báo cáo sẽ có số liệu khi cập nhật hạn bảo hành trong Danh mục tài sản.") : t("Không có tài sản nào hết bảo hành trong {so_ngay} ngày tới.", { so_ngay: d.res.so_ngay })}
                  tenFile={`Sap_het_bao_hanh_${soNgay}_ngay`}
                />
              </div>
            </>
          );
        })()}

      {/* ================================================================ CHENH LECH KIEM KE */}
      {d?.tab === "kiem-ke-chenh-lech" &&
        (() => {
          const dem = (k: string) => d.rows.filter((r) => r.tinh_trang_thuc_te === k);
          const thieu = dem("Thieu");
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard
                  tone={d.rows.length ? "red" : "cyan"}
                  icon={<AlertTriangle size={20} className="text-white" />}
                  watermark={<AlertTriangle size={52} />}
                  label={t("Tổng chênh lệch")}
                  value={fmtSo(d.rows.length)}
                  tangLaXau
                  trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(new Set(d.rows.map((r) => r.dot_kiem_ke_id)).size)} {t("đợt kiểm kê")}</span></div>}
                  onClick={() => navigate("kiem-ke")}
                />
                <KpiCard
                  tone={thieu.length ? "yellow" : "blue-light"}
                  icon={<Package size={20} className="text-white" />}
                  watermark={<Package size={52} />}
                  label={t("Thiếu (không tìm thấy)")}
                  value={fmtSo(thieu.length)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{t("Nguyên giá")} {fmtGiaTri(thieu.reduce((s, r) => s + (r.nguyen_gia ?? 0), 0))}</span></div>}
                />
                <KpiCard
                  tone="purple"
                  icon={<Trash2 size={20} className="text-white" />}
                  watermark={<Trash2 size={52} />}
                  label={t("Phát hiện hỏng")}
                  value={fmtSo(dem("Hong").length)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{t("Cần lập phiếu báo hỏng")}</span></div>}
                />
                <KpiCard
                  tone="blue"
                  icon={<Users size={20} className="text-white" />}
                  watermark={<Users size={52} />}
                  label={t("Sai người giữ / thừa")}
                  value={fmtSo(dem("Sai nguoi giu").length + dem("Thua").length)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{t("Điều chỉnh qua phiếu điều chuyển")}</span></div>}
                  onClick={() => navigate("giao-nhan")}
                />
              </div>
              <div>
                <BangDemo<ChenhLechRow>
                  id="bc-chenh-lech-kiem-ke"
                  tieuDe={t("Chênh lệch kiểm kê")}
                  cot={[
                    { k: "dot", l: t("Đợt"), t: "set", v: (r) => r.ma_dot ?? r.ten_dot, m: "meta" },
                    { k: "ccdc_id", l: t("Mã tài sản"), t: "text", r: (r) => <MaCopy ma={r.ccdc_id} onMo={() => moTaiSan(r.ccdc_id)} />, m: "title" },
                    { k: "ten_ccdc", l: t("Tên tài sản"), t: "text", m: "sub" },
                    { k: "he_thong", l: t("Hệ thống ghi nhận"), t: "set", v: (r) => r.he_thong_nguoi_giu_ten ?? r.he_thong_kho ?? "", m: "sub" },
                    { k: "thuc_te", l: t("Thực tế"), t: "set", v: (r) => TINH_TRANG_KIEM_KE[r.tinh_trang_thuc_te]?.label ?? r.tinh_trang_thuc_te, r: (r) => { const tt = TINH_TRANG_KIEM_KE[r.tinh_trang_thuc_te]; return <StatusBadge label={tt?.label ?? r.tinh_trang_thuc_te} tone={tt?.tone ?? "neutral"} />; }, m: "badge" },
                    { k: "nguoi_thuc_te", l: t("Người giữ thực tế / ghi chú"), t: "text", v: (r) => `${r.nguoi_dang_giu_thuc_te_ten ?? ""} ${r.ghi_chu ?? ""}`, r: (r) => <div className="cell-stack"><span>{r.nguoi_dang_giu_thuc_te_ten ?? "-"}</span>{r.ghi_chu && <span className="small text-secondary">{r.ghi_chu}</span>}</div> },
                    { k: "nguyen_gia", l: t("Nguyên giá"), t: "num", al: "r", v: (r) => r.nguyen_gia ?? 0, xls: true },
                    { k: "kiem_ke_luc", l: t("Thời điểm"), t: "date", v: (r) => r.kiem_ke_luc?.slice(0, 10), r: (r) => fmtNgayGio(r.kiem_ke_luc), x: (r) => r.kiem_ke_luc, m: "meta" },
                  ]}
                  dong={d.rows}
                  bam={(r) => moTaiSan(r.ccdc_id)}
                  anMacDinh={["nguyen_gia"]}
                  soDongTrang={[20, 50, 100]}
                  trong={t("Không có chênh lệch nào được ghi nhận.")}
                  tenFile="Chenh_lech_kiem_ke"
                />
              </div>
            </>
          );
        })()}

      {/* ================================================================ DA THANH LY / TIEU HUY */}
      {d?.tab === "da-thanh-ly" &&
        (() => {
          const soTs = d.rows.reduce((s, r) => s + r.so_luong_ccdc, 0);
          const ng = d.rows.reduce((s, r) => s + r.nguyen_gia, 0);
          const thuHoi = d.rows.reduce((s, r) => s + (r.gia_tri_thu_hoi ?? 0), 0);
          return (
            <>
              <div className="kpi-grid kpi-grid-4">
                <KpiCard
                  tone="cyan"
                  icon={<ClipboardList size={20} className="text-white" />}
                  watermark={<ClipboardList size={52} />}
                  label={t("Phiếu đã hoàn tất")}
                  value={fmtSo(d.rows.length)}
                  trend={
                    <div className="kpi-trend">
                      <span className="trend-sub">
                        {fmtSo(d.rows.filter((r) => r.loai === "Thanh ly").length)} {t("thanh lý ·")} {fmtSo(d.rows.filter((r) => r.loai === "Tieu huy").length)} {t("tiêu hủy")}
                      </span>
                    </div>
                  }
                  onClick={() => navigate("thanh-ly")}
                />
                <KpiCard tone="blue-light" icon={<Package size={20} className="text-white" />} watermark={<Package size={52} />} label={t("Tài sản đã xử lý")} value={fmtSo(soTs)} />
                <KpiCard
                  tone="purple"
                  icon={<Trash2 size={20} className="text-white" />}
                  watermark={<Trash2 size={52} />}
                  label={t("Nguyên giá đã ghi giảm")}
                  value={fmtGiaTri(ng)}
                />
                <KpiCard
                  tone="blue"
                  icon={<BarChart2 size={20} className="text-white" />}
                  watermark={<BarChart2 size={52} />}
                  label={t("Giá trị thu hồi")}
                  value={fmtGiaTri(thuHoi)}
                  trend={<div className="kpi-trend"><span className="trend-sub">{ng ? t("{x}% nguyên giá", { x: fmtSo((thuHoi / ng) * 100, 1) }) : t("Chưa có phát sinh")}</span></div>}
                />
              </div>
              <div>
                <BangDemo<DaThanhLyRow>
                  id="bc-da-thanh-ly"
                  tieuDe={t("Tài sản đã thanh lý / tiêu hủy")}
                  cot={[
                    { k: "ma_phieu", l: t("Mã phiếu"), t: "text", v: (r) => r.ma_phieu ?? r.id, r: (r) => <MaCopy ma={r.ma_phieu ?? r.id.slice(0, 8)} onMo={() => moPhieu("xu_ly", r.id)} />, m: "title" },
                    { k: "loai", l: t("Hình thức"), t: "set", v: (r) => (r.loai === "Tieu huy" ? t("Tiêu hủy") : t("Thanh lý")), r: (r) => <StatusBadge label={r.loai === "Tieu huy" ? t("Tiêu hủy") : t("Thanh lý")} tone={r.loai === "Tieu huy" ? "danger" : "warning"} />, m: "badge" },
                    { k: "tom_tat", l: t("Tài sản"), t: "text", v: (r) => `${fmtSo(r.so_luong_ccdc)} TS: ${r.tom_tat ?? "-"}`, m: "sub" },
                    { k: "ly_do", l: t("Lý do"), t: "text", v: (r) => r.ly_do ?? "", r: (r) => <span className="small text-secondary">{r.ly_do ?? "-"}</span> },
                    { k: "ngay_de_xuat", l: t("Ngày đề xuất"), t: "date", v: (r) => r.ngay_de_xuat?.slice(0, 10), m: "meta" },
                    { k: "nguoi_de_xuat", l: t("Người đề xuất"), t: "set", v: (r) => r.nguoi_de_xuat_ten ?? r.nguoi_de_xuat, xls: true },
                    { k: "nguyen_gia", l: t("Nguyên giá"), t: "num", al: "r", r: (r) => fmtGiaTri(r.nguyen_gia), m: "amt" },
                    { k: "gia_tri_thu_hoi", l: t("Thu hồi"), t: "num", al: "r", v: (r) => r.gia_tri_thu_hoi ?? 0, r: (r) => (r.gia_tri_thu_hoi != null ? fmtGiaTri(r.gia_tri_thu_hoi) : "-"), m: "meta" },
                  ]}
                  dong={d.rows}
                  bam={(r) => moPhieu("xu_ly", r.id)}
                  anMacDinh={["nguoi_de_xuat"]}
                  soDongTrang={[20, 50, 100]}
                  chanCot={(rs) => ({ nguyen_gia: fmtGiaTri(rs.reduce((s, r) => s + r.nguyen_gia, 0)), gia_tri_thu_hoi: fmtGiaTri(rs.reduce((s, r) => s + (r.gia_tri_thu_hoi ?? 0), 0)) })}
                  trong={t("Chưa có tài sản nào đã thanh lý / tiêu hủy") + (nam ? t(" trong năm {nam}", { nam }) : "") + "."}
                  tenFile={`Da_thanh_ly_${nam || "moi_nam"}`}
                />
              </div>
            </>
          );
        })()}
      <ThanhViec
        buoc={subTabs.find((x) => x.key === tab)?.label ?? t("Báo cáo")}
        vaiTro={t("Admin · Kế toán · HCNS")}
        moTa={t("Lọc / sắp xếp trên tiêu đề cột; Excel trên thanh trên xuất mọi cột đúng các dòng đang lọc")}
        chinh={{ label: <><Download size={14} /> {t("Xuất Excel báo cáo")} ›</>, onClick: xuatExcel, tat: !d }}
        phu={[{ label: t("Báo cáo email định kỳ"), onClick: () => navigate("bao-cao-email") }]}
      />
    </div>
  );
}
