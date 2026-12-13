import { t } from "../lib/i18n";
import { APP_VERSION } from "../version";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Bell, ChevronLeft, CircleHelp, Home, LayoutGrid, type LucideIcon } from "lucide-react";
import { useAuth, useRefreshUser } from "../auth/AuthContext";
import { api } from "../api/client";
import { useNav } from "../lib/navigation";
import { khopMuc, menuCua, type MenuChild, type MenuItem } from "../lib/menu";
import { tenVaiTro } from "../lib/nhan";
import { useDuLieuChung } from "../lib/duLieuChung";
import { GlobalSearch } from "../components/GlobalSearch";
import { QrScanButton } from "../components/QrScanner";
import { NotificationBell } from "../components/NotificationBell";
import { ChonNgonNgu } from "../components/ChonNgonNgu";
import { ChonCongTy } from "../components/ChonCongTy";
import { CaiDatAppButton } from "../components/CaiDatAppButton";
import { useMoViec } from "../components/ChiTiet";
import { fmtNgayGio, fmtSo } from "../lib/format";
import { KhungCtx, TamTruot, type CauHinhTren } from "../gd/ThanhTren";
import type { AppUser } from "../types";
import { DEM_MENU } from "../lib/demMenu";
import { useKhiThayDoi } from "../lib/suKien";

/**
 * KHUNG 3 COT kieu Apple (v1.011, sep duyet demo docs/demo-apple/demo-ccdc-apple.html 11/12/2026).
 * Markup + class GIONG demo: div.gd#gd-goc > div.app > div.mbar (dien thoai) + nav.nav (cot 1 teal) + aside.side (cot 2) + main.main > header.top + div.scroll
 * CSS: gd/demo.css (tu sinh tu demo - KHONG sua tay) + gd/bo-sung.css + gd/apple-cu.css (lop phu cho cac man cu chua chuyen).
 * Menu lay tu lib/menu.ts (1 nguon): cot 1 = nhom "Tong quan" (cac muc don) + cac menu me; cot 2 = menu con cua nhom dang chon.
 * Trang day tieu de / tab / nut quay lai len thanh tren qua useThanhTren (gd/ThanhTren.tsx) - PageHeader cu tu lam viec nay.
 */
interface Nhom {
  key: string;
  label: string;
  icon: LucideIcon;
  muc: { label: string; icon?: LucideIcon; m: MenuItem | MenuChild; phan?: string; badgeKey?: string; mau?: "red" | "cam"; luonDem?: boolean; demKey?: string }[];
  duoi?: boolean;
}

function nhomTu(menu: MenuItem[]): Nhom[] {
  const don = menu.filter((m) => !m.children);
  const ds: Nhom[] = [];
  if (don.length) ds.push({ key: "tong", label: t("Tổng quan"), icon: Home, muc: don.map((m) => ({ label: m.label, icon: m.icon, m, badgeKey: m.badgeKey, mau: m.key === "canh-bao" ? ("cam" as const) : undefined })) });
  for (const m of menu.filter((x) => x.children)) {
    ds.push({
      key: m.key,
      label: m.key === "tscd" ? t("Tài sản") : m.key === "tieu-hao" ? t("Tiêu hao") : m.label,
      icon: m.icon,
      duoi: m.key === "cau-hinh",
      muc: m.children!.map((c) => ({ label: c.label, icon: c.icon, m: c, phan: c.phan, badgeKey: c.badgeKey, mau: c.mau, luonDem: c.luonDem, demKey: c.demKey })),
    });
  }
  return ds;
}

/** v1.013 tai lieu huong dan (PDF trong public/huong-dan, tao tu scripts/huong_dan) - vai = vai_tro duoc danh dau "cua ban" */
const HUONG_DAN: { l: string; f: string; vai: (string | null)[] }[] = [
  { l: t("Nhân viên — nhận tài sản, báo hỏng"), f: "Huong_dan_su_dung_CCDC_3T_Nhan_vien.pdf", vai: [null, ""] },
  { l: t("Quản lý — tài sản nhóm, cấp cho nhân viên"), f: "Huong_dan_su_dung_CCDC_3T_Quan_ly.pdf", vai: ["Quan ly"] },
  { l: t("HCNS / thủ kho — nhập, cấp phát, kho, kiểm kê"), f: "Huong_dan_su_dung_CCDC_3T_HCNS.pdf", vai: ["HCNS"] },
  { l: t("Kế toán — duyệt phiếu"), f: "Huong_dan_su_dung_CCDC_3T_Ke_toan.pdf", vai: ["Ke toan", "Admin"] },
];

const chuDau = (n: string) => n.split(" ").filter(Boolean).slice(-2).map((x) => x[0]).join("").toUpperCase();
const so = (v: number) => (v > 99 ? "99+" : String(v));

