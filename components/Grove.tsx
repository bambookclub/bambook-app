const size = { g: [21, 4], l: [21, 4], y: [21, 4] };

/** One bamboo stalk per month, one segment per finished book. */
export default function Grove({ months, locale, label }: { months: number[]; locale: string; label: string }) {
  const max = Math.max(...months);
  const seg = Math.min(29, 186 / Math.max(max, 1));
  const name = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const month = (i: number) => name.format(new Date(Date.UTC(2026, i, 1))).replace(".", "").slice(0, 3);
  const base = 214;
  return (
    <svg className="grove" viewBox="0 0 366 248" role="img" aria-label={`${label}: ${months.map((n, i) => `${month(i)} ${n}`).join(", ")}`}>
      {months.map((n, i) => {
        const x = i * 30 + 7;
        const kind: keyof typeof size = n === max ? "y" : i % 2 ? "g" : "l";
        const top = base - n * seg;
        return (
          <g key={i}>
            {Array.from({ length: n }, (_, k) => (
              <image key={k} href={`/art/${kind}seg.png`} x={x} y={base - (k + 1) * seg} width={size[kind][0]} height={seg + size[kind][1]} preserveAspectRatio="none" />
            ))}
            {n > 0 && <image href={`/art/${kind}top.png`} x={x} y={top - 3} width={21} height={5} preserveAspectRatio="none" />}
            {n > 1 && i % 3 === 1 && <image href="/art/leaf.png" x={x + 14} y={top - 6} width={19} height={36} />}
            {n === 0 && <image href="/art/sprout.png" x={x + 2} y={base - 36} width={17} height={37} />}
            <text x={x + 10} y={245} textAnchor="middle">{month(i)}</text>
          </g>
        );
      })}
      <image href="/art/tray.png" x={0} y={base} width={366} height={16} preserveAspectRatio="none" />
    </svg>
  );
}
