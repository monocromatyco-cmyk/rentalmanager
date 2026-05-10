import { Tenant, Payment } from '../types';
import { formatCurrency, formatDate, getPeriodLabel, generateEmailBody } from '../helpers';

interface ReceiptProps {
  tenant: Tenant;
  payment: Payment;
  onBack: () => void;
}

export default function Receipt({ tenant, payment, onBack }: ReceiptProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    const gmailUrl = generateEmailBody(tenant, payment);
    window.open(gmailUrl, '_blank');
  };

  return (
    <div className="animate-slide-up">
      {/* Action buttons - hidden when printing */}
      <div className="no-print">
        <button onClick={onBack} className="text-blue-400 mb-4 flex items-center gap-1 hover:text-blue-300">
          <span>←</span> Volver al historial
        </button>

        <div className="flex gap-3 mb-4">
          <button
            onClick={handlePrint}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            🖨️ Imprimir / PDF
          </button>
          <button
            onClick={handleEmail}
            className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            📧 Enviar por Gmail
          </button>
        </div>
      </div>

      {/* Receipt - printable */}
      <div className="bg-white rounded-2xl p-6 md:p-8 max-w-lg mx-auto" id="receipt">
        {/* Header */}
        <div className="text-center border-b-2 border-gray-200 pb-4 mb-4">
          <h1 className="text-2xl font-bold text-gray-800">🏠 RECIBO DE PAGO</h1>
          <p className="text-gray-500 text-sm mt-1">Control de Renta de Habitaciones</p>
        </div>

        {/* Receipt Number & Date */}
        <div className="flex justify-between items-center mb-6 bg-gray-50 rounded-xl p-3">
          <div>
            <p className="text-gray-500 text-xs uppercase font-semibold">No. de Recibo</p>
            <p className="text-gray-800 font-bold font-mono">{payment.receiptNumber}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-500 text-xs uppercase font-semibold">Fecha de Pago</p>
            <p className="text-gray-800 font-bold">{formatDate(payment.date)}</p>
          </div>
        </div>

        {/* Tenant Info */}
        <div className="mb-6">
          <h3 className="text-gray-500 text-xs uppercase font-semibold mb-2 tracking-wider">Datos del Inquilino</h3>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Nombre:</span>
              <span className="text-gray-800 font-semibold text-sm">{tenant.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Habitación:</span>
              <span className="text-gray-800 font-semibold text-sm">#{tenant.roomNumber}</span>
            </div>
            {tenant.phone && (
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Teléfono:</span>
                <span className="text-gray-800 font-semibold text-sm">{tenant.phone}</span>
              </div>
            )}
            {tenant.email && (
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Email:</span>
                <span className="text-gray-800 font-semibold text-sm">{tenant.email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Details */}
        <div className="mb-6">
          <h3 className="text-gray-500 text-xs uppercase font-semibold mb-2 tracking-wider">Detalles del Pago</h3>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Tipo de Renta:</span>
              <span className="text-gray-800 font-semibold text-sm">{getPeriodLabel(tenant.rentalPeriod)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Periodo Cubierto:</span>
              <span className="text-gray-800 font-semibold text-sm">{payment.periodCovered}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Inicio de Contrato:</span>
              <span className="text-gray-800 font-semibold text-sm">{formatDate(tenant.contractStartDate)}</span>
            </div>
            <div className="border-t border-gray-200 pt-2 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-bold">MONTO PAGADO:</span>
                <span className="text-emerald-600 font-bold text-xl">{formatCurrency(payment.amount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {(payment.notes || tenant.notes) && (
          <div className="mb-6">
            <h3 className="text-gray-500 text-xs uppercase font-semibold mb-2 tracking-wider">Notas</h3>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              {payment.notes && (
                <p className="text-gray-700 text-sm">
                  <span className="font-semibold">Pago:</span> {payment.notes}
                </p>
              )}
              {tenant.notes && (
                <p className="text-gray-700 text-sm mt-1">
                  <span className="font-semibold">General:</span> {tenant.notes}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Payment Summary */}
        <div className="mb-6">
          <h3 className="text-gray-500 text-xs uppercase font-semibold mb-2 tracking-wider">Resumen de Cuenta</h3>
          <div className="bg-gray-50 rounded-xl p-4 space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Total de pagos realizados:</span>
              <span className="text-gray-800 font-semibold text-sm">{tenant.payments.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Total acumulado pagado:</span>
              <span className="text-gray-800 font-semibold text-sm">
                {formatCurrency(tenant.payments.reduce((sum, p) => sum + p.amount, 0))}
              </span>
            </div>
            {tenant.deposit > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Depósito:</span>
                <span className="text-gray-800 font-semibold text-sm">{formatCurrency(tenant.deposit)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-gray-200 pt-4 text-center">
          <p className="text-gray-400 text-xs">Este recibo es comprobante de pago.</p>
          <p className="text-gray-400 text-xs mt-1">Generado por RentaControl</p>
        </div>

        {/* Signature lines */}
        <div className="grid grid-cols-2 gap-8 mt-8 pt-4">
          <div className="text-center">
            <div className="border-t border-gray-300 pt-2">
              <p className="text-gray-500 text-xs">Firma del Arrendador</p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-gray-300 pt-2">
              <p className="text-gray-500 text-xs">Firma del Inquilino</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
