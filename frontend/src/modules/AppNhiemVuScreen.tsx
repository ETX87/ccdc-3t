import { t } from "../lib/i18n";
import { useCallback, useEffect, useState } from "react";
import { KeyRound, Power, Send } from "lucide-react";
import { api } from "../api/client";
import { StatusBadge } from "../components/StatusBadge";
import { Modal } from "../components/Modal";
import { ThanhViec } from "../components/ThanhViec";
import { BangDemo, type CotBang } from "../gd/Bang";
import { Kpi } from "../gd/Khoi";
import { useThanhTren } from "../gd/ThanhTren";
import { fmtNgayGio, fmtSo } from "../lib/format";
import { thongBaoLoi } from "../lib/nhan";

// Cau hinh > App Nhiem vu (Admin, 3TNV-2601316): thu khoa, bat / tat gui, day tay, nhat ky gui. Backend routes/congNhiemVu.ts.
interface NhatKy {
  id: number;
  luc: string;
  kieu: string;
  phieu: string | null;
  so_nguoi: number | null;
  so_viec: number | null;
  them: number | null;
  go: number | null;
  viec_moi: number | null;
  khong_ro: number | null;
  ok: number;
  loi: string | null;
  nguoi_bam: string | null;
}
interface DuLieu {
  co_khoa: boolean;
  bat: boolean;
  nguoi_bat: string | null;
  luc_bat: string | null;
  lan_cuoi: { luc: string; kieu: string; so_nguoi: number; so_viec: number } | null;
  loi_cuoi: { luc: string; kieu: string; loi: string } | null;
  nhat_ky: NhatKy[];
}
interface KetQua {
  ok: boolean;
  bo_qua?: string;
  nguoi?: number;
  viec?: number;
  viec_moi?: number;
  loi?: string;
}

const KIEU: Record<string, string> = {
  "Dinh ky": t("Định kỳ (toàn bộ)"),
  "Su kien": t("Sự kiện phiếu"),
  "Day tay": t("Đẩy tay"),
  Bat: t("Bật gửi"),
  Tat: t("Tắt gửi"),
  "Thu khoa": t("Thử khoá"),
};
const loiCong = (l?: string | null) =>
  l === "CHUA_CO_KHOA" ? t("Máy chủ chưa cài khoá Cổng nhiệm vụ.")
    : l === "HTTP_401" ? t("Khoá hết hiệu lực — xin Giám đốc cấp lại.")
      : l === "DANG_TAT" ? t("Đang tắt gửi — bấm Bật gửi trước.")
        : t("Cổng nhiệm vụ lỗi ({x}) — lần gửi định kỳ sau sẽ bù.", { x: l ?? "?" });

