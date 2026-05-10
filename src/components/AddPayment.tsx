import { useState } from 'react';
import { Tenant, Payment } from '../types';
import { formatCurrency, getPeriodLabel, generateReceiptNumber } from '../helpers';
import { v4 as uuidv4 } from 'uuid';

interface AddPaymentProps {
  tenant: Tenant;
  onSave: (payment: Payment) => void;
  onBack: () => void;
}

export default function AddPayment({ tenant, onSave, onBack }: AddPaymentProps) {
  const [amount, setAmount] = useState(tenant.rentAmount.toString());
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [periodCovered, setPeriodCovered] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    const payment: Payment = {
      id: uuidv4(),
      amount: parseFloat(amount),
      date,
      periodCovered: periodCovered.trim() || `Pago ${getPeriodLabel(tenant.rentalPeriod).toLowerCase()} #${tenant.payments.length + 1}`,
      notes: notes.trim(),
      receiptNumber: generateReceiptNumber(),
    };

    onSave(payment);
  };

  const inputClass = "w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors";
  const labelClass = "block text-white/70 text-sm font-semibold mb-1";

  return (
    <div className="animate-slide-up">
      <button onClick={onBack} className="text-blue-400 mb-4 flex items-center gap-1 hover:text-blue-300">
        <span>←</span> Volver
      </button>

      <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <span>💰</span> Registrar Pago
        </h2>
        <p className="text-white/50 text-sm mb-6">
          {tenant.name} — Habitación #{tenant.roomNumber} — {getPeriodLabel(tenant.rentalPeriod)}
        </p>

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6">
          <p className="text-blue-400 text-sm font-semibold">Monto sugerido</p>
          <p className="text-blue-300 text-2xl font-bold">{formatCurrency(tenant.rentAmount)}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Monto del Pago *</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              min="0"
              step="0.01"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Fecha de Pago *</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Periodo Cubierto</label>
            <input
              type="text"
              value={periodCovered}
              onChange={e => setPeriodCovered(e.target.value)}
              placeholder={`Ej: Renta del 1 al 30 de enero`}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Notas del Pago</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Observaciones sobre el pago..."
              rows={2}
              className={inputClass + ' resize-none'}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-colors text-lg"
          >
            ✅ Registrar Pago
          </button>
        </form>
      </div>
    </div>
  );
}
