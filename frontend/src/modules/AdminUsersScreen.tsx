import { t } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, ChevronDown, HardDrive, Lock, Search, ShieldCheck, UserCheck, UserPlus, UserX } from "lucide-react";
import { api } from "../api/client";
import type { TrangThaiDuyet, VaiTro } from "../types";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { FilterTabs } from "../components/FilterTabs";
import { StatusBadge } from "../components/StatusBadge";
import { fmtNgayGio, fmtSo } from "../lib/format";
import { fmtKichThuoc } from "../lib/dinhKem";
import { useNav } from "../lib/navigation";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { tenVaiTro, thongBaoLoi, VAI_TRO } from "../lib/nhan";
import { BangDemo, type CotBang } from "../gd/Bang";
import { useThanhTren } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import { ChonLoc } from "../components/ChonLoc";

interface UserRow {
  email: string;
  ten: string | null;
  vai_tro: VaiTro | null;
  trang_thai_duyet: TrangThaiDuyet;
  bi_khoa: boolean;
  xem_ton?: number;
  created_at: string;
  anh_dai_dien: string | null;
  ma_nv: string | null;
  ten_nv: string | null;
  bo_phan: string | null;
  kho_thu_kho: string | null;
  cong_ty_nv: number | null;
  cong_ty_gan: number[];
}
interface CongTyRow {
  id: number;
  ma: string;
  ten: string;
  bat_tat: number;
  mac_dinh: number;
}
type Tab = "cho-duyet" | "da-duyet" | "tu-choi" | "bi-khoa" | "tat-ca";
interface ThayDoi {
  user: UserRow;
  body: { trang_thai_duyet?: TrangThaiDuyet; vai_tro?: VaiTro | null; bi_khoa?: boolean; xem_ton?: boolean };
  moTa: string;
}

const TRANG_THAI_LABEL: Record<TrangThaiDuyet, { label: string; tone: "warning" | "success" | "danger" }> = {
  "Cho duyet": { label: t("Chờ duyệt"), tone: "warning" },
  "Da duyet": { label: t("Đã duyệt"), tone: "success" },
  "Tu choi": { label: t("Từ chối"), tone: "danger" },
};
const MO_TA_VAI_TRO: Record<string, string> = {
  "": t("Xem tài sản của mình, xác nhận nhận hàng, báo hỏng"),
  "Quan ly": t("Quản lý nhóm cấp dưới + kho quản lý của mình"),
  HCNS: t("Danh mục, kho, lập nhập mua, đề xuất xử lý tài sản"),
  "Ke toan": t("Duyệt nhập mua / báo hỏng / thanh lý / tiêu hủy"),
  Admin: t("Toàn quyền, phân quyền tài khoản"),
};

function chuDau(s: string) {
  // Chi lay tu bat dau bang chu cai (bo "(local", "-", so...) - tranh chu dau kieu "(B".
  const tu = s.replace(/@.*/, "").split(/[\s._-]+/).filter((w) => /^\p{L}/u.test(w));
  return tu.slice(-2).map((w) => w[0].toUpperCase()).join("") || "?";
}

