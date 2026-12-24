import { Hono } from "hono";
import type { Env } from "./types";
import auth from "./routes/auth";
import adminUsers from "./routes/adminUsers";
import nhomCcdc from "./routes/nhomCcdc";
import ccdc from "./routes/ccdc";
import nhanVien from "./routes/nhanVien";
import phieuGiaoNhan from "./routes/phieuGiaoNhan";
import dotKiemKe from "./routes/dotKiemKe";
import phieuXuLyTs from "./routes/phieuXuLyTs";
import vtTieuHao from "./routes/vtTieuHao";
import phieuChuyenKho from "./routes/phieuChuyenKho";
import kho from "./routes/kho";
import etxSync from "./routes/etxSync";
import { runEtxNhanSuSyncWithState } from "./lib/etxNhanSuSync";
import baoCao from "./routes/baoCao";
import dashboard from "./routes/dashboard";
import dinhKem from "./routes/dinhKem";
import settings from "./routes/settings";
import congTy from "./routes/congTy";
import congNhiemVu from "./routes/congNhiemVu";
import { dayViec, donNhatKy } from "./lib/congNhiemVu";
import baoCaoEmail, { guiBaoCaoDinhKy } from "./routes/baoCaoEmail";
import { chupSoLieu } from "./lib/thongKe";
import { nowVN } from "./lib/vnTime";
import { layCuaSoThongTin } from "./lib/cuaSoThongTin";
import { verifySessionMiddleware } from "./middleware/session";
import { loadUser } from "./middleware/loadUser";

const app = new Hono<{ Bindings: Env }>();

app.use("*", async (c, next) => {
  c.set("requestId", crypto.randomUUID());
  await next();
});

app.onError((err, c) => {
  const requestId = c.get("requestId");
  console.error(`[${requestId}]`, err);
  return c.json({ error: "INTERNAL_ERROR", requestId }, 500);
});

app.get("/api/health", (c) => c.json({ ok: true }));

// Cua so thong tin eOffice (2026-11-24, lib/cuaSoThongTin.ts): khong can dang nhap - hien ca o man dang nhap.
app.get("/api/cua-so", async (c) => c.json(await layCuaSoThongTin(c.env.CUA_SO_KHOA)));

// Day viec len App Nhiem vu (3TNV-2601316): moi thao tac GHI thanh cong tren phieu / tai san / kiem ke -> gom lai viec va gui NEN
// (waitUntil) - khong lam cham, khong lam hong thao tac cua nguoi dung. Danh sach khong doi thi lib tu bo qua.
const DOI_VIEC = /^\/api\/(phieu-chuyen-kho|phieu-giao-nhan|phieu-xu-ly-ts|dot-kiem-ke|ccdc)(\/|$)/;
app.use("/api/*", async (c, next) => {
  await next();
  if (c.req.method !== "GET" && c.res.ok && c.env.TASK_FEED_KEY && DOI_VIEC.test(c.req.path)) c.executionCtx.waitUntil(dayViec(c.env, "Su kien").catch((e) => console.error("[congNhiemVu]", e)));
});

app.route("/api/auth", auth);
app.route("/api/admin/users", adminUsers);
app.route("/api/nhom-ccdc", nhomCcdc);
app.route("/api/ccdc", ccdc);
app.route("/api/nhan-vien", nhanVien);
app.route("/api/phieu-giao-nhan", phieuGiaoNhan);
app.route("/api/dot-kiem-ke", dotKiemKe);
app.route("/api/phieu-xu-ly-ts", phieuXuLyTs);
app.route("/api/vt-tieu-hao", vtTieuHao);
app.route("/api/phieu-chuyen-kho", phieuChuyenKho);
app.route("/api/kho", kho);
app.route("/api/etx-sync", etxSync);
app.route("/api/bao-cao", baoCao);
app.route("/api/dashboard", dashboard);
app.route("/api/dinh-kem", dinhKem);
app.route("/api/settings", settings);
app.route("/api/cong-ty", congTy);
app.route("/api/bao-cao-email", baoCaoEmail);
app.route("/api/cong-nhiem-vu", congNhiemVu);

// v1.013: tai lieu huong dan PDF (anh chup du lieu that) - CHI nguoi da dang nhap moi tai duoc (wrangler run_worker_first
// co "/huong-dan/*"). File khong nam trong repo (.gitignore) - chep tu docs/ vao frontend/public/huong-dan truoc khi build/deploy.
app.get("/huong-dan/*", verifySessionMiddleware, loadUser, async (c) => {
  const r = await c.env.ASSETS.fetch(c.req.raw);
  if (!(r.headers.get("content-type") ?? "").includes("pdf")) return c.text("Tài liệu hướng dẫn chưa có trên bản này - liên hệ HCNS.", 404);
  return r;
});

app.get("*", (c) => c.env.ASSETS.fetch(c.req.raw));

// Cron (wrangler.jsonc triggers.crons):
//   "0 17 * * *" = 0h moi ngay gio VN:
//   - Hang ngay: chup so lieu tong quan (thong_ke_ngay) cho "% so voi ky truoc".
//   - Dong bo danh ba ETX + tu tao/duyet tai khoan (hang ngay tu 2026-09-30, truoc do chi Chu nhat).
//   "0 13 * * 4" = 20h toi thu 5 gio VN: gui bao cao email dinh ky (neu Admin bat tu dong).
//   CRON_VIEC = 15 phut / lan tu 7h den 18h45 gio VN moi ngay: gui lai toan bo viec len App Nhiem vu (+ 1 lan luc 0h).
const CRON_BAO_CAO = "0 13 * * 4";
const CRON_VIEC = "*/15 0-11 * * *";
export default {
  fetch: app.fetch,
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    if (controller.cron === CRON_BAO_CAO) {
      ctx.waitUntil(guiBaoCaoDinhKy(env).catch((e) => console.error("[guiBaoCaoDinhKy]", e)));
      return;
    }
    ctx.waitUntil(dayViec(env, "Dinh ky").catch((e) => console.error("[congNhiemVu]", e)));
    if (controller.cron === CRON_VIEC) return;
    ctx.waitUntil(donNhatKy(env.DB).catch((e) => console.error("[donNhatKy]", e)));
    ctx.waitUntil(chupSoLieu(env.DB, nowVN().slice(0, 10)).catch((e) => console.error("[chupSoLieu]", e)));
    // Dong bo ETX + tu tao tai khoan HANG NGAY (0h VN) - truoc 2026-09-30 chi chay Chu nhat.
    ctx.waitUntil(runEtxNhanSuSyncWithState(env, env.DB));
  },
} satisfies ExportedHandler<Env>;
