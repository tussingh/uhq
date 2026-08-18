import { useState, useEffect } from "react";
import { Plus, Trash2, Wallet, IndianRupee } from "lucide-react";
import { MONO_FONT, inputCls } from "../constants";
import { fmtDate } from "../utils";
import { useData } from "../context/DataContext";
import { api } from "../api";
import { ScreenHeader, EmptyState, StatBox } from "./ui";

export default function PaymentsScreen() {
  const { players, refresh } = useData();
  const [paymentData, setPaymentData] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [expandedMatch, setExpandedMatch] = useState(null);

  async function loadPayments() {
    try {
      const data = await api.getPayments();
      setPaymentData(data);
    } catch {
      setPaymentData([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadPayments(); }, []);

  const totalFee       = paymentData.reduce((s, m) => s + (m.groundFee || 0), 0);
  const totalCollected = paymentData.reduce((s, m) => s + m.payments.reduce((s2, p) => s2 + (p.amount || 0), 0), 0);
  const net            = totalCollected - totalFee;

  async function handleAddPayment(matchId) {
    const playerName = window.prompt("Player name or select — type name:");
    if (!playerName?.trim()) return;
    const player = players.find((p) => p.name.toLowerCase().includes(playerName.toLowerCase()));
    if (!player) { alert("Player not found. Check spelling."); return; }
    const amount = parseFloat(window.prompt(`Amount paid by ${player.name} (₹)?`));
    if (isNaN(amount)) return;
    await api.addPayment({ matchId, playerId: player.id, amount });
    await loadPayments();
  }

  async function handleDeletePayment(id) {
    if (!window.confirm("Remove this payment?")) return;
    await api.deletePayment(id);
    await loadPayments();
  }

  async function handleSetGroundFee(matchId, current) {
    const fee = parseFloat(window.prompt("Ground fee for this match (₹)?", current || "0"));
    if (isNaN(fee)) return;
    await api.setGroundFee(matchId, fee);
    await loadPayments();
    await refresh();
  }

  if (loading) return <div className="pb-24"><ScreenHeader title="Payments" /><p className="text-sm text-stone-400 text-center py-16">Loading…</p></div>;

  return (
    <div className="pb-24">
      <ScreenHeader title="Payments" />

      {/* Summary tiles */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-3 gap-2">
          <StatBox label="Ground fees" value={`₹${totalFee}`} />
          <StatBox label="Collected"   value={`₹${totalCollected}`} />
          <StatBox label="Net"         value={`${net < 0 ? "−" : "+"}₹${Math.abs(net)}`} />
        </div>
      </div>

      <div className="px-4 pt-4 space-y-3">
        {paymentData.length === 0
          ? <EmptyState icon={Wallet} title="No payments yet" subtitle="Expand a match to add ground fee and player payments." />
          : paymentData.map((m) => {
              const collected = m.payments.reduce((s, p) => s + (p.amount || 0), 0);
              const bal       = collected - (m.groundFee || 0);
              const isOpen    = expandedMatch === m.matchId;

              return (
                <div key={m.matchId} className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                  {/* Match header row */}
                  <button onClick={() => setExpandedMatch(isOpen ? null : m.matchId)}
                    className="w-full flex items-center gap-3 px-3.5 py-3 text-left active:bg-stone-50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-900 truncate">vs {m.opponent || "—"}</p>
                      <p className="text-xs text-stone-500">{fmtDate(m.date)} · Fee ₹{m.groundFee || 0} · Collected ₹{collected}</p>
                    </div>
                    <span className={`text-sm font-semibold ${bal < 0 ? "text-red-600" : "text-green-700"}`} style={{ fontFamily: MONO_FONT }}>
                      {bal < 0 ? `−₹${Math.abs(bal)}` : `+₹${bal}`}
                    </span>
                  </button>

                  {/* Expanded payment detail */}
                  {isOpen && (
                    <div className="border-t border-stone-100 px-3.5 pb-3 pt-2 space-y-2">
                      <button onClick={() => handleSetGroundFee(m.matchId, m.groundFee)}
                        className="text-xs text-green-800 font-medium flex items-center gap-1">
                        <IndianRupee size={12} /> Set ground fee (currently ₹{m.groundFee || 0})
                      </button>

                      {m.payments.map((p) => (
                        <div key={p.id} className="flex items-center justify-between gap-2 bg-stone-50 rounded-lg px-2.5 py-2">
                          <span className="text-sm text-stone-800 flex-1 truncate">{p.playerName}</span>
                          <span className="text-sm font-semibold text-green-700" style={{ fontFamily: MONO_FONT }}>₹{p.amount}</span>
                          <button onClick={() => handleDeletePayment(p.id)} className="p-1 text-red-400"><Trash2 size={14} /></button>
                        </div>
                      ))}

                      <button onClick={() => handleAddPayment(m.matchId)}
                        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-dashed border-stone-300 text-xs text-stone-500 font-medium">
                        <Plus size={13} /> Add payment
                      </button>
                    </div>
                  )}
                </div>
              );
            })
        }
      </div>
    </div>
  );
}
