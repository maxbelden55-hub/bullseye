export function StatsGrid({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <dl className="grid gap-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((it) => (
        <div key={it.label} className="flex flex-col items-center text-center">
          <dd className="tabular text-[1.6rem] font-black leading-tight tracking-tight">{it.value}</dd>
          <dt className="text-[0.72rem] font-semibold leading-tight text-muted">{it.label}</dt>
        </div>
      ))}
    </dl>
  );
}
