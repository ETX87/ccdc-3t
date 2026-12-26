// CONG NHIEM VU eOffice (3TNV-2601316, BRD thiet-ke/day-viec-can-lam-app-nhiem-vu.html): day "Viec can lam" cua tung nguoi len
// App Nhiem vu cong ty (tab Lien ket, khoi CCDC). Ma app "ccdc", khoa = secret TASK_FEED_KEY.
//
// Luon gui ANH CHUP DU (toanBo): gom TOAN BO viec cua MOI nguoi 1 lan roi gui - nguoi het viec gui items rong de cong xoa.
//   - Su kien: sau moi thao tac ghi thanh cong tren phieu (index.ts, waitUntil) - danh sach khong doi thi khong goi cong.
//   - Dinh ky: cron 15 phut gio lam viec + dem (bu lan loi, danh dau gap khi cham 48 gio) - LUON goi cong.
// Loi cong chi ghi nhat ky (cong_nhiem_vu_log), KHONG anh huong nghiep vu.
//
// !!! LUAT AI LAM VIEC GI phai GIONG layViecCanLam (routes/dashboard.ts) - doi 1 ben la phai doi ben kia. Khac co y:
//   - gop MOI cong ty nguoi do duoc phep (khong theo bo loc "cong ty dang xem"), tieu de co nhan [ma cong ty];
//   - vai Admin KHONG nhan viec theo vai (duyet cua Ke toan, viec cua HCNS) - chi viec ca nhan / thu kho / phieu minh lap;
//   - "Tai san hong" tach 1 dong / cong ty;
//   - CHI gui phieu tu GUI_TU_NGAY (chu he thong 26/12/2026: "chi gui thong bao tu thang 12") - phieu cu hon van hien trong app.
// Tieu de CHI co: nhan cong ty, ma phieu, viec can lam, so luong dong - khong gia tien, ghi chu, ly do, ten nguoi.
import type { Env } from "../types";
import { nowVN } from "./vnTime";

const CONG = "https://asia-southeast1-etx-nhan-su.cloudfunctions.net/taskFeedNhan";
const APP = "ccdc";
export const QUA_HAN_GIO_VIEC = 48;
const GIU_NHAT_KY_NGAY = 30;
const GUI_TU_NGAY = "2026-12-01";

export interface ViecCong { id: string; title: string; tag: string; link: string; han?: string; khan?: boolean; count?: number }
export interface NguoiViec { email: string; items: ViecCong[] }
export type KieuGui = "Dinh ky" | "Su kien" | "Day tay";
export interface KetQuaGui { ok: boolean; bo_qua?: "CHUA_CO_KHOA" | "DANG_TAT" | "KHONG_DOI"; nguoi?: number; viec?: number; viec_moi?: number; loi?: string }

const congGio = (t: string, gio: number) => new Date(Date.parse(`${t.slice(0, 19).replace(" ", "T")}Z`) + gio * 3600e3).toISOString().slice(0, 19).replace("T", " ");

const VIEC_CK: Record<string, string> = { "Nhap mua": "Duyệt nhập mua", "Dieu chinh": "Duyệt điều chỉnh tồn", "Chuyen kho": "Duyệt chuyển công ty" };
const VIEC_XL: Record<string, string> = { "Nhap mua": "Duyệt nhập tài sản", "Bao hong": "Duyệt báo hỏng", "Thanh ly": "Duyệt thanh lý", "Tieu huy": "Duyệt tiêu hủy" };

interface NguoiDung { email: string; vai_tro: string | null; ma_nv: string | null; congTy: Set<number>; tatCa: boolean; khoGan: Set<number> }
type R = Record<string, string | number | null>;

