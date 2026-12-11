import { t } from "../lib/i18n";
import { useState, type MouseEvent } from "react";

/**
 * Ma / ID + nut sao chep ⧉ ben canh (luat chu he thong 08/12/2026: "cac vi tri co chua gia tri ID them nut copy ben canh").
 * Bam ⧉ -> chep DUNG ma (khong kem nhan), doi thanh ✓ 1,2 giay, KHONG mo dong / popup (chan lan click).
 * onMo: bam vao ma de mo chi tiet (ma hien kieu link). CSS: .ma / .cpy trong gd/demo.css (tu demo).
 */
export function MaCopy({ ma, onMo, title }: { ma: string | null | undefined; onMo?: () => void; title?: string }) {
  const [da, setDa] = useState(false);
  if (!ma) return <span className="muted">—</span>;
  const chep = (e: MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(ma).catch(() => undefined);
    setDa(true);
    window.setTimeout(() => setDa(false), 1200);
  };
  return (
    <span className="ma">
      {onMo ? (
        <b className="mono lk" role="button" tabIndex={0} title={title} onClick={(e) => { e.stopPropagation(); onMo(); }}
          onKeyDown={(e) => e.key === "Enter" && onMo()} style={{ cursor: "pointer" }}>{ma}</b>
      ) : (
        <b className="mono" title={title}>{ma}</b>
      )}
      <button type="button" className={`cpy${da ? " ok" : ""}`} onClick={chep} title={t("Sao chép {ma}", { ma })} aria-label={t("Sao chép")}>
        {da ? "✓" : "⧉"}
      </button>
    </span>
  );
}
