interface BarChartDatum {
  label: string;
  value: number;
}

export function SimpleBarChart({ data, valueFormatter }: { data: BarChartDatum[]; valueFormatter?: (v: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between text-xs text-muted">
            <span>{d.label}</span>
            <span className="font-semibold text-dark">{valueFormatter ? valueFormatter(d.value) : d.value}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-dark/5">
            <div
              className="h-full rounded-full bg-gradient-brand transition-all"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
