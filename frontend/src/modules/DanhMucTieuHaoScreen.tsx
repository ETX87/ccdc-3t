import { t, tS } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArchiveRestore, ChevronDown, Edit, FileSpreadsheet, FolderPlus, FolderTree, Package, Plus, Search, Tag, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { useAuth } from "../auth/AuthContext";
import { useNav } from "../lib/navigation";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { fmtSo, homNayVN } from "../lib/format";
import { isHcns, thongBaoLoi } from "../lib/nhan";
import { BangDemo, type CotBang, type Loc } from "../gd/Bang";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";
import { TruongCongTy } from "../components/ChonCongTy";
import { congTyMacDinh, hienCongTy, maCongTy } from "../lib/congTy";
import { ChonLoc } from "../components/ChonLoc";
import { QuanLyNhomModal } from "../components/QuanLyNhomModal";
import { useChiTiet } from "../components/ChiTiet";
import { lopDongTon, MucTonBadge, NhapTonToiThieuExcel, SuaTonToiThieuVt, type MucTon } from "../components/TonToiThieu";

interface NhomCcdc {
  id: number;
  ten_nhom: string;
  bat_tat: number;
  cong_ty_id: number;
}
interface VtRow {
  id: string;
  ten_vt: string;
  nhom_id: number | null;
  ten_nhom: string | null;
  don_vi_tinh: string | null;
  don_gia_tham_khao: number | null;
  cong_ty_id: number;
  // Ton toi thieu (migration 0021) + ton tong cong ty / danh gia (server tinh, ?kem_ton=1).
  ton_toi_thieu: number | null;
  thoi_gian_dat_hang: string | null;
  ton: number;
  muc: MucTon;
  danh_gia: string;
  de_xuat: string;
  thieu: number;
}

function emptyForm(congTyId: number | null = null) {
  return { id: "", ten_vt: "", nhom_id: "", don_vi_tinh: "", don_gia_tham_khao: "", cong_ty_id: congTyId, ton_toi_thieu: "", thoi_gian_dat_hang: "" };
}

