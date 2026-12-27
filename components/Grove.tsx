/** How many books one piece of bamboo stands for. */
const perPiece = (months: number[]) => (Math.max(...months) > 12 ? 2 : 1);

/** One bamboo stalk per month, one segment per finished book. */
export default function Grove({ months, locale, label, unit }: { months: number[]; locale: string; label: string; unit: string }) {
  const max = Math.max(...months);
  // One piece of bamboo is one book; in a very busy year, two books.
  const per = perPiece(months);
  const pieces = Math.max(4, Math.ceil(max / per));
  const seg = Math.min(29, 186 / pieces);
  const unitHeight = seg / per;
  const step = per * Math.max(1, Math.ceil(pieces / 8));
  const top = Math.ceil((pieces * per) / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const name = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const month = (i: number) => name.format(new Date(Date.UTC(2026, i, 1))).replace(".", "").slice(0, 3);
  const base = 214;
  // No empty sky above a short grove: the picture starts just over the highest mark.
  const sky = Math.max(0, base - top * unitHeight - 26);
  return (
    <svg className="grove" viewBox={`0 ${sky} 394 ${248 - sky}`} role="img" aria-label={`${label}: ${months.map((n, i) => `${month(i)} ${n}`).join(", ")}`}>
      {ticks.map((v) => (
        <g key={v}>
          {v > 0 && <line x1={0} x2={370} y1={base - v * unitHeight} y2={base - v * unitHeight} />}
          <text x={392} y={base - v * unitHeight + 3.5} textAnchor="end">{v}</text>
        </g>
      ))}
      <text x={392} y={base - top * unitHeight - 12} textAnchor="end">{unit}</text>
      {months.map((n, i) => {
        const x = i * 30 + 7;
        const kind = n === max ? "y" : i % 2 ? "g" : "l";
        const tip = base - n * unitHeight;
        return (
          <g key={i}>
            {Array.from({ length: Math.ceil(n / per) }, (_, k) => {
              // With two books a piece, an odd last book gets half a piece.
              const height = Math.min(per, n - k * per) * unitHeight;
              return <image key={k} href={`/art/${kind}seg.png`} x={x} y={base - k * seg - height} width={21} height={height - 0.8} preserveAspectRatio="none" />;
            })}
            {n > 0 && <image href={`/art/${kind}top.png`} x={x} y={tip - 3} width={21} height={5} preserveAspectRatio="none" />}
            {n > 1 && i % 3 === 1 && <image href="/art/leaf.png" x={x + 14} y={tip - 6} width={19} height={36} />}
            {n === 0 && <image href="/art/sprout.png" x={x + 2} y={base - 36} width={17} height={37} />}
            <text x={x + 10} y={245} textAnchor="middle">{month(i)}</text>
          </g>
        );
      })}
      <image href="/art/tray.png" x={0} y={base} width={366} height={16} preserveAspectRatio="none" />
    </svg>
  );
}