/** Gom viec cua MOI tai khoan dang hoat dong (chi tra nguoi CO viec, sap theo email de so sanh duoc 2 lan gom). */
export async function gomViec(env: Env): Promise<NguoiViec[]> {
  const db = env.DB;
  const bayGio = nowVN();
  const moc = congGio(bayGio, -QUA_HAN_GIO_VIEC);
  const SO_DONG = "(SELECT COUNT(*) FROM phieu_chuyen_kho_ct ct WHERE ct.phieu_id = p.id) AS n";
  const COT_CK = `p.id, p.ma_phieu, p.loai, p.trang_thai, p.created_at, p.updated_at, p.nguoi_lap, p.tu_kho_id, p.den_kho_id, p.den_nhan_vien_id, ${SO_DONG}`;
  const kq = await db.batch<R>([
    db.prepare("SELECT id, ma, mac_dinh FROM cong_ty WHERE bat_tat = 1 ORDER BY id"),
    db.prepare("SELECT email, vai_tro FROM users WHERE trang_thai_duyet = 'Da duyet' AND bi_khoa = 0"),
    db.prepare("SELECT ma_nv, cong_ty_id, email_dang_nhap, gmail FROM nhan_vien WHERE dang_lam_viec = 1 AND (email_dang_nhap IS NOT NULL OR gmail IS NOT NULL)"),
    db.prepare("SELECT email, cong_ty_id FROM user_cong_ty"),
    db.prepare("SELECT ma_nv, cong_ty_id FROM nhan_vien_cong_ty"),
    db.prepare("SELECT id, loai, nhan_vien_id, bat_tat, cong_ty_id FROM kho"),
    db.prepare("SELECT kho_id, email FROM kho_thu_kho"),
    db.prepare(`SELECT ${COT_CK} FROM phieu_chuyen_kho p WHERE p.trang_thai IN ('Cho ke toan duyet', 'Dang chuyen')`),
    db.prepare(`SELECT ${COT_CK} FROM phieu_chuyen_kho p WHERE p.loai = 'Cap phat NV' AND p.trang_thai = 'Da giao' AND p.da_xac_nhan = 0`),
    db.prepare(`SELECT ${COT_CK} FROM phieu_chuyen_kho p WHERE p.trang_thai IN ('Ke toan tu choi', 'Bi tu choi') AND p.da_xu_ly_tu_choi = 0`),
    db.prepare(
      `SELECT g.id, g.ma_phieu, g.loai_phieu, g.trang_thai_duyet, g.ngay_lap, g.nguoi_lap, g.tu_kho_id, g.den_kho_id, g.nhan_vien_id, g.nhan_vien_nhan_moi_id,
              (SELECT COUNT(*) FROM phieu_giao_nhan_ct ct WHERE ct.phieu_id = g.id) AS n,
              (SELECT c.cong_ty_id FROM phieu_giao_nhan_ct ct JOIN ccdc c ON c.id = ct.ccdc_id WHERE ct.phieu_id = g.id LIMIT 1) AS cong_ty_ts
       FROM phieu_giao_nhan g WHERE g.da_xac_nhan = 0 OR g.trang_thai_duyet = 'Cho ke toan duyet'`,
    ),
    db.prepare(
      `SELECT x.id, x.ma_phieu, x.loai, x.trang_thai, x.created_at, x.nguoi_de_xuat,
              (SELECT COUNT(*) FROM phieu_xu_ly_ts_ct ct WHERE ct.phieu_id = x.id) AS n,
              (SELECT group_concat(DISTINCT c.cong_ty_id) FROM phieu_xu_ly_ts_ct ct JOIN ccdc c ON c.id = ct.ccdc_id WHERE ct.phieu_id = x.id) AS cong_ty,
              (SELECT MAX(l.ngay_xu_ly) FROM phieu_xu_ly_ts_log l WHERE l.phieu_id = x.id) AS luc_xu_ly
       FROM phieu_xu_ly_ts x WHERE x.trang_thai IN ('Cho ke toan duyet', 'Da duyet', 'Tu choi')`,
    ),
    db.prepare("SELECT cong_ty_id, COUNT(*) AS n, MIN(updated_at) AS t FROM ccdc WHERE vo_hieu_hoa = 0 AND trang_thai_hien_tai = 'Hong' GROUP BY cong_ty_id"),
    db.prepare("SELECT id, ma_phieu, ngay_bat_dau, cong_ty_id FROM dot_kiem_ke WHERE trang_thai = 'Dang thuc hien'"),
  ]);
  const [congTy, users, nvs, uct, nvct, khos, thuKho, ckMo, cpNv, ckTuChoi, gns, xls, hong, kiemKe] = kq.map((k) => k.results);

  // ---- Tai khoan -> ho so nhan vien, cong ty duoc phep, kho (cung luat middleware/loadUser.ts + lib/quyen.ts)
  const maCt = new Map(congTy.map((c) => [Number(c.id), String(c.ma)]));
  const hoatDong = [...maCt.keys()];
  const macDinh = Number(congTy.find((c) => c.mac_dinh)?.id ?? hoatDong[0]);
  const them = <K,>(m: Map<K, Set<number>>, k: K, v: number) => void (m.get(k)?.add(v) ?? m.set(k, new Set([v])));
  const ctUser = new Map<string, Set<number>>();
  uct.forEach((r) => them(ctUser, String(r.email), Number(r.cong_ty_id)));
  const ctNv = new Map<string, Set<number>>();
  nvct.forEach((r) => them(ctNv, String(r.ma_nv), Number(r.cong_ty_id)));
  const kho = new Map(khos.map((k) => [Number(k.id), { loai: String(k.loai), nv: k.nhan_vien_id as string | null, bat: !!k.bat_tat, ct: Number(k.cong_ty_id) }]));
  const khoTheoEmail = new Map<string, Set<number>>();
  thuKho.forEach((r) => them(khoTheoEmail, String(r.email), Number(r.kho_id)));
  const nvTheoEmail = new Map<string, R>();
  const nvTheoGmail = new Map<string, R[]>();
  for (const n of nvs) {
    if (n.email_dang_nhap) {
      if (!nvTheoEmail.has(String(n.email_dang_nhap))) nvTheoEmail.set(String(n.email_dang_nhap), n);
    } else {
      const g = String(n.gmail).toLowerCase();
      nvTheoGmail.set(g, [...(nvTheoGmail.get(g) ?? []), n]);
    }
  }
  const nguoi: NguoiDung[] = users.map((u) => {
    const email = String(u.email);
    const cung = nvTheoGmail.get(email.toLowerCase());
    const nv = nvTheoEmail.get(email) ?? (cung?.length === 1 ? cung[0] : null);
    const maNv = nv ? String(nv.ma_nv) : null;
    const khoGan = new Set<number>(khoTheoEmail.get(email) ?? []);
    const tap = new Set<number>([...(ctUser.get(email) ?? []), ...(maNv ? (ctNv.get(maNv) ?? []) : [])]);
    khoGan.forEach((id) => kho.has(id) && tap.add(kho.get(id)!.ct));
    if (nv?.cong_ty_id != null) tap.add(Number(nv.cong_ty_id));
    if (!tap.size) tap.add(macDinh);
    if (maNv) kho.forEach((k, id) => k.nv === maNv && khoGan.add(id));
    const ct = new Set(u.vai_tro === "Admin" ? hoatDong : hoatDong.filter((id) => tap.has(id)));
    for (const id of khoGan) if (!kho.get(id)?.bat || !ct.has(kho.get(id)!.ct)) khoGan.delete(id);
    return { email, vai_tro: u.vai_tro as string | null, ma_nv: maNv, congTy: ct, tatCa: hoatDong.every((id) => ct.has(id)), khoGan };
  });
  const theoEmail = new Map(nguoi.map((n) => [n.email, n]));
  const theoNv = new Map<string, NguoiDung[]>();
  nguoi.forEach((n) => n.ma_nv && theoNv.set(n.ma_nv, [...(theoNv.get(n.ma_nv) ?? []), n]));
  const keToan = nguoi.filter((n) => n.vai_tro === "Ke toan");
  const hcns = nguoi.filter((n) => n.vai_tro === "HCNS");

  // ---- Gan viec
  const ds = new Map<string, ViecCong[]>();
  const goc = env.FRONTEND_URL.replace(/\/+$/, "");
  const giao = (n: NguoiDung, v: { id: string; ma?: string | null; viec: string; tag: string; ct: (number | null)[]; t: string; mo: string; luong?: string; count?: number; gap?: boolean }) => {
    if (v.ma && v.t < GUI_TU_NGAY) return; // phieu cu: khong gui sang App Nhiem vu
    const ct = v.ct.find((x) => x != null && n.congTy.has(x)) ?? v.ct.find((x) => x != null) ?? null;
    const dau = [ct != null && maCt.has(ct) ? `[${maCt.get(ct)}]` : "", v.ma ?? ""].filter(Boolean).join(" ");
    const muc = ds.get(n.email) ?? ds.set(n.email, []).get(n.email)!;
    if (muc.some((x) => x.id === v.id)) return;
    muc.push({
      id: v.id,
      tag: v.tag,
      title: [v.ma ? dau : `${dau} ${v.viec}`.trim(), v.ma ? v.viec : "", v.luong ?? ""].filter(Boolean).join(" · ").slice(0, 200),
      link: `${goc}/?viec=${encodeURIComponent(v.mo)}${ct != null ? `&ct=${ct}` : ""}`,
      // gap = dung co "qua han" cua man Viec can lam: mac dinh theo moc 48 gio; v.gap co san = loai viec khong tinh theo gio (khong gui han)
      ...(v.gap === undefined ? { han: congGio(v.t || bayGio, QUA_HAN_GIO_VIEC).slice(0, 10) } : {}),
      ...((v.gap ?? (!!v.t && v.t < moc)) ? { khan: true } : {}),
      ...(v.count ? { count: v.count } : {}),
    });
  };
  const s = (v: string | number | null | undefined) => (v == null ? "" : String(v));
  const ma = (r: R) => s(r.ma_phieu) || s(r.id).slice(0, 12);
  const ctKho = (id: string | number | null) => (id == null ? null : (kho.get(Number(id))?.ct ?? null));
  const matHang = (r: R) => `${Number(r.n)} mặt hàng`;
  const taiSan = (r: R) => `${Number(r.n)} tài sản`;
  const benNhan = (khoId: string | number | null) => {
    const k = khoId == null ? undefined : kho.get(Number(khoId));
    if (!k?.bat) return [];
    return nguoi.filter((n) => n.khoGan.has(Number(khoId)) || (n.vai_tro === "HCNS" && k.loai === "HCNS" && n.congTy.has(k.ct)));
  };

  for (const p of ckMo) {
    if (p.trang_thai === "Cho ke toan duyet") {
      // pham vi Ke toan 1 so cong ty = phieu co kho nguon / dich (tru kho mua hang ao) thuoc cong ty do
      const cts = [p.tu_kho_id, p.den_kho_id].filter((id) => id != null && kho.get(Number(id))?.loai !== "Mua hang").map(ctKho);
      for (const n of keToan) {
        if (n.email === p.nguoi_lap || !(n.tatCa || cts.some((c) => c != null && n.congTy.has(c)))) continue;
        giao(n, { id: `kt_ck:${p.id}`, ma: ma(p), viec: VIEC_CK[s(p.loai)] ?? "Duyệt phiếu", tag: "Duyệt", ct: cts, t: s(p.created_at), mo: `chuyen_kho:${p.id}`, luong: matHang(p) });
      }
    } else {
      for (const n of benNhan(p.den_kho_id))
        giao(n, { id: `nhan_kho:${p.id}`, ma: ma(p), viec: "Nhận chuyển kho", tag: "Nhận hàng", ct: [ctKho(p.den_kho_id)], t: s(p.created_at), mo: `chuyen_kho:${p.id}`, luong: matHang(p) });
    }
  }
  for (const p of cpNv) {
    const ct = ctKho(p.tu_kho_id);
    for (const n of theoNv.get(s(p.den_nhan_vien_id)) ?? [])
      if (ct != null && n.congTy.has(ct))
        giao(n, { id: `cp_nv:${p.id}`, ma: ma(p), viec: "Xác nhận nhận cấp phát tiêu hao", tag: "Xác nhận", ct: [ct], t: s(p.created_at), mo: `chuyen_kho:${p.id}`, luong: matHang(p) });
  }
  for (const p of ckTuChoi) {
    const ct = ctKho(p.tu_kho_id);
    const k = kho.get(Number(p.tu_kho_id));
    for (const n of nguoi) {
      const xuLy = n.email === p.nguoi_lap || n.khoGan.has(Number(p.tu_kho_id)) || (n.vai_tro === "HCNS" && !!k?.bat && (k.loai === "HCNS" || k.loai === "Mua hang"));
      if (xuLy && ct != null && n.congTy.has(ct))
        giao(n, { id: `tc_ck:${p.id}`, ma: ma(p), viec: "Phiếu bị từ chối, cần xử lý", tag: "Bị từ chối", gap: true, ct: [ct], t: s(p.updated_at), mo: `chuyen_kho:${p.id}` });
    }
  }
  for (const g of gns) {
    const tu = ctKho(g.tu_kho_id);
    const chung = { ma: ma(g), t: s(g.ngay_lap), mo: `giao_nhan:${g.id}`, luong: taiSan(g) };
    if (g.trang_thai_duyet === "Cho ke toan duyet" && g.tu_kho_id != null && g.den_kho_id != null)
      for (const n of keToan) if (n.email !== g.nguoi_lap && tu != null && n.congTy.has(tu)) giao(n, { ...chung, id: `kt_gn:${g.id}`, viec: "Duyệt chuyển công ty TSCĐ", tag: "Duyệt", ct: [tu] });
    if (g.loai_phieu === "Thu hoi" || g.loai_phieu === "Chuyen kho") {
      if (g.trang_thai_duyet != null && g.trang_thai_duyet !== "Da duyet") continue;
      for (const n of benNhan(g.den_kho_id))
        giao(n, { ...chung, id: `gn_kho:${g.id}`, viec: g.loai_phieu === "Thu hoi" ? "Nhận thu hồi TSCĐ về kho" : "Nhận chuyển TSCĐ về kho", tag: "Nhận hàng", ct: [ctKho(g.den_kho_id)] });
    } else {
      const capPhat = g.loai_phieu === "Cap phat";
      for (const n of theoNv.get(s(capPhat ? g.nhan_vien_id : g.nhan_vien_nhan_moi_id)) ?? [])
        if (g.tu_kho_id == null || (tu != null && n.congTy.has(tu)))
          giao(n, { ...chung, id: `gn_nv:${g.id}`, viec: capPhat ? "Xác nhận nhận cấp phát TSCĐ" : "Xác nhận nhận điều chuyển TSCĐ", tag: "Xác nhận", ct: [tu, g.cong_ty_ts == null ? null : Number(g.cong_ty_ts)] });
    }
  }
  const tuanTruoc = congGio(bayGio, -7 * 24);
  for (const x of xls) {
    const cts = s(x.cong_ty).split(",").filter(Boolean).map(Number);
    const trongCt = (n: NguoiDung) => cts.some((c) => n.congTy.has(c));
    const chung = { ma: ma(x), ct: cts, mo: `xu_ly:${x.id}`, luong: taiSan(x) };
    if (x.trang_thai === "Cho ke toan duyet") {
      for (const n of keToan) if (n.email !== x.nguoi_de_xuat && trongCt(n)) giao(n, { ...chung, id: `kt_xl:${x.id}`, viec: VIEC_XL[s(x.loai)] ?? "Duyệt phiếu", tag: "Duyệt", t: s(x.created_at) });
    } else if (x.trang_thai === "Da duyet") {
      if (x.loai === "Thanh ly" || x.loai === "Tieu huy")
        for (const n of hcns) if (trongCt(n)) giao(n, { ...chung, id: `hoan_tat:${x.id}`, viec: x.loai === "Thanh ly" ? "Hoàn tất thanh lý" : "Hoàn tất tiêu hủy", tag: "Hoàn tất", gap: false, t: s(x.created_at) });
    } else if (s(x.luc_xu_ly) >= tuanTruoc) {
      const n = theoEmail.get(s(x.nguoi_de_xuat));
      if (n && trongCt(n)) giao(n, { ...chung, id: `tc_xl:${x.id}`, viec: "Phiếu bị từ chối", tag: "Bị từ chối", gap: false, t: s(x.luc_xu_ly), luong: "" });
    }
  }
  for (const h of hong)
    for (const n of hcns)
      if (n.congTy.has(Number(h.cong_ty_id)))
        giao(n, { id: `hong:${h.cong_ty_id}`, viec: "Tài sản hỏng chờ xử lý", tag: "Xử lý", gap: false, ct: [Number(h.cong_ty_id)], t: s(h.t), mo: "hong", luong: taiSan(h), count: Number(h.n) });
  for (const d of kiemKe)
    for (const n of hcns)
      if (n.congTy.has(Number(d.cong_ty_id)))
        giao(n, { id: `kiem_ke:${d.id}`, ma: ma(d), viec: "Đợt kiểm kê đang thực hiện", tag: "Kiểm kê", gap: false, ct: [Number(d.cong_ty_id)], t: s(d.ngay_bat_dau), mo: `kiem_ke:${d.id}` });

  // gap len dau, roi viec cu truoc (cong giu toi da 20 dong / nguoi)
  return [...ds.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([email, items]) => ({
      email: email.toLowerCase(),
      items: items.sort((a, b) => Number(!!b.khan) - Number(!!a.khan) || (a.han ?? "9999").localeCompare(b.han ?? "9999") || (a.id < b.id ? -1 : 1)).slice(0, 200),
    }));
}

