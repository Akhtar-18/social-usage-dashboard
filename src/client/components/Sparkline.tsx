interface Props {
  values: (number | null)[];
  label: string;
}

const W = 120;
const H = 28;

export default function Sparkline({ values, label }: Props) {
  const known = values.filter((v): v is number => v !== null);
  if (known.length < 2) return <span className="muted">—</span>;
  const min = Math.min(...known);
  const span = Math.max(...known) - min || 1;
  const x = (i: number) => (i / (values.length - 1)) * W;
  const y = (v: number) => H - 2 - ((v - min) / span) * (H - 4);
  let path = '';
  let pen = false;
  values.forEach((v, i) => {
    if (v === null) pen = false;
    else {
      path += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)} `;
      pen = true;
    }
  });
  return (
    <svg className="spark" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