// Danh muc vat tu tieu hao (ton tinh dong o tab Ton kho, khong luu san). HCNS / Admin them - sua - tat.
export function DanhMucTieuHaoScreen({ tabs }: { tabs?: ReactNode }) {
  const auth = useAuth();
  const { navigate } = useNav();
  const { moVatTu } = useChiTiet();
  const canEdit = auth.status === "authenticated" && isHcns(auth.user);
  const user = auth.status === "authenticated" ? auth.user : null;
  // Da phap nhan: danh muc rieng tung cong ty - form chon cong ty khi dang xem nhieu cong ty.
  const ctTao = congTyMacDinh(user);
  const nhieuCt = hienCongTy(user);

  const [nhoms, setNhoms] = useState<NhomCcdc[]>([]);
  // Moi nhom (ca nhom da tat) cho popup Quan ly nhom - nhom dung chung voi TSCD.
  const [nhomAll, setNhomAll] = useState<NhomCcdc[]>([]);
  const [showNhom, setShowNhom] = useState(false);
  const [rows, setRows] = useState<VtRow[] | null>(null);
  // v1.012 bang kieu Excel: o tim / nhom / "chi chua co gia" / ton toi thieu -> loc tren tieu de cot; bam KPI dat lai bo loc.
  const MUC_NHAN: Record<string, string> = { het: t("Hết"), duoi: t("Dưới tối thiểu"), sap: t("Sắp chạm"), du: t("Đảm bảo"), khong: t("Chưa cài") };
  const CHUA_NHOM = t("Chưa phân nhóm"), CHUA_GIA = t("Chưa có");
  const [locBd, setLocBd] = useState<{ key: number; F: Loc }>({ key: 0, F: {} });
  const datLoc = (F: Loc) => setLocBd((x) => ({ key: x.key + 1, F }));
  // Loc ton toi thieu: "" tat ca | "can" het/duoi/sap | "co" da cai | "chua" chua cai.
  const [showNhapMin, setShowNhapMin] = useState(false);
  // Sua nhanh ton toi thieu 1 vat tu (o "Ton / Toi thieu").
  const [suaMin, setSuaMin] = useState<VtRow | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [xoa, setXoa] = useState<VtRow | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);

  const loadRows = useCallback(async () => {
    setDangTai(true);
    try {
      const [v, n] = await Promise.all([api.get<{ rows: VtRow[] }>("/vt-tieu-hao?kem_ton=1"), api.get<{ rows: NhomCcdc[] }>("/nhom-ccdc")]);
      setRows(v.rows);
      setNhoms(n.rows.filter((x) => x.bat_tat));
      setNhomAll(n.rows);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được danh mục vật tư.")));
      setRows([]);
    } finally {
      setDangTai(false);
    }
  }, []);
  useEffect(() => {
    loadRows();
  }, [loadRows]);
  useKhiThayDoi(loadRows);

  const tk = useMemo(() => {
    const all = rows ?? [];
    return {
      tong: all.length,
      soNhom: new Set(all.map((r) => r.nhom_id).filter((x) => x != null)).size,
      chuaNhom: all.filter((r) => r.nhom_id == null).length,
      thieuGia: all.filter((r) => !r.don_gia_tham_khao).length,
      duoiMin: all.filter((r) => r.muc === "het" || r.muc === "duoi").length,
      sapMin: all.filter((r) => r.muc === "sap").length,
      coMin: all.filter((r) => r.muc !== "khong").length,
    };
  }, [rows]);

  // Ma du kien cho vat tu moi (server cap ma that luc luu).
  const [maTiep, setMaTiep] = useState("");
  useEffect(() => {
    if (!showForm || editingId) return;
    setMaTiep("");
    api
      .get<{ ma: string }>(`/vt-tieu-hao/ma-tiep-theo?cong_ty_id=${form.cong_ty_id ?? ""}`)
      .then((r) => setMaTiep(r.ma))
      .catch(() => setMaTiep(t("Tự sinh khi lưu")));
  }, [showForm, editingId, form.cong_ty_id]);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm(ctTao.macDinh));
    setError(null);
    setShowForm(true);
  }
  function openEdit(row: VtRow) {
    setEditingId(row.id);
    setForm({
      id: row.id,
      ten_vt: row.ten_vt,
      nhom_id: row.nhom_id != null ? String(row.nhom_id) : "",
      don_vi_tinh: row.don_vi_tinh ?? "",
      don_gia_tham_khao: row.don_gia_tham_khao != null ? String(row.don_gia_tham_khao) : "",
      cong_ty_id: row.cong_ty_id,
      ton_toi_thieu: row.ton_toi_thieu != null ? String(row.ton_toi_thieu) : "",
      thoi_gian_dat_hang: row.thoi_gian_dat_hang ?? "",
    });
    setError(null);
    setShowForm(true);
  }

  async function submitForm() {
    if (!form.ten_vt.trim()) {
      setError(t("Vui lòng nhập tên vật tư."));
      return;
    }
    setSaving(true);
    setError(null);
    const body = {
      id: form.id.trim(),
      ten_vt: form.ten_vt.trim(),
      nhom_id: form.nhom_id === "" ? null : Number(form.nhom_id),
      don_vi_tinh: form.don_vi_tinh.trim() || null,
      don_gia_tham_khao: form.don_gia_tham_khao ? Number(form.don_gia_tham_khao) : null,
      cong_ty_id: form.cong_ty_id,
      ton_toi_thieu: form.ton_toi_thieu === "" ? null : Number(form.ton_toi_thieu),
      thoi_gian_dat_hang: form.thoi_gian_dat_hang.trim() || null,
    };
    try {
      // Them moi: server tu sinh ma vat tu (TS<ma cong ty>-000001...), tra ve ma that da cap.
      const r = editingId ? null : await api.post<{ id: string }>("/vt-tieu-hao", body);
      if (editingId) await api.put(`/vt-tieu-hao/${encodeURIComponent(editingId)}`, body);
      setShowForm(false);
      setMsg(editingId ? t("Đã cập nhật {ten_vt}.", { ten_vt: body.ten_vt }) : t("Đã thêm {ten_vt} - mã {ma}.", { ten_vt: body.ten_vt, ma: r?.id ?? "" }));
      baoThayDoi();
    } catch (e) {
      setError(thongBaoLoi(e, t("Không lưu được - vui lòng thử lại.")));
    } finally {
      setSaving(false);
    }
  }

  async function voHieu(row: VtRow) {
    setXoa(null);
    try {
      await api.delete(`/vt-tieu-hao/${encodeURIComponent(row.id)}`);
      setMsg(t("Đã vô hiệu hoá {ten_vt}.", { ten_vt: row.ten_vt }));
      baoThayDoi();
    } catch (e) {
      setLoi(thongBaoLoi(e));
    }
  }

  const cot: CotBang<VtRow>[] = [
    { k: "id", l: t("Mã"), t: "text", r: (r) => <MaCopy ma={r.id} onMo={() => moVatTu(r.id)} />, m: "title" },
    {
      k: "ten_vt", l: t("Tên vật tư"), t: "text", x: (r) => r.ten_vt, m: "sub",
      r: (r) => <><button type="button" className="so-link" title={t("Xem tồn từng kho, lịch sử phiếu")} onClick={() => moVatTu(r.id)}>{r.ten_vt}</button>{nhieuCt && <span className="muted small"> · {maCongTy(user, r.cong_ty_id)}</span>}</>,
    },
    { k: "ten_nhom", l: t("Nhóm"), t: "set", v: (r) => r.ten_nhom ?? CHUA_NHOM, m: "sub" },
    { k: "don_vi_tinh", l: t("ĐVT"), t: "set", v: (r) => r.don_vi_tinh ?? "" },
    { k: "don_gia_tham_khao", l: t("Giá tham khảo"), t: "num", al: "r", v: (r) => r.don_gia_tham_khao ?? 0, r: (r) => (r.don_gia_tham_khao != null ? fmtSo(r.don_gia_tham_khao) : <span className="text-orange">{CHUA_GIA}</span>), m: "amt" },
    { k: "gia", l: t("Có giá"), t: "set", v: (r) => (r.don_gia_tham_khao ? t("Có giá") : CHUA_GIA), xls: true },
    { k: "ton", l: t("Tồn"), t: "num", al: "r", r: (r) => <button type="button" className="so-link" onClick={() => navigate("cap-phat", { tab: "ton-kho", q: r.id })}>{fmtSo(r.ton, 2)}</button>, m: "meta" },
    {
      k: "ton_toi_thieu", l: t("Tối thiểu"), t: "num", al: "r", v: (r) => r.ton_toi_thieu ?? "", m: "meta",
      r: (r) => (canEdit ? (
        <button type="button" className="so-link" title={t("Sửa tồn tối thiểu")} onClick={() => setSuaMin(r)}>
          {r.ton_toi_thieu != null ? fmtSo(r.ton_toi_thieu, 2) : t("Cài")}<Edit size={11} style={{ marginLeft: 3, verticalAlign: "-1px" }} />
        </button>
      ) : r.ton_toi_thieu != null ? fmtSo(r.ton_toi_thieu, 2) : <span className="muted">-</span>),
    },
    {
      k: "muc", l: t("Đánh giá"), t: "set", v: (r) => MUC_NHAN[r.muc] ?? r.muc, m: "badge",
      r: (r) => (r.muc === "khong" ? <span className="muted small">{t("Chưa cài")}</span> : (
        <>
          <MucTonBadge muc={r.muc} danhGia={r.danh_gia} />
          {r.muc !== "du" && <div className="muted small" title={r.thoi_gian_dat_hang ?? undefined}>{tS(r.de_xuat)}{r.thieu > 0 ? ` · ${t("thiếu {x}", { x: fmtSo(r.thieu, 2) })}` : ""}</div>}
        </>
      )),
    },
    {
      k: "tac", l: "",
      r: (r) => (
        <div className="row-actions">
          <button className="btn btn-outline btn-sm" onClick={() => navigate("cap-phat", { tab: "ton-kho", q: r.id })}>{t("Tồn")}</button>
          {canEdit && (
            <>
              <button className="btn btn-outline btn-sm btn-icon" title={t("Sửa")} aria-label={t("Sửa")} onClick={() => openEdit(r)}><Edit size={12} /></button>
              <button className="btn btn-outline btn-sm btn-icon danger-outline" title={t("Vô hiệu hoá")} aria-label={t("Vô hiệu hoá")} onClick={() => setXoa(r)}><Trash2 size={12} /></button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="dashboard-container">
      <PageHeader title={t("Danh mục vật tư tiêu hao")} filters={tabs} />

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<Package size={20} className="text-white" />}
          watermark={<Package size={52} />}
          label={t("Vật tư đang dùng")}
          value={fmtSo(tk.tong)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("Đang hoạt động trong danh mục")}</span></div>}
          onClick={() => datLoc({})}
        />
        <KpiCard
          tone="purple"
          icon={<FolderTree size={20} className="text-white" />}
          watermark={<FolderTree size={52} />}
          label={t("Nhóm vật tư")}
          value={fmtSo(tk.soNhom)}
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(tk.chuaNhom)} {t("vật tư chưa phân nhóm")}</span></div>}
          onClick={() => datLoc({ ten_nhom: [CHUA_NHOM] })}
        />
        <KpiCard
          tone={tk.thieuGia ? "yellow" : "blue-light"}
          icon={<Tag size={20} className="text-white" />}
          watermark={<Tag size={52} />}
          label={t("Chưa có giá tham khảo")}
          value={fmtSo(tk.thieuGia)}
          tangLaXau
          trend={<div className={`kpi-trend ${tk.thieuGia ? "trend-warning" : "trend-up"}`}><span className="trend-sub">{t("Cần để tính giá trị tồn / cảnh báo đơn giá")}</span></div>}
          onClick={() => datLoc({ gia: [CHUA_GIA] })}
        />
        <KpiCard
          tone={tk.duoiMin ? "red" : tk.sapMin ? "yellow" : "blue"}
          icon={<ArchiveRestore size={20} className="text-white" />}
          watermark={<ArchiveRestore size={52} />}
          label={t("Dưới tồn tối thiểu")}
          value={fmtSo(tk.duoiMin)}
          tangLaXau
          trend={
            <div className={`kpi-trend ${tk.duoiMin ? "trend-warning" : ""}`}>
              <span className="trend-sub">{t("{s} sắp chạm · {c} mặt hàng có cài", { s: fmtSo(tk.sapMin), c: fmtSo(tk.coMin) })}</span>
            </div>
          }
          onClick={() => datLoc({ muc: [MUC_NHAN.het, MUC_NHAN.duoi, MUC_NHAN.sap] })}
        />
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}
      {loi && <div className="alert alert-error">{loi}</div>}

      <div>
        <BangDemo<VtRow>
          key={locBd.key}
          id="danh-muc-vat-tu"
          tieuDe={t("Danh mục vật tư")}
          cot={cot}
          dong={rows ?? []}
          trong={rows === null ? t("Đang tải…") : t("Không có vật tư khớp bộ lọc.")}
          bam={(r) => moVatTu(r.id)}
          locBanDau={locBd.F}
          anMacDinh={["gia"]}
          soDongTrang={[20, 50, 100, 200]}
          tenFile={`Danh_muc_vat_tu_${homNayVN()}`}
        />
      </div>

      <ThanhViec
        buoc={t("Danh mục vật tư")}
        vaiTro={canEdit ? "HCNS" : undefined}
        moTa={t("Mỗi công ty một danh mục riêng; tồn tối thiểu so với tổng tồn công ty")}
        chinh={canEdit ? { label: <><Plus size={14} /> {t("Thêm vật tư")} ›</>, onClick: openAdd } : null}
        phu={canEdit ? [
          { label: <><FileSpreadsheet size={14} /> {t("Nhập tồn tối thiểu")}</>, onClick: () => setShowNhapMin(true) },
          { label: <><FolderPlus size={14} /> {t("Quản lý nhóm")}</>, onClick: () => setShowNhom(true) },
        ] : []}
      />

      {showForm && (
        <Modal title={editingId ? t("Sửa vật tư {editingId}", { editingId }) : t("Thêm vật tư")} onClose={() => setShowForm(false)}>
          <div className="form-grid">
            {!editingId && ctTao.canChon && (
              <TruongCongTy value={form.cong_ty_id} ds={ctTao.ds} onChange={(id) => setForm({ ...form, cong_ty_id: id, nhom_id: "" })} />
            )}
            <div className="field-group">
              <label className="field-label">{editingId ? t("Mã vật tư") : t("Mã vật tư (tự sinh)")}</label>
              <input type="text" value={editingId ? form.id : maTiep} disabled readOnly />
              {!editingId && <div className="field-hint">{t("Hệ thống tự cấp mã khi lưu (theo công ty, tăng dần).")}</div>}
            </div>
            <div className="field-group">
              <label className="field-label">{t("Tên vật tư *")}</label>
              <input type="text" value={form.ten_vt} onChange={(e) => setForm({ ...form, ten_vt: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">{t("Nhóm")}</label>
              <ChonLoc value={form.nhom_id} onChange={(e) => setForm({ ...form, nhom_id: e.target.value })}>
                <option value="">{t("-- Không thuộc nhóm --")}</option>
                {nhoms
                  .filter((n) => n.cong_ty_id === form.cong_ty_id)
                  .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.ten_nhom}
                  </option>
                ))}
              </ChonLoc>
            </div>
            <div className="field-group">
              <label className="field-label">{t("Đơn vị tính")}</label>
              <input type="text" value={form.don_vi_tinh} onChange={(e) => setForm({ ...form, don_vi_tinh: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">{t("Giá tham khảo (đ)")}</label>
              <input type="number" min={0} value={form.don_gia_tham_khao} onChange={(e) => setForm({ ...form, don_gia_tham_khao: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">{t("Tồn kho tối thiểu")}</label>
              <input type="number" min={0} value={form.ton_toi_thieu} placeholder={t("Bỏ trống / 0 = không quy định")} onChange={(e) => setForm({ ...form, ton_toi_thieu: e.target.value })} />
              <div className="field-hint">{t("So với tổng tồn các kho của công ty. Thấp hơn → cảnh báo + báo cáo email.")}</div>
            </div>
            <div className="field-group">
              <label className="field-label">{t("Thời gian đặt hàng / ghi chú")}</label>
              <input type="text" maxLength={200} value={form.thoi_gian_dat_hang} placeholder={t("vd: Thời gian đặt hàng 1-2 tuần")} onChange={(e) => setForm({ ...form, thoi_gian_dat_hang: e.target.value })} />
            </div>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setShowForm(false)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" disabled={saving} onClick={submitForm}>
              {saving ? t("Đang lưu...") : t("Lưu")}
            </button>
          </div>
        </Modal>
      )}

      {xoa && (
        <Modal title={t("Vô hiệu hoá vật tư")} onClose={() => setXoa(null)}>
          <p>
            {t("Vô hiệu hoá")} <b>{xoa.ten_vt}</b> ({xoa.id}{t(")? Vật tư ẩn khỏi danh mục và không lập phiếu mới được; lịch sử phiếu vẫn giữ.")}
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setXoa(null)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-danger" onClick={() => voHieu(xoa)}>
              {t("Vô hiệu hoá")}
            </button>
          </div>
        </Modal>
      )}
      {suaMin && (
        <SuaTonToiThieuVt
          vt={suaMin}
          onClose={() => setSuaMin(null)}
          onXong={() => {
            setMsg(t("Đã cập nhật tồn tối thiểu {ten_vt}.", { ten_vt: suaMin.ten_vt }));
            setSuaMin(null);
            loadRows();
          }}
        />
      )}
      {showNhapMin && (
        <NhapTonToiThieuExcel vts={rows ?? []} ctTao={ctTao} onClose={() => setShowNhapMin(false)} onXong={(m) => (setShowNhapMin(false), setMsg(m))} />
      )}
      {showNhom && (
        <QuanLyNhomModal
          title={t("Quản lý nhóm vật tư")}
          nhoms={nhomAll}
          ctTao={ctTao}
          nhieuCt={nhieuCt}
          maCt={(id) => maCongTy(user, id)}
          onClose={() => setShowNhom(false)}
          onDoi={loadRows}
        />
      )}
    </div>
  );
}