// Tai khoan & phan quyen (Admin): duyet / tu choi tai khoan dang nhap Google lan dau, phan vai tro,
// khoa / mo khoa. Moi thay doi quyen deu qua hop xac nhan. Tai khoan BOOTSTRAP_ADMIN server tu chan.
export function AdminUsersScreen() {
  const { navigate } = useNav();
  const [rows, setRows] = useState<UserRow[] | null>(null);
  const [tab, setTab] = useState<Tab>("cho-duyet");

  const [thayDoi, setThayDoi] = useState<ThayDoi | null>(null);
  const [busy, setBusy] = useState(false);
  const [loiModal, setLoiModal] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);
  // Da phap nhan: cong ty duoc xem = cong ty cua ho so NV (mac nhien) + cong ty gan them (user_cong_ty).
  const [congTys, setCongTys] = useState<CongTyRow[]>([]);
  const [ganCt, setGanCt] = useState<{ user: UserRow; chon: number[] } | null>(null);
  const maCt = (id: number) => congTys.find((c) => c.id === id)?.ma ?? String(id);

  const load = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    try {
      const [res, ct] = await Promise.all([api.get<{ rows: UserRow[] }>("/admin/users?tab=tat-ca"), api.get<{ rows: CongTyRow[] }>("/cong-ty")]);
      setRows(res.rows);
      setCongTys(ct.rows);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được danh sách tài khoản.")));
      setRows([]);
    } finally {
      setDangTai(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useKhiThayDoi(load);

  const r0 = rows ?? [];
  const dem = {
    "cho-duyet": r0.filter((u) => u.trang_thai_duyet === "Cho duyet").length,
    "da-duyet": r0.filter((u) => u.trang_thai_duyet === "Da duyet" && !u.bi_khoa).length,
    "tu-choi": r0.filter((u) => u.trang_thai_duyet === "Tu choi").length,
    "bi-khoa": r0.filter((u) => u.bi_khoa).length,
    "tat-ca": r0.length,
  };
  const chuaLienKet = r0.filter((u) => u.trang_thai_duyet === "Da duyet" && !u.ma_nv && !u.email.endsWith("@he-thong.local")).length;

  const ds = useMemo(() => {
    return r0.filter((u) => {
      if (tab === "cho-duyet" && u.trang_thai_duyet !== "Cho duyet") return false;
      if (tab === "da-duyet" && (u.trang_thai_duyet !== "Da duyet" || u.bi_khoa)) return false;
      if (tab === "tu-choi" && u.trang_thai_duyet !== "Tu choi") return false;
      if (tab === "bi-khoa" && !u.bi_khoa) return false;
      return true;
    });
  }, [r0, tab]);

  async function apDung() {
    if (!thayDoi) return;
    setBusy(true);
    setLoiModal(null);
    try {
      await api.patch(`/admin/users/${encodeURIComponent(thayDoi.user.email)}`, thayDoi.body);
      setMsg(`${thayDoi.moTa} - ${thayDoi.user.email}.`);
      setThayDoi(null);
      baoThayDoi();
      await load();
    } catch (e) {
      const code = (e as { code?: string })?.code;
      setLoiModal(code === "CANNOT_MODIFY_BOOTSTRAP_ADMIN" ? t("Không thể sửa tài khoản quản trị gốc của hệ thống.") : thongBaoLoi(e));
    } finally {
      setBusy(false);
    }
  }

  const hoi = (user: UserRow, body: ThayDoi["body"], moTa: string) => {
    setLoiModal(null);
    setThayDoi({ user, body, moTa });
  };

  // v1.012: nhom trang thai -> tab thanh tren; vai tro / tim -> loc tren tieu de cot (bang dung chung).
  useThanhTren(
    {
      tieuDe: t("Tài khoản & phân quyền"),
      tabs: [
        { k: "cho-duyet", l: t("Chờ duyệt"), c: dem["cho-duyet"], red: dem["cho-duyet"] > 0 },
        { k: "da-duyet", l: t("Đang hoạt động"), c: dem["da-duyet"] },
        { k: "bi-khoa", l: t("Bị khoá"), c: dem["bi-khoa"] },
        { k: "tu-choi", l: t("Từ chối"), c: dem["tu-choi"] },
        { k: "tat-ca", l: t("Tất cả"), c: dem["tat-ca"] },
      ],
      tab,
      onTab: (k) => setTab(k as Tab),
    },
    [tab, dem["cho-duyet"], dem["da-duyet"], dem["bi-khoa"], dem["tu-choi"], dem["tat-ca"]],
  );
  const cot: CotBang<UserRow>[] = [
    {
      k: "tai_khoan", l: t("Tài khoản"), t: "text", v: (u) => `${u.ten ?? ""} ${u.email}`, x: (u) => u.email, m: "title",
      r: (u) => (
        <div className="icon-text">
          {u.anh_dai_dien ? <img className="avatar-chu" src={u.anh_dai_dien} alt="" referrerPolicy="no-referrer" /> : <span className="avatar-chu">{chuDau(u.ten || u.email)}</span>}
          <div className="cell-stack">
            <span className="strong">{u.ten || "-"}</span>
            <span className="small text-secondary">{u.email} {t("· tạo")} {fmtNgayGio(u.created_at).slice(0, 10)}</span>
          </div>
        </div>
      ),
    },
    { k: "ten", l: t("Tên"), xls: true, v: (u) => u.ten ?? "" },
    {
      k: "ho_so", l: t("Hồ sơ nhân viên"), t: "text", v: (u) => (u.ma_nv ? `${u.ten_nv ?? ""} ${u.ma_nv}` : t("Chưa liên kết")), m: "sub",
      r: (u) => (u.ma_nv ? <div className="cell-stack"><span>{u.ten_nv}</span><span className="small text-secondary">{u.ma_nv}{u.bo_phan ? ` · ${u.bo_phan}` : ""}</span></div> : <span className="muted">{t("Chưa liên kết")}</span>),
    },
    {
      k: "vai_tro", l: t("Vai trò"), t: "set", v: (u) => tenVaiTro(u.vai_tro), m: "badge",
      r: (u) => {
        const daDuyet = u.trang_thai_duyet === "Da duyet";
        return (
          <>
            {daDuyet ? (
              <ChonLoc value={u.vai_tro ?? ""} aria-label={t("Vai trò")} title={MO_TA_VAI_TRO[u.vai_tro ?? ""]}
                onChange={(e) => { const v = (e.target.value || null) as VaiTro | null; hoi(u, { vai_tro: v }, t("Đổi vai trò thành {x}", { x: tenVaiTro(v) })); }}>
                <option value="">{t("Nhân viên")}</option>
                {Object.entries(VAI_TRO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </ChonLoc>
            ) : tenVaiTro(u.vai_tro)}
            {daDuyet && !["Admin", "Ke toan", "HCNS"].includes(u.vai_tro ?? "") && (
              <label className="check-label small" style={{ marginTop: 5 }} title={t("Chỉ xem tồn kho tiêu hao mọi kho, Kho & tồn và danh mục tài sản của công ty - không thêm quyền lập / duyệt phiếu")}>
                <input type="checkbox" checked={!!u.xem_ton} onChange={() => hoi(u, { xem_ton: !u.xem_ton }, u.xem_ton ? t("Bỏ quyền xem tồn kho toàn công ty") : t("Cấp quyền xem tồn kho toàn công ty"))} />
                {t("Xem tồn kho toàn công ty")}
              </label>
            )}
          </>
        );
      },
    },
    { k: "kho_thu_kho", l: t("Thủ kho"), t: "text", v: (u) => u.kho_thu_kho ?? "", r: (u) => <span className="text-secondary small">{u.kho_thu_kho ?? "-"}</span>, m: "meta" },
    {
      k: "cong_ty", l: t("Công ty"), t: "set", m: "meta",
      v: (u) => (u.vai_tro === "Admin" ? t("Tất cả") : [...new Set([...(u.cong_ty_nv != null ? [u.cong_ty_nv] : []), ...u.cong_ty_gan])].map(maCt)),
      r: (u) => (u.vai_tro === "Admin" ? <span className="muted">{t("Tất cả")}</span> : (
        <button className="btn btn-outline btn-sm" title={t("Công ty được xem: công ty của hồ sơ nhân viên + công ty gán thêm")} disabled={u.trang_thai_duyet !== "Da duyet"}
          onClick={() => { setLoiModal(null); const macDinh = congTys.find((c) => c.mac_dinh)?.id; setGanCt({ user: u, chon: u.cong_ty_gan.length || u.cong_ty_nv != null || macDinh == null ? u.cong_ty_gan : [macDinh] }); }}>
          <Building2 size={12} /> {[...new Set([...(u.cong_ty_nv != null ? [u.cong_ty_nv] : []), ...u.cong_ty_gan])].map(maCt).join(" + ") || (congTys.find((c) => c.mac_dinh)?.ma ?? "-")}
        </button>
      )),
    },
    {
      k: "trang_thai", l: t("Trạng thái"), t: "set", v: (u) => [TRANG_THAI_LABEL[u.trang_thai_duyet].label, ...(u.bi_khoa ? [t("Đã khoá")] : [])], m: "badge",
      r: (u) => <div className="cell-stack" style={{ alignItems: "center" }}><StatusBadge label={TRANG_THAI_LABEL[u.trang_thai_duyet].label} tone={TRANG_THAI_LABEL[u.trang_thai_duyet].tone} />{u.bi_khoa && <StatusBadge label={t("Đã khoá")} tone="danger" />}</div>,
    },
    { k: "created_at", l: t("Ngày tạo"), t: "date", v: (u) => u.created_at?.slice(0, 10), xls: true },
    {
      k: "tac", l: "",
      r: (u) => {
        const daDuyet = u.trang_thai_duyet === "Da duyet";
        return (
          <div className="row-actions">
            {!daDuyet && <button className="btn btn-primary btn-sm" onClick={() => hoi(u, { trang_thai_duyet: "Da duyet" }, t("Duyệt tài khoản"))}>{t("Duyệt")}</button>}
            {u.trang_thai_duyet === "Cho duyet" && <button className="btn btn-outline btn-sm danger-outline" onClick={() => hoi(u, { trang_thai_duyet: "Tu choi" }, t("Từ chối tài khoản"))}>{t("Từ chối")}</button>}
            {daDuyet && <button className={`btn btn-outline btn-sm${u.bi_khoa ? "" : " danger-outline"}`} onClick={() => hoi(u, { bi_khoa: !u.bi_khoa }, u.bi_khoa ? t("Mở khoá tài khoản") : t("Khoá tài khoản"))}>{u.bi_khoa ? t("Mở khoá") : t("Khoá")}</button>}
          </div>
        );
      },
    },
  ];

  return (
    <div className="dashboard-container">
      {loi && <div className="alert alert-error">{loi}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone={dem["cho-duyet"] ? "yellow" : "cyan"}
          icon={<UserPlus size={20} className="text-white" />}
          watermark={<UserPlus size={52} />}
          label={t("Chờ duyệt")}
          value={fmtSo(dem["cho-duyet"])}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("Đăng nhập Google lần đầu")}</span></div>}
          onClick={() => setTab("cho-duyet")}
        />
        <KpiCard
          tone="blue-light"
          icon={<UserCheck size={20} className="text-white" />}
          watermark={<UserCheck size={52} />}
          label={t("Đang hoạt động")}
          value={fmtSo(dem["da-duyet"])}
          trend={
            <div className="kpi-trend">
              <span className="trend-sub">
                {fmtSo(r0.filter((u) => u.trang_thai_duyet === "Da duyet" && !u.bi_khoa && u.vai_tro).length)} {t("có vai trò quản trị / quản lý")}
              </span>
            </div>
          }
          onClick={() => setTab("da-duyet")}
        />
        <KpiCard
          tone={chuaLienKet ? "purple" : "blue"}
          icon={<UserX size={20} className="text-white" />}
          watermark={<UserX size={52} />}
          label={t("Chưa liên kết nhân viên")}
          value={fmtSo(chuaLienKet)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("Nhập email ở màn Nhân viên để liên kết")}</span></div>}
          onClick={() => navigate("nhan-vien")}
        />
        <KpiCard
          tone={dem["bi-khoa"] ? "red" : "blue"}
          icon={<Lock size={20} className="text-white" />}
          watermark={<Lock size={52} />}
          label={t("Bị khoá / từ chối")}
          value={fmtSo(dem["bi-khoa"] + dem["tu-choi"])}
          trend={
            <div className="kpi-trend">
              <span className="trend-sub">
                {fmtSo(dem["bi-khoa"])} {t("khoá ·")} {fmtSo(dem["tu-choi"])} {t("từ chối")}
              </span>
            </div>
          }
          onClick={() => setTab("bi-khoa")}
        />
      </div>

      <KetNoiDrive />

      <div>
        <BangDemo<UserRow>
          key={tab}
          id="tai-khoan"
          tieuDe={t("Tài khoản")}
          cot={cot}
          dong={ds}
          khoa={(u) => u.email}
          trong={rows === null ? t("Đang tải…") : tab === "cho-duyet" ? t("Không có tài khoản nào chờ duyệt.") : t("Không có tài khoản phù hợp.")}
          anMacDinh={["ten", "created_at"]}
          soDongTrang={[20, 50, 100, 200]}
          tenFile="Tai_khoan"
        />
      </div>

      <ThanhViec
        buoc={t("Tài khoản & phân quyền")}
        vaiTro="Admin"
        moTa={dem["cho-duyet"] ? t("{x} tài khoản chờ duyệt — mỗi thay đổi quyền đều hỏi xác nhận", { x: fmtSo(dem["cho-duyet"]) }) : t("Quyền thật kiểm ở server theo kho / nhóm — ở đây chỉ gán vai trò, công ty, khoá")}
        chinh={dem["cho-duyet"] && tab !== "cho-duyet" ? { label: <>{t("Xem tài khoản chờ duyệt")} ›</>, onClick: () => setTab("cho-duyet") } : { label: <><ShieldCheck size={14} /> {t("Gán thủ kho")} ›</>, onClick: () => navigate("kho", { tab: "cau-hinh" }) }}
        phu={dem["cho-duyet"] && tab !== "cho-duyet" ? [{ label: <><ShieldCheck size={14} /> {t("Gán thủ kho")}</>, onClick: () => navigate("kho", { tab: "cau-hinh" }) }] : []}
      />

      {ganCt && (
        <Modal title={t("Công ty được xem")} onClose={() => setGanCt(null)}>
          <p>
            <b>{ganCt.user.ten || ganCt.user.email}</b> ({ganCt.user.email})
          </p>
          <p className="muted small">{t("Công ty của hồ sơ nhân viên luôn được xem. Tích thêm công ty để người này xem / quản lý số liệu công ty đó theo vai trò của họ.")}</p>
          <div className="cell-stack" style={{ gap: 8, margin: "12px 0" }}>
            {congTys
              .filter((c) => c.bat_tat)
              .map((c) => {
                const macNhien = c.id === ganCt.user.cong_ty_nv;
                return (
                  <label key={c.id} className="icon-text">
                    <input
                      type="checkbox"
                      checked={macNhien || ganCt.chon.includes(c.id)}
                      disabled={macNhien}
                      onChange={(e) =>
                        setGanCt({ ...ganCt, chon: e.target.checked ? [...ganCt.chon, c.id] : ganCt.chon.filter((x) => x !== c.id) })
                      }
                    />
                    <b>{c.ma}</b> - {c.ten}
                    {macNhien && <span className="muted small"> {t("(hồ sơ nhân viên)")}</span>}
                  </label>
                );
              })}
          </div>
          {loiModal && <div className="alert alert-error">{loiModal}</div>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setGanCt(null)}>
              {t("Huỷ")}
            </button>
            <button
              className="btn btn-primary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setLoiModal(null);
                try {
                  await api.put(`/admin/users/${encodeURIComponent(ganCt.user.email)}/cong-ty`, {
                    cong_ty_ids: ganCt.chon.filter((x) => x !== ganCt.user.cong_ty_nv),
                  });
                  setMsg(t("Đã cập nhật công ty được xem của {x}.", { x: ganCt.user.email }));
                  setGanCt(null);
                  baoThayDoi();
                  await load();
                } catch (e) {
                  setLoiModal(thongBaoLoi(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? t("Đang lưu...") : t("Lưu")}
            </button>
          </div>
        </Modal>
      )}

      {thayDoi && (
        <Modal title={thayDoi.moTa} onClose={() => setThayDoi(null)}>
          <p>
            {thayDoi.moTa} <b>{thayDoi.user.ten || thayDoi.user.email}</b> ({thayDoi.user.email})?
          </p>
          {thayDoi.body.vai_tro !== undefined && (
            <p className="muted small">
              {tenVaiTro(thayDoi.user.vai_tro)} → <b>{tenVaiTro(thayDoi.body.vai_tro)}</b>: {MO_TA_VAI_TRO[thayDoi.body.vai_tro ?? ""]}.
            </p>
          )}
          {thayDoi.body.xem_ton === true && (
            <p className="muted small">{t("Người này xem được tồn kho tiêu hao của mọi kho, thẻ kho, Kho & tồn và danh mục tài sản cố định của các công ty họ được xem. Quyền lập / duyệt / nhận phiếu giữ nguyên theo vai trò.")}</p>
          )}
          {thayDoi.body.bi_khoa === true && <p className="muted small">{t("Người này sẽ không đăng nhập được cho tới khi mở khoá.")}</p>}
          {thayDoi.body.trang_thai_duyet === "Da duyet" && <p className="muted small">{t("Mặc định vai trò Nhân viên - đổi vai trò sau khi duyệt nếu cần.")}</p>}
          {loiModal && <div className="alert alert-error">{loiModal}</div>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setThayDoi(null)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" disabled={busy} onClick={apDung}>
              {busy ? t("Đang lưu...") : t("Xác nhận")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// Ket noi Google Drive (1 tai khoan Google that) luu hoa don / chung tu / anh bang chung - backend routes/settings.ts.
function KetNoiDrive() {
  const [st, setSt] = useState<{
    connected: boolean;
    google_email?: string;
    authorized_by?: string | null;
    authorized_at?: string;
    so_tep: number;
    dung_luong: number;
  } | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  useEffect(() => {
    api
      .get<NonNullable<typeof st>>("/settings/google-drive/status")
      .then(setSt)
      .catch((e) => setLoi(thongBaoLoi(e, t("Không đọc được trạng thái Google Drive."))));
  }, []);
  return (
    <div className="content-card" style={{ marginBottom: 14 }}>
      <div className="card-header" style={{ marginBottom: 6 }}>
        <div className="card-title-wrap">
          <HardDrive size={16} className="card-title-icon text-teal" />
          <span className="card-title">{t("Lưu trữ hóa đơn, chứng từ & ảnh (Google Drive)")}</span>
          {st && <StatusBadge label={st.connected ? t("Đã kết nối") : t("Chưa kết nối")} tone={st.connected ? "success" : "warning"} />}
        </div>
        {st && (
          <a className="btn btn-outline btn-sm" href="/api/settings/google-drive/authorize">
            {st.connected ? t("Kết nối lại / đổi tài khoản") : t("Kết nối Google Drive")}
          </a>
        )}
      </div>
      {loi && <div className="alert alert-error">{loi}</div>}
      {st && (
        <div className="muted" style={{ fontSize: 12.5 }}>
          {st.connected ? (
            <>
              {t("Tài khoản")} <b>{st.google_email}</b> {t("· kết nối bởi")} {st.authorized_by ?? "—"} {t("lúc")} {fmtNgayGio(st.authorized_at ?? null)} · {fmtSo(st.so_tep)} {t("tệp (")}
              {fmtKichThuoc(st.dung_luong)}).
            </>
          ) : (
            t("Chưa kết nối - người dùng chưa tải được hóa đơn, chứng từ, ảnh lên phiếu. Bấm \"Kết nối Google Drive\" và chọn tài khoản Google của công ty để lưu tệp.")
          )}
        </div>
      )}
    </div>
  );
}
