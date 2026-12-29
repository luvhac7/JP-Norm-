export function PipelineStep({
  stage,
  title,
  items,
  isLast = false,
}: {
  stage?: string;
  title: string;
  items: string[];
  isLast?: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center w-full max-w-2xl mx-auto">
      <div className="w-full bg-white border-2 border-black p-5 rounded-lg shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] group hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[10px_10px_0px_0px_rgba(37,99,235,1)] transition-all duration-200">
        <div className="flex items-center gap-3 mb-3 border-b border-gray-100 pb-2">
          {stage && (
            <span className="bg-blue-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">
              {stage}
            </span>
          )}
          <h3 className="text-xs font-black uppercase tracking-widest text-gray-900">{title}</h3>
        </div>
        <ul className="space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-[11px] text-gray-600 font-medium">
              <span className="text-blue-500 mt-1">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      {!isLast && (
        <div className="h-10 w-0.5 bg-black my-1 relative">
          <div className="absolute -bottom-1 -left-[3px] w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-black"></div>
        </div>
      )}
    </div>
  );
}