export function AppShell({ children }: { children: ReactNode }) {
  const state = useAuth();
  if (state.status !== "authenticated") return null;
  return <Khung user={state.user}>{children}</Khung>;
}

function Khung({ user, children }: { user: AppUser; children: ReactNode }) {
  const refreshUser = useRefreshUser();
  const { tab, params, navigate, quayLai } = useNav();
  const { badges } = useDuLieuChung();
  const [tren, setTren] = useState<CauHinhTren | null>(null);
  const [q, setQ] = useState("");
  const [soDock, setSoDock] = useState(0);
  const datDock = useCallback((d: number) => setSoDock((x) => x + d), []);
  const [toastTxt, setToastTxt] = useState<string | null>(null);
  const toastT = useRef<number>();
  const toast = useCallback((s: string) => {
    setToastTxt(s);
    clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToastTxt(null), 2000);
  }, []);
  const [tam, setTam] = useState<null | "luoi" | "taikhoan" | "thongbao" | "huongdan">(null);
  const { viec } = useDuLieuChung();
  const moViec = useMoViec();
  const [c2An, setC2An] = useState(() => localStorage.getItem("c2-an") === "1");
  useEffect(() => setTam(null), [tab, params]);

  const menu = menuCua(user);
  const dsNhom = nhomTu(menu);
  const khop = (m: MenuItem | MenuChild) => khopMuc(m, tab, params);
  const nhom = dsNhom.find((n) => n.muc.some((x) => khop(x.m))) ?? dsNhom.find((n) => n.muc.some((x) => x.m.tab === tab)) ?? dsNhom[0];
  // v1.014 so tong xam canh muc menu phu: chi dem cac muc cua nhom dang mo (lib/demMenu.ts - dung API + bo loc mac dinh cua tung man)
  const [demSo, setDemSo] = useState<Record<string, number | null>>({});
  const [lanDem, setLanDem] = useState(0);
  useKhiThayDoi(() => setLanDem((x) => x + 1));
  const khoaDem = (nhom?.muc ?? []).map((x) => x.demKey).filter((k): k is string => !!k && !!DEM_MENU[k]).join(",");
  useEffect(() => {
    if (!khoaDem) return;
    let huy = false;
    for (const k of khoaDem.split(",")) {
      DEM_MENU[k](user)
        .then((v) => { if (!huy) setDemSo((x) => ({ ...x, [k]: v })); })
        .catch(() => undefined);
    }
    return () => { huy = true; };
  }, [khoaDem, lanDem, user]);
  // v1.013: nhieu muc cung khop (vd "Cho toi nhan" cho_toi=1 va "Cap phat & dieu chuyen" cung tab giao-nhan) -> muc nhieu tham so nhat
  const soTs = (x: Nhom["muc"][number]) => Object.keys(x.m.params ?? {}).length;
  // so tren cot 1 = tong so cac muc con (bo muc lap trong nhom "Can xu ly" de khong dem 2 lan)
  const demNhom = (n: Nhom) => n.muc.reduce((s, x) => s + (x.badgeKey && !x.luonDem ? badges[x.badgeKey] ?? 0 : 0), 0);
  const mucDang = nhom?.muc.filter((x) => khop(x.m)).sort((a, b) => soTs(b) - soTs(a))[0] ?? nhom?.muc.find((x) => x.m.tab === tab);
  const moMuc = (x: Nhom["muc"][number]) => {
    const n = x.badgeKey ? badges[x.badgeKey] ?? 0 : 0;
    const bp = "badgeParams" in x.m ? x.m.badgeParams : undefined;
    navigate(x.m.tab!, n > 0 && bp ? { ...x.m.params, ...bp } : x.m.params);
  };
  const moNhom = (n: Nhom) => moMuc(n.muc[0]);
  const tieuDe = tren?.tieuDe ?? mucDang?.label ?? nhom?.label ?? "CCDC 3T";
  const back = tren?.back ?? quayLai;
  const ten = user.ten || user.email;

  async function dangXuat() {
    try {
      await api.post("/auth/logout");
    } finally {
      await refreshUser();
    }
  }

  const ctx = { datTren: setTren, q, datQ: setQ, datDock, toast };
  const tabsTren = tren?.tabs;
  return (
    <KhungCtx.Provider value={ctx}>
      <div className="gd" id="gd-goc">
        <div className={`app${c2An ? " c2off" : ""}`}>
          {/* dien thoai: thanh ung dung teal (cot 1 an) */}
          <div className="mbar">
            <img className="logo" src="/icon-192.png" alt="CCDC 3T" />
            <b>{nhom?.label}</b>
            <button className="ib" aria-label={t("Chuyển mục")} onClick={() => setTam("luoi")}>
              <LayoutGrid />
              {(badges["viec-can-lam"] ?? 0) > 0 && <span className="bd">{so(badges["viec-can-lam"])}</span>}
            </button>
            <span className="av" role="button" onClick={() => setTam("taikhoan")}>{chuDau(ten)}</span>
          </div>

          <nav className="nav" aria-label={t("Menu chính")}>
            <img className="logo" src="/icon-192.png" alt="CCDC 3T" title="Quản lý CCDC 3T" />
            {dsNhom.filter((n) => !n.duoi).map((n) => {
              const Icon = n.icon;
              const d = demNhom(n);
              return (
                <a key={n.key} role="button" className={n === nhom ? "on" : ""} title={n.label} onClick={() => moNhom(n)}>
                  <Icon />{n.label}{d > 0 && <span className="bd">{so(d)}</span>}
                </a>
              );
            })}
            <div className="sp" />
            {/* v1.013 (demo): Thong bao + Huong dan o chan cot 1 (chuong tren thanh tren chi con tren dien thoai) */}
            <a role="button" title={t("Thông báo")} onClick={() => setTam("thongbao")}>
              <Bell />{t("Thông báo")}{(badges["thong-bao"] ?? 0) > 0 && <span className="bd">{so(badges["thong-bao"])}</span>}
            </a>
            <a role="button" title={t("Hướng dẫn")} onClick={() => setTam("huongdan")}>
              <CircleHelp />{t("Hướng dẫn")}
            </a>
            {dsNhom.filter((n) => n.duoi).map((n) => {
              const Icon = n.icon;
              return (
                <a key={n.key} role="button" className={n === nhom ? "on" : ""} title={n.label} onClick={() => moNhom(n)}>
                  <Icon />{n.label}
                </a>
              );
            })}
            <a role="button" title={ten} onClick={() => setTam("taikhoan")}>
              <span className="av">{chuDau(ten)}</span>{ten.split(" ").pop()}
            </a>
          </nav>

          <aside className="side">
            <div className="shd">
              <b>{nhom?.label}</b>
              <button className="icb c2t" title={t("Thu gọn cột (rộng chỗ cho bảng)")} onClick={() => setC2An((v) => { localStorage.setItem("c2-an", v ? "0" : "1"); return !v; })}>«</button>
            </div>
            {nhom?.muc.map((x, i) => {
              const Icon = x.icon;
              const n = x.badgeKey ? badges[x.badgeKey] ?? 0 : 0;
              const dau = x.phan && x.phan !== nhom.muc[i - 1]?.phan;
              return (
                <div key={`${x.m.tab}-${JSON.stringify(x.m.params ?? {})}-${x.label}`} style={{ display: "contents" }}>
                  {dau && <div className="grp">{x.phan}</div>}
                  <button className={`it${x === mucDang ? " on" : ""}`} onClick={() => moMuc(x)}>
                    {Icon && <Icon />}<span className="l">{x.label}</span>
                    {n > 0 || x.luonDem ? <span className={`n${n > 0 ? ` ${x.mau ?? "red"}` : ""}`}>{so(n)}</span>
                      : x.demKey && demSo[x.demKey] != null ? <span className="n" title={t("Tổng số dòng của danh sách khi mở (theo bộ lọc mặc định)")}>{fmtSo(demSo[x.demKey]!)}</span> : null}
                  </button>
                </div>
              );
            })}
          </aside>

          <main className={`main${soDock ? "" : " nodock"}`}>
            <header className="top">
              {c2An && <button className="icb c2t" title={t("Mở cột menu")} onClick={() => { localStorage.setItem("c2-an", "0"); setC2An(false); }}>»</button>}
              {back && (
                <button className="icb" aria-label={t("Quay lại")} title={t("Quay lại màn trước")} onClick={back}>
                  <ChevronLeft size={18} />
                </button>
              )}
              <div className="ttl" title={tieuDe + (tren?.phu ? " · " + tren.phu : "")}>
                {tieuDe}{tren?.phu && <small>{tren.phu}</small>}
              </div>
              {tren?.truoc}
              {tabsTren && (
                <div className="tabs">
                  {tabsTren.map((x) => (
                    <button key={x.k} className={tren?.tab === x.k ? "on" : ""} onClick={() => tren?.onTab?.(x.k)}>
                      {x.l}{x.c !== "" && x.c != null && <span className={`c${x.red ? " red" : ""}`}>{x.c}</span>}
                    </button>
                  ))}
                </div>
              )}
              <div className="sp" />
              {tren?.sau}
              <div className="tb-tren" id="tb-tren" />
              <span className="tren-cty"><ChonCongTy /></span>
              <span className="tren-qr"><QrScanButton /></span>
              <span className="tren-chuong"><NotificationBell /></span>
              <div className="srch tren-tim"><GlobalSearch onQ={setQ} /></div>
              {tren?.boLoc && <button className="fbtn" aria-label={t("Bộ lọc")} onClick={tren.boLoc}>≡<span>{t("BỘ LỌC")}</span></button>}
            </header>
            <div className="scroll">
              <div className="gd-p man-cu">{children}</div>
            </div>
          </main>
        </div>

        {tam === "luoi" && (
          <>
            <div className="scrim open" onClick={() => setTam(null)} />
            <div className="sheet open" role="dialog" aria-label={t("Chuyển mục")}>
              <div className="grab" />
              <h5>{t("Chuyển mục")}</h5>
              <div className="mgrid">
                {dsNhom.map((n) => {
                  const Icon = n.icon;
                  const d = demNhom(n);
                  return (
                    <a key={n.key} role="button" className={n === nhom ? "on" : ""} onClick={() => moNhom(n)}>
                      <span className="ic"><Icon /></span>{n.label}{d > 0 && <span className="bd">{so(d)}</span>}
                    </a>
                  );
                })}
              </div>
            </div>
          </>
        )}
        {tam === "thongbao" && (
          <TamTruot tieuDe={t("Thông báo")} onClose={() => setTam(null)} nutOk={t("Xem tất cả việc ›")} onOk={() => { setTam(null); navigate("viec-can-lam"); }}>
            {!(viec?.rows.length) && <div className="empty">{t("Không có việc nào cần xử lý.")}</div>}
            {[...(viec?.rows ?? [])].sort((a, b) => Number(b.qua_han) - Number(a.qua_han) || b.thoi_gian.localeCompare(a.thoi_gian)).slice(0, 12).map((r) => (
              <div key={r.key} className="ev" role="button" style={{ cursor: "pointer" }} onClick={() => { setTam(null); moViec(r); }}>
                <i style={{ background: r.qua_han ? "#ff3b30" : r.tab === "cho-duyet" ? "#ff9500" : "#2fb350" }} />
                <div>
                  <b style={{ fontWeight: 600 }}>{r.loai}{r.ma_phieu ? ` · ${r.ma_phieu}` : ""}</b>
                  <div>{r.noi_dung}</div>
                  <div className="w">{fmtNgayGio(r.thoi_gian)}{r.qua_han ? ` · ${t("Quá hạn 48 giờ")}` : ""}</div>
                </div>
              </div>
            ))}
          </TamTruot>
        )}
        {tam === "huongdan" && (
          <TamTruot tieuDe={t("Hướng dẫn theo vai trò")} onClose={() => setTam(null)}>
            <div className="alist">
              {HUONG_DAN.map((h) => (
                <a key={h.f} className="btn" href={`/huong-dan/${h.f}`} target="_blank" rel="noreferrer">
                  {h.l}{h.vai.includes(user.vai_tro ?? "") ? ` · ${t("vai trò của bạn")}` : ""}
                </a>
              ))}
            </div>
            <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>{t("Tài liệu PDF mở ở thẻ mới; có thể tải về hoặc in.")}</div>
          </TamTruot>
        )}
        {tam === "taikhoan" && (
          <TamTruot tieuDe={t("Tài khoản")} onClose={() => setTam(null)} nutOk={t("Đăng xuất")} okCls="warn" onOk={dangXuat}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span className="av" style={{ width: 46, height: 46, fontSize: 16 }}>{chuDau(ten)}</span>
              <div>
                <b style={{ fontSize: 16 }}>{ten}</b>
                <div className="muted">{tenVaiTro(user.vai_tro)}</div>
                <div className="muted" style={{ fontSize: 12.5 }}>{user.email}</div>
              </div>
            </div>
            <div className="tk-dong">
              <span className="fl">{t("Công ty đang xem")}</span><ChonCongTy />
            </div>
            <div className="tk-dong">
              <span className="fl">{t("Ngôn ngữ")}</span><ChonNgonNgu />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              <button className="btn sm" onClick={() => { setTam(null); navigate("ca-nhan"); }}>{t("Tài sản của tôi")}</button>
              <button className="btn sm" onClick={() => { setTam(null); navigate("viec-can-lam"); }}><Bell size={14} /> {t("Việc cần làm")}</button>
            </div>
            <div className="tk-cai"><CaiDatAppButton onDone={() => setTam(null)} /></div>
            <div className="muted" style={{ marginTop: 14, fontSize: 12.5 }}>{t("Phiên bản")} v{APP_VERSION}</div>
          </TamTruot>
        )}
        <div className={`toast${toastTxt ? " show" : ""}`}>{toastTxt}</div>
      </div>
    </KhungCtx.Provider>
  );
}