async function goiCong(env: Env, body: Record<string, unknown>): Promise<Record<string, unknown>> {
  let loi = "";
  for (let lan = 0; lan < 3; lan++) {
    if (lan) await new Promise((r) => setTimeout(r, 1000 * lan));
    try {
      const r = await fetch(env.TASK_FEED_URL || CONG, {
        method: "POST",
        headers: { "X-Api-Key": env.TASK_FEED_KEY!, "Content-Type": "application/json" },
        body: JSON.stringify({ app: APP, ...body }),
        signal: AbortSignal.timeout(20_000),
      });
      if (r.ok) {
        const j = (await r.json()) as Record<string, unknown>;
        if (j.ok === true) return j;
        throw new Error("CONG_TRA_LOI");
      }
      loi = `HTTP_${r.status}`;
      await r.body?.cancel();
      if (r.status < 500) break; // 400 / 401: thu lai cung vo ich
    } catch (e) {
      loi = (e instanceof Error ? e.message : String(e)).slice(0, 200);
    }
  }
  throw new Error(loi);
}

export async function ghiNhatKy(
  db: D1Database,
  r: { kieu: string; ok: boolean; phieu?: string; so_nguoi?: number; so_viec?: number; them?: number; go?: number; viec_moi?: number; khong_ro?: number; loi?: string; nguoi_bam?: string },
) {
  await db
    .prepare("INSERT INTO cong_nhiem_vu_log (luc, kieu, phieu, so_nguoi, so_viec, them, go, viec_moi, khong_ro, ok, loi, nguoi_bam) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(nowVN(), r.kieu, r.phieu || null, r.so_nguoi ?? null, r.so_viec ?? null, r.them ?? null, r.go ?? null, r.viec_moi ?? null, r.khong_ro ?? null, r.ok ? 1 : 0, r.loi ?? null, r.nguoi_bam ?? null)
    .run();
}

/** Thu khoa (khong ghi gi sang cong). */
export async function thuKhoa(env: Env): Promise<{ ok: boolean; loi?: string }> {
  if (!env.TASK_FEED_KEY) return { ok: false, loi: "CHUA_CO_KHOA" };
  try {
    await goiCong(env, { hanhDong: "thu" });
    return { ok: true };
  } catch (e) {
    return { ok: false, loi: (e as Error).message };
  }
}

const docAnhChup = (v: string | null | undefined): NguoiViec[] => {
  try {
    return v ? (JSON.parse(v) as NguoiViec[]) : [];
  } catch {
    return [];
  }
};

/** Gui anh chup du. Khong nem loi: moi loi nam trong ket qua + nhat ky. */
export async function dayViec(env: Env, kieu: KieuGui, nguoiBam?: string): Promise<KetQuaGui> {
  if (!env.TASK_FEED_KEY) return { ok: false, bo_qua: "CHUA_CO_KHOA" };
  const db = env.DB;
  const ch = await db.prepare("SELECT bat, anh_chup FROM cong_nhiem_vu WHERE id = 1").first<{ bat: number; anh_chup: string | null }>();
  if (!ch?.bat) return { ok: false, bo_qua: "DANG_TAT" };
  try {
    const ds = await gomViec(env);
    const anh = JSON.stringify(ds);
    if (kieu === "Su kien" && anh === ch.anh_chup) return { ok: true, bo_qua: "KHONG_DOI" };
    // so voi lan gui truoc: nguoi vua het viec -> gui items rong; dem dong them / go de ghi nhat ky
    const cu = docAnhChup(ch.anh_chup);
    const co = new Set(ds.map((d) => d.email));
    const nguoi = [...ds, ...cu.filter((d) => !co.has(d.email)).map((d) => ({ email: d.email, items: [] as ViecCong[] }))];
    const phang = (x: NguoiViec[]) => new Map(x.flatMap((d) => d.items.map((i) => [`${d.email}|${i.id}`, i.title.split(" · ")[0]] as const)));
    const moi = phang(ds);
    const truoc = phang(cu);
    const them = [...moi].filter(([k]) => !truoc.has(k));
    const go = [...truoc].filter(([k]) => !moi.has(k));
    const doi = [...new Set([...them, ...go].map(([, t]) => t))];
    const r = await goiCong(env, { toanBo: true, nguoi });
    await db.prepare("UPDATE cong_nhiem_vu SET anh_chup = ? WHERE id = 1").bind(anh).run();
    const viecMoi = Number(r.viecMoi ?? 0);
    await ghiNhatKy(db, {
      kieu, ok: true, so_nguoi: ds.length, so_viec: moi.size, them: them.length, go: go.length, viec_moi: viecMoi, nguoi_bam: nguoiBam,
      khong_ro: Array.isArray(r.khongRo) ? r.khongRo.length : 0,
      phieu: doi.slice(0, 3).join(", ") + (doi.length > 3 ? ` +${doi.length - 3}` : ""),
    });
    return { ok: true, nguoi: ds.length, viec: moi.size, viec_moi: viecMoi };
  } catch (e) {
    const loi = (e instanceof Error ? e.message : String(e)).slice(0, 200);
    console.error("[congNhiemVu]", loi);
    await ghiNhatKy(db, { kieu, ok: false, loi, nguoi_bam: nguoiBam }).catch(() => undefined);
    return { ok: false, loi };
  }
}

export async function donNhatKy(db: D1Database) {
  await db.prepare("DELETE FROM cong_nhiem_vu_log WHERE luc < ?").bind(congGio(nowVN(), -GIU_NHAT_KY_NGAY * 24)).run();
}
