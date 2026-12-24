import { Hono } from "hono";
import type { Env } from "../types";
import { verifySessionMiddleware } from "../middleware/session";
import { loadUser } from "../middleware/loadUser";
import { requireAdmin } from "../middleware/requireAdmin";
import { dayViec, ghiNhatKy, thuKhoa } from "../lib/congNhiemVu";
import { nowVN } from "../lib/vnTime";

// Man Admin "App Nhiem vu" (3TNV-2601316): thu khoa, bat / tat gui, day tay, nhat ky gui. Khoa KHONG bao gio tra ve client.
const app = new Hono<{ Bindings: Env }>();
app.use("*", verifySessionMiddleware, loadUser, requireAdmin);

app.get("/", async (c) => {
  const [ch, cuoi, loi, log] = await c.env.DB.batch<Record<string, unknown>>([
    c.env.DB.prepare("SELECT bat, nguoi_bat, luc_bat FROM cong_nhiem_vu WHERE id = 1"),
    c.env.DB.prepare("SELECT luc, kieu, so_nguoi, so_viec FROM cong_nhiem_vu_log WHERE ok = 1 AND so_nguoi IS NOT NULL ORDER BY id DESC LIMIT 1"),
    c.env.DB.prepare("SELECT luc, kieu, loi FROM cong_nhiem_vu_log WHERE ok = 0 ORDER BY id DESC LIMIT 1"),
    c.env.DB.prepare("SELECT id, luc, kieu, phieu, so_nguoi, so_viec, them, go, viec_moi, khong_ro, ok, loi, nguoi_bam FROM cong_nhiem_vu_log ORDER BY id DESC LIMIT 500"),
  ]);
  return c.json({ co_khoa: !!c.env.TASK_FEED_KEY, ...ch.results[0], bat: !!ch.results[0]?.bat, lan_cuoi: cuoi.results[0] ?? null, loi_cuoi: loi.results[0] ?? null, nhat_ky: log.results });
});

app.post("/thu-khoa", async (c) => {
  const kq = await thuKhoa(c.env);
  await ghiNhatKy(c.env.DB, { kieu: "Thu khoa", ok: kq.ok, loi: kq.loi, nguoi_bam: c.get("user").email });
  return c.json(kq);
});

app.post("/bat", async (c) => {
  const body = await c.req.json<{ bat?: boolean }>().catch(() => null);
  if (typeof body?.bat !== "boolean") return c.json({ error: "INVALID_BODY" }, 400);
  const email = c.get("user").email;
  if (body.bat) {
    const kq = await thuKhoa(c.env); // khoa hong thi khong cho bat
    if (!kq.ok) {
      await ghiNhatKy(c.env.DB, { kieu: "Bat", ok: false, loi: kq.loi, nguoi_bam: email });
      return c.json({ ok: false, loi: kq.loi });
    }
  }
  await c.env.DB.prepare("UPDATE cong_nhiem_vu SET bat = ?, nguoi_bat = ?, luc_bat = ? WHERE id = 1").bind(body.bat ? 1 : 0, email, nowVN()).run();
  await ghiNhatKy(c.env.DB, { kieu: body.bat ? "Bat" : "Tat", ok: true, nguoi_bam: email });
  return c.json(body.bat ? await dayViec(c.env, "Day tay", email) : { ok: true });
});

app.post("/day", async (c) => c.json(await dayViec(c.env, "Day tay", c.get("user").email)));

export default app;
