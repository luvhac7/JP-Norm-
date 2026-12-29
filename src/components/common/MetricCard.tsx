export function MetricCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg">
      <p className="text-[10px] font-mono uppercase text-gray-400 tracking-wider mb-1">{label}</p>
      <p className="text-xl font-mono font-bold text-gray-800">{value}</p>
      {sub && <p className="text-[10px] text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
