const spines = [
  ["58%", "#2f6b4f"], ["82%", "#8bb04a"], ["70%", "#1f4a37"], ["96%", "#5f8f3e"], ["64%", "#e2bc3a"],
  ["88%", "#2f6b4f"], ["52%", "#a9c46c"], ["76%", "#3f7d5a"], ["90%", "#8bb04a"], ["68%", "#1f4a37"],
];

export default function Shelf() {
  return (
    <div className="shelf" aria-hidden="true">
      {spines.map(([h, c], i) => <i key={i} style={{ "--h": h, "--c": c } as React.CSSProperties} />)}
    </div>
  );
}
