import { LayoutGrid, Trophy, Users, Award, Wallet, ChevronLeft } from "lucide-react";
import { DISPLAY_FONT, TABS, inputCls, labelCls } from "../constants";
import { resultMeta } from "../utils";

const TAB_ICONS = { LayoutGrid, Trophy, Users, Award, Wallet };

export function Avatar({ name, size = 9 }) {
  const initials = (name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const dim = `w-${size} h-${size}`;
  return (
    <div className={`${dim} shrink-0 rounded-full bg-green-900 text-amber-400 flex items-center justify-center font-semibold`}
      style={{ fontFamily: DISPLAY_FONT, fontSize: size >= 11 ? 15 : 12 }}>
      {initials || "?"}
    </div>
  );
}

export function Pill({ children, cls }) {
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-medium ${cls}`}>{children}</span>;
}

export function ResultPill({ result }) {
  const r = resultMeta(result);
  return <Pill cls={r.pillCls}>{r.label}</Pill>;
}

export function ScreenHeader({ title, onBack, right }) {
  return (
    <div className="sticky top-0 z-20 bg-stone-100/95 backdrop-blur border-b border-stone-200 px-4 py-3 flex items-center gap-2">
      {onBack && (
        <button onClick={onBack} className="p-1.5 -ml-1.5 rounded-full hover:bg-stone-200 text-stone-700">
          <ChevronLeft size={20} />
        </button>
      )}
      <h1 className="text-lg font-semibold text-stone-900 flex-1 truncate" style={{ fontFamily: DISPLAY_FONT }}>{title}</h1>
      {right}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-14 h-14 rounded-full bg-stone-200 flex items-center justify-center mb-3 text-stone-500">
        <Icon size={24} />
      </div>
      <p className="font-medium text-stone-800">{title}</p>
      {subtitle && <p className="text-sm text-stone-500 mt-1 max-w-xs">{subtitle}</p>}
      {actionLabel && (
        <button onClick={onAction} className="mt-4 px-4 py-2 rounded-lg bg-green-800 text-white text-sm font-medium hover:bg-green-900">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

export function StatBox({ label, value }) {
  return (
    <div className="bg-white border border-stone-200 rounded-lg py-2.5 text-center">
      <p className="text-base font-semibold text-stone-900 tabular-nums">{value}</p>
      <p className="text-[10px] text-stone-500 mt-0.5">{label}</p>
    </div>
  );
}

export function BottomNav({ tab, setTab, visibleTabs }) {
  const tabs = TABS.filter((t) => !visibleTabs || visibleTabs.includes(t.v));
  return (
    <div className="fixed bottom-0 inset-x-0 z-30">
      <div className="max-w-md mx-auto bg-white border-t border-stone-200 flex">
        {tabs.map((t) => {
          const Icon = TAB_ICONS[t.icon];
          const active = tab === t.v;
          return (
            <button key={t.v} onClick={() => setTab(t.v)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${active ? "text-green-800" : "text-stone-400"}`}>
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { inputCls };
