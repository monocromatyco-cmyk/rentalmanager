import { Tenant } from '../types';
import { getTenantStatus, formatCurrency, formatDate, getPeriodLabel, getPeriodsOwed, getAmountOwed, getNextPaymentDate } from '../helpers';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface RoomDetailProps {
  roomNumber: number;
  tenant: Tenant | null;
  onAddTenant: () => void;
  onEditTenant: () => void;
  onViewPayments: () => void;
  onAddPayment: () => void;
  onDeactivateTenant: () => void;
  onBack: () => void;
}

export default function RoomDetail({
  roomNumber,
  tenant,
  onAddTenant,
  onEditTenant,
  onViewPayments,
  onAddPayment,
  onDeactivateTenant,
  onBack,
}: RoomDetailProps) {
  const status = tenant ? getTenantStatus(tenant) : null;
  const owed = tenant ? getPeriodsOwed(tenant) : 0;
  const amountOwed = tenant ? getAmountOwed(tenant) : 0;
  const nextPayment = tenant ? getNextPaymentDate(tenant) : null;

  return (
    <div className="animate-slide-up">
      <button onClick={onBack} className="text-blue-400 mb-4 flex items-center gap-1 hover:text-blue-300">
        <span>←</span> Volver al inicio
      </button>

      <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-3xl">{tenant ? '🏠' : '🔓'}</span>
            Habitación #{roomNumber}
          </h2>
          {status && (
            <span className={`px-3 py-1 rounded-full text-sm font-bold ${
              status === 'al_dia' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {status === 'al_dia' ? '✅ Al día' : '❌ Atrasado'}
            </span>
          )}
        </div>

        {!tenant ? (
          <div className="text-center py-8">
            <p className="text-6xl mb-4">🔑</p>
            <p className="text-white/60 mb-6">Esta habitación está disponible</p>
            <button
              onClick={onAddTenant}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              ➕ Asignar Inquilino
            </button>
          </div>
        ) : (
          <div>
            {/* Tenant Info */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-700/50 rounded-xl p-3">
                  <p className="text-white/50 text-xs uppercase">Nombre</p>
                  <p className="text-white font-semibold">{tenant.name}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3">
                  <p className="text-white/50 text-xs uppercase">Teléfono</p>
                  <p className="text-white font-semibold">{tenant.phone || '—'}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3">
                  <p className="text-white/50 text-xs uppercase">Email</p>
                  <p className="text-white font-semibold text-sm break-all">{tenant.email || '—'}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3">
                  <p className="text-white/50 text-xs uppercase">Periodo</p>
                  <p className="text-white font-semibold">{getPeriodLabel(tenant.rentalPeriod)}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3">
                  <p className="text-white/50 text-xs uppercase">Renta</p>
                  <p className="text-emerald-400 font-bold text-lg">{formatCurrency(tenant.rentAmount)}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3">
                  <p className="text-white/50 text-xs uppercase">Depósito</p>
                  <p className="text-white font-semibold">{formatCurrency(tenant.deposit)}</p>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3 col-span-2">
                  <p className="text-white/50 text-xs uppercase">Inicio de Contrato</p>
                  <p className="text-white font-semibold">{formatDate(tenant.contractStartDate)}</p>
                </div>
              </div>

              {/* Payment Status */}
              {status === 'atrasado' && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                  <p className="text-red-400 font-bold text-sm">⚠️ Pagos Atrasados</p>
                  <p className="text-red-300 text-sm">Debe {owed} periodo{owed > 1 ? 's' : ''}: {formatCurrency(amountOwed)}</p>
                </div>
              )}

              {nextPayment && (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                  <p className="text-blue-400 font-bold text-sm">📅 Próximo Pago</p>
                  <p className="text-blue-300 text-sm">
                    {format(nextPayment, "dd 'de' MMMM, yyyy", { locale: es })}
                  </p>
                </div>
              )}

              {tenant.notes && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                  <p className="text-amber-400 font-bold text-sm">📝 Notas</p>
                  <p className="text-amber-200 text-sm whitespace-pre-wrap">{tenant.notes}</p>
                </div>
              )}

              {/* Total Payments Summary */}
              <div className="bg-slate-700/50 rounded-xl p-4">
                <p className="text-white/50 text-xs uppercase mb-1">Pagos Realizados</p>
                <div className="flex items-center justify-between">
                  <p className="text-white font-bold text-xl">{tenant.payments.length}</p>
                  <p className="text-emerald-400 font-bold">
                    {formatCurrency(tenant.payments.reduce((sum, p) => sum + p.amount, 0))}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={onAddPayment}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                💰 Registrar Pago
              </button>
              <button
                onClick={onViewPayments}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                📋 Historial
              </button>
              <button
                onClick={onEditTenant}
                className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                ✏️ Editar
              </button>
              <button
                onClick={onDeactivateTenant}
                className="bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                🚪 Desocupar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
