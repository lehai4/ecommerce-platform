import { formatRating } from "@/lib/format";

export const STAR_PATH = "m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z";

export default function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const row = (
    <svg width={size * 5} height={size} viewBox="0 0 120 24" fill="currentColor" aria-hidden className="block max-w-none">
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={STAR_PATH} transform={`translate(${i * 24} 0)`} />
      ))}
    </svg>
  );
  return (
    <span role="img" aria-label={`${formatRating(value)} trên 5 sao`} className="relative inline-block shrink-0">
      <span className="text-line">{row}</span>
      <span className="absolute inset-0 overflow-hidden text-star" style={{ width: `${(value / 5) * 100}%` }}>
        {row}
      </span>
    </span>
  );
}