export function AppNhiemVuScreen() {
  const [d, setD] = useState<DuLieu | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [hoi, setHoi] = useState<"bat" | "tat" | null>(null);

  const load = useCallback(async () => {
    try {
      setD(await api.get<DuLieu>("/cong-nhiem-vu"));
    } catch (e) {
      setLoi(thongBaoLoi(e, t("Không tải được trạng thái kết nối.")));
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useThanhTren({ tieuDe: t("App Nhiệm vụ") }, []);

  async function chay(duong: string, body: unknown, xong: (k: KetQua) => string) {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    setLoi(null);
    setHoi(null);
    try {
      const k = await api.post<KetQua>(duong, body);
      if (k.ok) setMsg(xong(k));
      else setLoi(loiCong(k.loi ?? k.bo_qua));
    } catch (e) {
      setLoi(thongBaoLoi(e));
    } finally {
      setBusy(false);
      load();
    }
  }
  const daGui = (k: KetQua) => t("Đã gửi {x} việc cho {y} người ({z} việc mới).", { x: fmtSo(k.viec ?? 0), y: fmtSo(k.nguoi ?? 0), z: fmtSo(k.viec_moi ?? 0) });

  const ketQua = (r: NhatKy) => (r.ok ? t("Thành công") : t("Lỗi"));
  const cot: CotBang<NhatKy>[] = [
    { k: "luc", l: t("Lúc"), t: "date", v: (r) => r.luc, x: (r) => r.luc, r: (r) => fmtNgayGio(r.luc), m: "title" },
    { k: "kieu", l: t("Kiểu"), t: "set", v: (r) => KIEU[r.kieu] ?? r.kieu, m: "sub" },
    { k: "phieu", l: t("Phiếu"), t: "text", v: (r) => r.phieu ?? "", r: (r) => r.phieu ?? "—", m: "sub" },
    { k: "so_nguoi", l: t("Người"), t: "num", al: "r", r: (r) => (r.so_nguoi == null ? "—" : fmtSo(r.so_nguoi)), m: "meta" },
    { k: "so_viec", l: t("Việc"), t: "num", al: "r", r: (r) => (r.so_viec == null ? "—" : fmtSo(r.so_viec)), m: "meta" },
    { k: "them", l: t("Thêm"), t: "num", al: "r", r: (r) => (r.them ? `+${fmtSo(r.them)}` : "—"), m: "meta" },
    { k: "go", l: t("Gỡ"), t: "num", al: "r", r: (r) => (r.go ? `−${fmtSo(r.go)}` : "—") },
    { k: "khong_ro", l: t("Không rõ người"), t: "num", al: "r", r: (r) => (r.khong_ro ? fmtSo(r.khong_ro) : "—") },
    { k: "ok", l: t("Kết quả"), t: "set", v: ketQua, r: (r) => <span title={r.loi ? loiCong(r.loi) : undefined}><StatusBadge label={ketQua(r)} tone={r.ok ? "success" : "danger"} /></span>, m: "badge" },
    { k: "loi", l: t("Lỗi"), t: "text", v: (r) => (r.loi ? loiCong(r.loi) : ""), r: (r) => (r.loi ? <span className="o-gon" title={loiCong(r.loi)}>{loiCong(r.loi)}</span> : "—") },
    { k: "nguoi_bam", l: t("Người bấm"), t: "set", v: (r) => r.nguoi_bam ?? "", r: (r) => r.nguoi_bam ?? "—" },
  ];

  return (
    <div className="dashboard-container">
      {msg && <div className="alert alert-success">{msg}</div>}
      {loi && <div className="alert alert-error">{loi}</div>}
      {d && !d.co_khoa && <div className="alert alert-warning">{t("Máy chủ chưa cài khoá Cổng nhiệm vụ.")}</div>}
      <div className="g4">
        <Kpi l={t("Trạng thái")} v={!d ? "…" : d.bat ? t("Đang chạy") : t("Đang tắt")} cls={d?.bat ? "ok" : "cam"} s={d?.luc_bat ? `${fmtNgayGio(d.luc_bat)} · ${d.nguoi_bat ?? ""}` : t("Chưa bật lần nào")} />
        <Kpi l={t("Lần gửi gần nhất")} v={d?.lan_cuoi ? fmtNgayGio(d.lan_cuoi.luc) : "—"} s={d?.lan_cuoi ? KIEU[d.lan_cuoi.kieu] : ""} />
        <Kpi l={t("Đang gửi")} v={d?.lan_cuoi ? t("{x} việc", { x: fmtSo(d.lan_cuoi.so_viec) }) : "—"} s={d?.lan_cuoi ? t("cho {x} người", { x: fmtSo(d.lan_cuoi.so_nguoi) }) : ""} />
        <Kpi l={t("Lỗi gần nhất")} v={d?.loi_cuoi ? fmtNgayGio(d.loi_cuoi.luc) : "—"} s={d?.loi_cuoi ? loiCong(d.loi_cuoi.loi) : t("Chưa có lỗi")} cls={d?.loi_cuoi ? "red" : ""} />
      </div>
      <BangDemo<NhatKy>
        id="cong-nhiem-vu-log"
        tieuDe={t("Nhật ký gửi")}
        cot={cot}
        dong={d?.nhat_ky ?? []}
        anMacDinh={["khong_ro"]}
        soDongTrang={[20, 50, 100, 200]}
        trong={d ? t("Chưa gửi lần nào") : t("Đang tải…")}
        tenFile="Nhat_ky_App_Nhiem_vu"
      />
      <ThanhViec
        buoc={t("App Nhiệm vụ")}
        vaiTro="Admin"
        moTa={d?.bat ? t("Gửi ngay khi phiếu đổi trạng thái và 15 phút / lần từ 7h đến 18h45") : t("Đang tắt — chưa gửi việc nào sang App Nhiệm vụ")}
        chinh={d?.bat
          ? { label: <><Send size={14} /> {busy ? t("Đang gửi…") : t("Đẩy việc ngay")} ›</>, onClick: () => chay("/cong-nhiem-vu/day", {}, daGui) }
          : { label: <><Power size={14} /> {t("Bật gửi")} ›</>, onClick: () => setHoi("bat") }}
        phu={[
          { label: <><KeyRound size={14} /> {t("Thử khoá")}</>, onClick: () => chay("/cong-nhiem-vu/thu-khoa", {}, () => t("Khoá dùng được.")) },
          ...(d?.bat ? [{ label: <><Power size={14} /> {t("Tắt gửi")}</>, onClick: () => setHoi("tat"), nguyHiem: true }] : []),
        ]}
      />
      {hoi && (
        <Modal title={hoi === "bat" ? t("Bật gửi việc lên App Nhiệm vụ?") : t("Tắt gửi việc?")} onClose={() => setHoi(null)}>
          <p>
            {hoi === "bat"
              ? t("Toàn bộ việc đang chờ của mọi người sẽ hiện trên App Nhiệm vụ ngay. Lần gửi đầu tiên không bắn thông báo; việc phát sinh sau đó có thông báo về điện thoại.")
              : t("Việc đã gửi vẫn nằm trên App Nhiệm vụ cho tới khi bật lại, kể cả khi phiếu đã xử lý xong.")}
          </p>
          <div className="modal-actions">
            <button type="button" className="btn" onClick={() => setHoi(null)}>{t("Hủy")}</button>
            <button type="button" className={`btn ${hoi === "bat" ? "btn-primary" : "btn-danger"}`} disabled={busy} onClick={() => chay("/cong-nhiem-vu/bat", { bat: hoi === "bat" }, hoi === "bat" ? daGui : () => t("Đã tắt gửi."))}>
              {hoi === "bat" ? t("Bật gửi") : t("Tắt gửi")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
