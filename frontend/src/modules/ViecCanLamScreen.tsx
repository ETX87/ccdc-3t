import { t } from "../lib/i18n";
import { useMemo, useState } from "react";
import { AlertTriangle, ChevronDown, ClipboardCheck, Clock, UserCheck } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { KpiCard } from "../components/KpiCard";
import { FilterTabs } from "../components/FilterTabs";
import { NHANH, ViecTable, nhanQuaHan } from "../components/ViecTable";
import { useThanhTren } from "../gd/ThanhTren";
import { ThanhViec } from "../components/ThanhViec";
import type { Loc } from "../gd/Bang";
import { api } from "../api/client";
import { baoThayDoi } from "../lib/suKien";
import { thongBaoLoi } from "../lib/nhan";
import { useDuLieuChung } from "../lib/duLieuChung";
import { useNav } from "../lib/navigation";
import { fmtSo, homNayVN } from "../lib/format";
import { ChonLoc } from "../components/ChonLoc";

type TabViec = "tat-ca" | "cho-duyet" | "cap-phat" | "ban-giao" | "khac";
const TABS: TabViec[] = ["tat-ca", "cho-duyet", "cap-phat", "ban-giao", "khac"];

// Viec can lam cua nguoi dang nhap (gop theo vai tro o server: KT duyet, thu kho nhan, HCNS hoan tat,
// nguoi nhan xac nhan...). Thao tac nhanh ngay tren dong; tu choi bat buoc nhap ly do.
export function ViecCanLamScreen() {
  const { params } = useNav();
  const { viec, loi, reload } = useDuLieuChung();
  const [tab, setTab] = useState<TabViec>(TABS.includes(params.tab as TabViec) ? (params.tab as TabViec) : "tat-ca");
  // v1.012: tab -> thanh tren; loai viec / thoi han -> loc tren tieu de cot; tick chon -> lam nhanh hang loat o thanh day.
  const [locBd, setLocBd] = useState<{ key: number; F: Loc }>({ key: 0, F: {} });
  const datLoc = (F: Loc) => setLocBd((x) => ({ key: x.key + 1, F }));
  const [chon, setChon] = useState<Set<string | number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [loiHl, setLoiHl] = useState<string | null>(null);
  const [dangTai, setDangTai] = useState(false);

  const all = viec?.rows ?? [];
  const homNay = homNayVN();

  const rows = useMemo(() => {
    let ds = tab === "tat-ca" ? all : all.filter((r) => r.tab === tab);
    return [...ds].sort((a, b) => Number(b.qua_han) - Number(a.qua_han) || a.thoi_gian.localeCompare(b.thoi_gian));
  }, [all, tab]);

  const choDuyet = all.filter((r) => r.tab === "cho-duyet");
  const choNhan = all.filter((r) => r.tab === "ban-giao" || r.tab === "cap-phat");
  const moiHomNay = (ds: typeof all) => ds.filter((r) => r.thoi_gian.startsWith(homNay)).length;
  const quaHan = viec?.qua_han ?? 0;

  useThanhTren(
    {
      tieuDe: t("Việc cần làm"),
      tabs: [
        { k: "tat-ca", l: t("Tất cả"), c: viec?.tabs["tat-ca"] ?? 0 },
        { k: "cho-duyet", l: t("Chờ duyệt"), c: viec?.tabs["cho-duyet"] ?? 0 },
        { k: "cap-phat", l: t("Cấp phát"), c: viec?.tabs["cap-phat"] ?? 0 },
        { k: "ban-giao", l: t("Bàn giao"), c: viec?.tabs["ban-giao"] ?? 0 },
        { k: "khac", l: t("Khác"), c: viec?.tabs.khac ?? 0 },
      ],
      tab,
      onTab: (k) => { setTab(k as TabViec); setChon(new Set()); },
    },
    [tab, viec],
  );
  // Lam nhanh hang loat: chi cac viec co thao tac 1 cham (duyet / nhan / xac nhan); viec can nhap thong tin thi mo phieu.
  const daChon = all.filter((r) => chon.has(r.key));
  const lamDuoc = daChon.filter((r) => NHANH[r.hanh_dong]);
  async function lamNhanhHangLoat() {
    setBusy(true);
    setLoiHl(null);
    let ok = 0;
    for (const r of lamDuoc) {
      try {
        await api.post(NHANH[r.hanh_dong]!.path(encodeURIComponent(r.id)), {});
        ok++;
      } catch (e) {
        setLoiHl(t("Dừng ở {ma}: {loi}", { ma: r.ma_phieu ?? r.id.slice(0, 8), loi: thongBaoLoi(e) }));
        break;
      }
    }
    baoThayDoi();
    await reload();
    setChon(new Set());
    setBusy(false);
    if (ok) setLoiHl((x) => x ?? null);
  }

  return (
    <div className="dashboard-container">
      {loi && <div className="alert alert-error">{t("Không tải được danh sách việc - thử làm mới.")}</div>}

      <div className="kpi-grid kpi-grid-4">
        <KpiCard
          tone="cyan"
          icon={<ClipboardCheck size={20} className="text-white" />}
          watermark={<ClipboardCheck size={52} />}
          label={t("Tổng việc cần làm")}
          value={fmtSo(all.length)}
          trend={
            <div className="kpi-trend trend-up">
              <span className="trend-bold">{fmtSo(moiHomNay(all))}</span>
              <span className="trend-sub">{t("việc phát sinh hôm nay")}</span>
            </div>
          }
          subtext={t("{x} việc khác (hoàn tất, kiểm kê, bị từ chối)", { x: fmtSo(viec?.tabs.khac ?? 0) })}
          onClick={() => setTab("tat-ca")}
        />
        <KpiCard
          tone="yellow"
          icon={<Clock size={20} className="text-white" />}
          watermark={<Clock size={52} />}
          label={t("Chờ Kế toán duyệt")}
          value={fmtSo(choDuyet.length)}
          trend={
            <div className="kpi-trend trend-warning">
              <span className="trend-bold">{fmtSo(moiHomNay(choDuyet))}</span>
              <span className="trend-sub">{t("phiếu mới tạo hôm nay")}</span>
            </div>
          }
          subtext={t("{x} phiếu chờ quá 48 giờ", { x: fmtSo(choDuyet.filter((r) => r.qua_han).length) })}
          onClick={() => setTab("cho-duyet")}
        />
        <KpiCard
          tone="blue"
          icon={<UserCheck size={20} className="text-white" />}
          watermark={<UserCheck size={52} />}
          label={t("Chờ bàn giao / nhận")}
          value={fmtSo(choNhan.length)}
          trend={
            <div className="kpi-trend">
              <span className="trend-bold">{fmtSo(viec?.tabs["cap-phat"] ?? 0)}</span>
              <span className="trend-sub">{t("cấp phát chờ xác nhận")}</span>
            </div>
          }
          subtext={t("{x} phiếu chuyển / điều chuyển chờ nhận", { x: fmtSo(viec?.tabs["ban-giao"] ?? 0) })}
          onClick={() => setTab("ban-giao")}
        />
        <KpiCard
          tone="red"
          icon={<AlertTriangle size={20} className="text-white" />}
          watermark={<AlertTriangle size={52} />}
          label={t("Quá hạn xử lý")}
          value={fmtSo(quaHan)}
          trend={
            <div className="kpi-trend trend-danger">
              <span className="trend-bold">{t("Quá 48 giờ")}</span>
              <span className="trend-sub">{t("chưa xử lý")}</span>
            </div>
          }
          subtext={quaHan ? t("Cần đôn đốc ngay") : t("Không có việc quá hạn")}
          onClick={() => datLoc({ han: [nhanQuaHan({ qua_han: true } as never)] })}
        />
      </div>

      {loiHl && <div className="alert alert-error">{loiHl}</div>}
      <div>
        <ViecTable
          key={`${tab}-${locBd.key}`}
          id="viec-can-lam"
          tieuDe={t("Danh sách công việc & phiếu cần xử lý")}
          lenTren
          rows={rows}
          coThaoTac
          chon={chon}
          onChon={setChon}
          locBanDau={locBd.F}
          trong={!viec ? t("Đang tải…") : t("Không có việc cần xử lý - bạn đã làm hết!")}
        />
      </div>

      <ThanhViec
        buoc={chon.size ? t("Đã chọn {x}", { x: fmtSo(chon.size) }) : t("Việc của tôi")}
        buocXanh={chon.size > 0}
        moTa={chon.size
          ? t("{x} việc làm nhanh được (duyệt / nhận / xác nhận); việc cần nhập lý do / thông tin thì mở phiếu", { x: fmtSo(lamDuoc.length) })
          : t("Tick nhiều dòng để duyệt / nhận / xác nhận hàng loạt; từ chối phải nhập lý do từng phiếu")}
        chinh={chon.size ? { label: <>{busy ? "…" : t("Làm nhanh {x} việc", { x: fmtSo(lamDuoc.length) })} ›</>, onClick: lamNhanhHangLoat, tat: busy || !lamDuoc.length } : null}
        phu={chon.size ? [{ label: t("Bỏ chọn"), onClick: () => setChon(new Set()) }] : []}
      />
    </div>
  );
}
