import { t } from "../lib/i18n";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Archive, Package, Search, UserX, Users } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { StatusBadge } from "../components/StatusBadge";
import { useChiTiet } from "../components/ChiTiet";
import { fmtGiaTri, fmtSo } from "../lib/format";
import { useNav } from "../lib/navigation";
import { baoThayDoi, useKhiThayDoi } from "../lib/suKien";
import { TRANG_THAI_TS, thongBaoLoi } from "../lib/nhan";
import { BangDemo, type CotBang } from "../gd/Bang";
import { ThanhViec } from "../components/ThanhViec";
import { MaCopy } from "../components/MaCopy";
import { ChonLoc } from "../components/ChonLoc";

interface CapDuoiRow {
  ma_nv: string;
  ten_nv: string;
  bo_phan: string | null;
  chuc_vu: string | null;
  email_dang_nhap: string | null;
  so_ts_dang_giu: number;
}
interface CcdcRow {
  id: string;
  ten_ccdc: string;
  ten_nhom: string | null;
  nguyen_gia: number | null;
  trang_thai_hien_tai: string;
}
interface TonRow {
  ton: number;
  don_gia_tham_khao: number | null;
}
interface ThanhVien extends CapDuoiRow {
  la_toi: boolean;
}

// Quan ly: nhom cap duoi truc tiep, TS tung nguoi dang giu, dieu chuyen trong nhom (minh <-> cap duoi,
// cap duoi <-> cap duoi) va bao hong (qua popup tai san). Server kiem tra lai pham vi nhom.
export function NhomCuaToiScreen() {
  const auth = useAuth();
  const user = auth.status === "authenticated" ? auth.user : null;
  const { navigate } = useNav();
  const { moTaiSan } = useChiTiet();
  // Kho cua chinh minh: kho QL, hoac kho QL da doi thanh kho mien (van giu nguoi phu trach).
  const khoQl = user?.kho_phu_trach.find((k) => k.loai === "Quan ly") ?? user?.kho_phu_trach.find((k) => !!user.ma_nv && k.nhan_vien_id === user.ma_nv) ?? null;

  const [ds, setDs] = useState<CapDuoiRow[] | null>(null);
  const [soTsToi, setSoTsToi] = useState(0);
  const [ton, setTon] = useState<TonRow[]>([]);
  const [chon, setChon] = useState<string | null>(user?.ma_nv ?? null);
  const [ts, setTs] = useState<CcdcRow[] | null>(null);
  const [chuyen, setChuyen] = useState<CcdcRow | null>(null);
  const [den, setDen] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [busy, setBusy] = useState(false);
  const [loiChuyen, setLoiChuyen] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [capNhatLuc, setCapNhatLuc] = useState<string | null>(null);

  const load = useCallback(async () => {
    setDangTai(true);
    setLoi(null);
    try {
      const [r, toi, tk] = await Promise.all([
        api.get<{ rows: CapDuoiRow[] }>("/nhan-vien/cap-duoi?kem_nghi=1"), // v1.015 ca cap duoi da nghi con giu TS (ban giao)
        user?.ma_nv ? api.get<{ rows: CcdcRow[] }>(`/ccdc?nguoi_dang_giu=${encodeURIComponent(user.ma_nv)}`) : Promise.resolve({ rows: [] as CcdcRow[] }),
        khoQl ? api.get<{ rows: TonRow[] }>(`/bao-cao/ton-kho?kho_id=${khoQl.id}`).catch(() => ({ rows: [] as TonRow[] })) : Promise.resolve({ rows: [] as TonRow[] }),
      ]);
      setDs(r.rows);
      setSoTsToi(toi.rows.length);
      setTon(tk.rows);
      setCapNhatLuc(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace("T", " "));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được nhóm.")));
      setDs([]);
    } finally {
      setDangTai(false);
    }
  }, [user?.ma_nv, khoQl]);

  const loadTs = useCallback(async () => {
    if (!chon) return setTs(null);
    setTs(null);
    try {
      const r = await api.get<{ rows: CcdcRow[] }>(`/ccdc?nguoi_dang_giu=${encodeURIComponent(chon)}`);
      setTs(r.rows.filter((c) => !["Da thanh ly", "Da tieu huy"].includes(c.trang_thai_hien_tai)));
    } catch {
      setTs([]);
    }
  }, [chon]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    loadTs();
  }, [loadTs]);
  useKhiThayDoi(() => {
    load();
    loadTs();
  });

  const nhom: ThanhVien[] = useMemo(
    () => [
      ...(user?.ma_nv
        ? [{ ma_nv: user.ma_nv, ten_nv: user.ten || user.email, bo_phan: null, chuc_vu: null, email_dang_nhap: user.email, so_ts_dang_giu: soTsToi, la_toi: true }]
        : []),
      ...(ds ?? []).map((d) => ({ ...d, la_toi: false })),
    ],
    [user, ds, soTsToi],
  );


  if (!user) return null;

  const tongTs = nhom.reduce((s, n) => s + n.so_ts_dang_giu, 0);
  const chuaTk = (ds ?? []).filter((d) => !d.email_dang_nhap);
  const conTon = ton.filter((r) => r.ton > 0);
  const nguoiChon = nhom.find((n) => n.ma_nv === chon);

  const cotNv: CotBang<ThanhVien>[] = [
    {
      k: "ten_nv", l: t("Nhân viên"), t: "text", v: (n) => `${n.ten_nv} ${n.ma_nv}`, x: (n) => n.ten_nv, m: "title",
      r: (n) => (
        <div className="cell-stack">
          <span className="strong">{n.ten_nv}{n.la_toi && t(" (tôi)")}</span>
          <span className="small text-secondary">{n.ma_nv}{n.bo_phan && ` · ${n.bo_phan}`}{!n.email_dang_nhap && t(" · chưa có tài khoản")}</span>
        </div>
      ),
    },
    { k: "bo_phan", l: t("Bộ phận"), t: "set", v: (n) => n.bo_phan ?? "", xls: true },
    { k: "ma_nv", l: t("Mã NV"), t: "text", xls: true },
    { k: "so_ts_dang_giu", l: t("TS giữ"), t: "num", al: "r", m: "amt" },
  ];
  const ttTs = (c: CcdcRow) => TRANG_THAI_TS[c.trang_thai_hien_tai]?.label ?? c.trang_thai_hien_tai;
  const cotTs: CotBang<CcdcRow>[] = [
    { k: "id", l: t("Mã tài sản"), t: "text", r: (c) => <MaCopy ma={c.id} onMo={() => moTaiSan(c.id)} />, m: "title" },
    { k: "ten_ccdc", l: t("Tên tài sản"), t: "text", m: "sub" },
    { k: "ten_nhom", l: t("Nhóm"), t: "set", v: (c) => c.ten_nhom ?? "", xls: true },
    { k: "nguyen_gia", l: t("Nguyên giá"), t: "num", al: "r", v: (c) => c.nguyen_gia ?? 0, r: (c) => (c.nguyen_gia ? fmtGiaTri(c.nguyen_gia) : "-"), m: "amt" },
    { k: "trang_thai", l: t("Trạng thái"), t: "set", v: ttTs, r: (c) => <StatusBadge label={ttTs(c)} tone={TRANG_THAI_TS[c.trang_thai_hien_tai]?.tone} />, m: "badge" },
    {
      k: "tac", l: "",
      r: (c) => c.trang_thai_hien_tai === "Dang cap phat" && (
        <div className="row-actions">
          <button className="btn btn-outline btn-sm" disabled={nhom.length < 2} title={nhom.length < 2 ? t("Nhóm chưa có người khác để nhận") : undefined}
            onClick={() => { setChuyen(c); setDen(""); setGhiChu(""); setLoiChuyen(null); }}>{t("Điều chuyển")}</button>
          <button className="btn btn-outline btn-sm danger-outline" onClick={() => moTaiSan(c.id)}>{t("Báo hỏng")}</button>
        </div>
      ),
    },
  ];

  async function xacNhanChuyen() {
    if (!chuyen || !den || !chon) return;
    setBusy(true);
    setLoiChuyen(null);
    try {
      await api.post("/phieu-giao-nhan", {
        loai_phieu: "Dieu chuyen",
        nhan_vien_id: chon,
        nhan_vien_nhan_moi_id: den,
        ghi_chu: ghiChu.trim() || undefined,
        items: [{ ccdc_id: chuyen.id }],
      });
      setMsg(t("Đã lập phiếu điều chuyển {id} cho {x} - chờ người nhận xác nhận.", { id: chuyen.id, x: nhom.find((n) => n.ma_nv === den)?.ten_nv ?? den }));
      setChuyen(null);
      baoThayDoi();
      await Promise.all([load(), loadTs()]);
    } catch (e) {
      setLoiChuyen(thongBaoLoi(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dashboard-container">
      <PageHeader title={t("Nhóm của tôi")} filters={khoQl ? <span className="muted small">{t("Thủ kho:")} {khoQl.ten_kho}</span> : undefined} />
      {!user.ma_nv && <div className="alert alert-error">{t("Tài khoản chưa liên kết hồ sơ nhân viên - nhờ HCNS liên kết ở màn Nhân viên.")}</div>}
      {msg && <div className="alert alert-success">{msg}</div>}
      {loi && <div className="alert alert-error">{loi}</div>}

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<Users size={20} className="text-white" />}
          watermark={<Users size={52} />}
          label={t("Cấp dưới trực tiếp")}
          value={fmtSo(ds?.length ?? 0)}
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(new Set((ds ?? []).map((d) => d.bo_phan).filter(Boolean)).size)} {t("bộ phận")}</span></div>}
        />
        <KpiCard
          tone="blue-light"
          icon={<Package size={20} className="text-white" />}
          watermark={<Package size={52} />}
          label={t("Tài sản nhóm đang giữ")}
          value={fmtSo(tongTs)}
          trend={<div className="kpi-trend"><span className="trend-sub">{fmtSo(soTsToi)} {t("của tôi ·")} {fmtSo(tongTs - soTsToi)} {t("của cấp dưới")}</span></div>}
        />
        <KpiCard
          tone="purple"
          icon={<Archive size={20} className="text-white" />}
          watermark={<Archive size={52} />}
          label={t("Tồn tiêu hao kho nhóm")}
          value={khoQl ? fmtGiaTri(conTon.reduce((s, r) => s + r.ton * (r.don_gia_tham_khao ?? 0), 0)) : "-"}
          trend={<div className="kpi-trend"><span className="trend-sub">{khoQl ? t("{x} mặt hàng còn tồn", { x: fmtSo(conTon.length) }) : t("Chưa có kho quản lý")}</span></div>}
          onClick={khoQl ? () => navigate("cap-phat", { tab: "ton-kho", kho_id: String(khoQl.id) }) : undefined}
        />
        <KpiCard
          tone={chuaTk.length ? "yellow" : "blue"}
          icon={<UserX size={20} className="text-white" />}
          watermark={<UserX size={52} />}
          label={t("Cấp dưới chưa có tài khoản")}
          value={fmtSo(chuaTk.length)}
          trend={<div className="kpi-trend"><span className="trend-sub">{t("Chưa tự xác nhận nhận hàng được")}</span></div>}
        />
      </div>

      <div className="luoi-bang">
        <div style={{ minWidth: 0 }}>
          <BangDemo<ThanhVien>
            id="nhom-thanh-vien"
            tieuDe={t("Thành viên nhóm")}
            cot={cotNv}
            dong={nhom}
            khoa={(n) => n.ma_nv}
            chon={chon ? new Set([chon]) : undefined}
            bam={(n) => setChon(n.ma_nv)}
            anMacDinh={["bo_phan", "ma_nv"]}
            trong={ds === null ? t("Đang tải…") : t("Bạn chưa có cấp dưới trực tiếp nào.")}
            tenFile="Thanh_vien_nhom"
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <BangDemo<CcdcRow>
            key={chon ?? ""}
            id="nhom-tai-san"
            lenTren={false}
            tieuDe={nguoiChon ? t("Tài sản của {x}", { x: nguoiChon.la_toi ? t("tôi") : nguoiChon.ten_nv }) : t("Tài sản đang giữ")}
            cot={cotTs}
            dong={ts ?? []}
            khoa={(c) => c.id}
            bam={(c) => moTaiSan(c.id)}
            noq
            trong={!chon ? t("Chọn 1 thành viên để xem tài sản đang giữ.") : ts === null ? t("Đang tải…") : t("Không giữ tài sản cố định nào.")}
            tenFile="Tai_san_thanh_vien"
          />
        </div>
      </div>

      <ThanhViec
        buoc={t("Nhóm của tôi")}
        vaiTro={t("Quản lý")}
        moTa={t("Chọn thành viên để xem tài sản; điều chuyển trong nhóm, cấp tiêu hao từ kho quản lý")}
        chinh={khoQl ? { label: <><ArrowRightLeft size={14} /> {t("Cấp phát tiêu hao")} ›</>, onClick: () => navigate("cap-phat", { tab: "phieu" }) } : null}
        phu={khoQl ? [{ label: <><Archive size={14} /> {t("Tồn kho nhóm")}</>, onClick: () => navigate("cap-phat", { tab: "ton-kho", kho_id: String(khoQl.id) }) }] : []}
      />

      {chuyen && nguoiChon && (
        <Modal title={t("Điều chuyển tài sản trong nhóm")} onClose={() => setChuyen(null)}>
          <p>
            <b>{chuyen.id}</b> - {chuyen.ten_ccdc}
            <br />
            <span className="muted small">{t("Đang giữ:")} {nguoiChon.la_toi ? t("tôi") : nguoiChon.ten_nv}</span>
          </p>
          <div className="field-group">
            <label className="field-label">{t("Chuyển cho *")}</label>
            <ChonLoc value={den} onChange={(e) => setDen(e.target.value)}>
              <option value="">{t("-- Chọn người nhận --")}</option>
              {nhom
                .filter((n) => n.ma_nv !== chon)
                .map((n) => (
                  <option key={n.ma_nv} value={n.ma_nv}>
                    {n.ten_nv}
                    {n.la_toi ? t(" (tôi)") : ""}
                  </option>
                ))}
            </ChonLoc>
          </div>
          <div className="field-group">
            <label className="field-label">{t("Ghi chú")}</label>
            <input type="text" value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} placeholder={t("Lý do điều chuyển, tình trạng bàn giao...")} />
          </div>
          {loiChuyen && <div className="alert alert-error">{loiChuyen}</div>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setChuyen(null)}>
              {t("Huỷ")}
            </button>
            <button className="btn btn-primary" disabled={busy || !den} onClick={xacNhanChuyen}>
              {busy ? t("Đang lập phiếu...") : t("Lập phiếu điều chuyển")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
