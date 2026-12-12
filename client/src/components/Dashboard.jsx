import { BriefcaseBusiness, CheckCircle2, Clock3, MessagesSquare } from "lucide-react";

const cards = [
  { label: "Total applications", key: "total", icon: BriefcaseBusiness, color: "bg-sky-50 text-sky-700" },
  { label: "Applied", key: "Applied", icon: Clock3, color: "bg-amber-50 text-amber-700" },
  { label: "Interviews", key: "Interview", icon: MessagesSquare, color: "bg-violet-50 text-violet-700" },
  { label: "Offers", key: "Selected", icon: CheckCircle2, color: "bg-emerald-50 text-emerald-700" },
];

export default function Dashboard({ summary }) {
  return (
    <section aria-label="Application statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, key, icon: Icon, color }) => (
        <article key={key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{label}</p>
            <span className={`rounded-xl p-2 ${color}`}><Icon size={18} aria-hidden="true" /></span>
          </div>
          <p className="mt-5 text-3xl font-semibold text-slate-950">
            {summary?.total === undefined ? "—" : summary[key] ?? summary.byStatus?.[key] ?? 0}
          </p>
        </article>
      ))}
    </section>
  );
}
