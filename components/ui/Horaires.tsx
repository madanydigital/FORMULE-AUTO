import { site } from "@/data/site";

export function Horaires() {
  return (
    <>
      <dl>
        {site.hours.map((h) => (
          <div key={h.label} className="flex justify-between gap-4 border-b border-ligne py-2.5">
            <dt>{h.label}</dt>
            <dd className={`whitespace-nowrap tabular-nums ${h.closed ? "text-gris" : "font-bold"}`}>{h.value}</dd>
          </div>
        ))}
      </dl>
      {site.hoursProvisional && <p className="mt-2.5 text-[0.95rem] text-gris">Horaires provisoires</p>}
    </>
  );
}
