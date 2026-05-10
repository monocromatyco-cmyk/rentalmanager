import { Tenant, Payment } from '../types';
import { formatCurrency, formatDate, getPeriodLabel } from '../helpers';

interface PaymentHistoryProps {
  tenant: Tenant;
  onViewReceipt: (payment: Payment) => void;
  onBack: () => void;
}

export default function PaymentHistory({ tenant, onViewReceipt, onBack }: PaymentHistoryProps) {
  const sortedPayments = [...tenant.payments].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const totalPaid = tenant.payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="animate-slide-up">
      <button onClick={onBack} className="text-blue-400 mb-4 flex items-center gap-1 hover:text-blue-300">
        <span>←</span> Volver
      </button>

      <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 mb-4">
        <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
          <span>📋</span> Historial de Pagos
        </h2>
        <p className="text-white/50 text-sm mb-4">
          {tenant.name} — Hab. #{tenant.roomNumber} — {getPeriodLabel(tenant.rentalPeriod)}
        </p>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3">
            <p className="text-blue-400 text-xs font-semibold uppercase">Total Pagado</p>
            <p className="text-blue-300 text-xl font-bold">{formatCurrency(totalPaid)}</p>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
            <p className="text-emerald-400 text-xs font-semibold uppercase">Pagos Realizados</p>
            <p className="text-emerald-300 text-xl font-bold">{tenant.payments.length}</p>
          </div>
        </div>

        {sortedPayments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-white/50">No hay pagos registrados</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedPayments.map((payment, index) => (
              <button
                key={payment.id}
                onClick={() => onViewReceipt(payment)}
                className="w-full bg-slate-700/50 hover:bg-slate-700/80 border border-slate-600 hover:border-blue-500/50 rounded-xl p-4 text-left transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-emerald-400 font-bold">{formatCurrency(payment.amount)}</span>
                      <span className="text-white/30 text-xs">#{sortedPayments.length - index}</span>
                    </div>
                    <p className="text-white/60 text-xs">{formatDate(payment.date)}</p>
                    <p className="text-white/40 text-xs mt-1">{payment.periodCovered}</p>
                    {payment.notes && (
                      <p className="text-amber-400/60 text-xs mt-1">📝 {payment.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-white/30 text-xs font-mono">{payment.receiptNumber}</span>
                    <span className="text-blue-400 text-xs mt-1">Ver recibo →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
