import { useState } from 'react';
import { Tenant, RentalPeriod } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface TenantFormProps {
  roomNumber: number;
  existingTenant?: Tenant | null;
  onSave: (tenant: Tenant) => void;
  onBack: () => void;
}

export default function TenantForm({ roomNumber, existingTenant, onSave, onBack }: TenantFormProps) {
  const [name, setName] = useState(existingTenant?.name || '');
  const [phone, setPhone] = useState(existingTenant?.phone || '');
  const [email, setEmail] = useState(existingTenant?.email || '');
  const [rentalPeriod, setRentalPeriod] = useState<RentalPeriod>(existingTenant?.rentalPeriod || 'mensual');
  const [rentAmount, setRentAmount] = useState(existingTenant?.rentAmount?.toString() || '');
  const [deposit, setDeposit] = useState(existingTenant?.deposit?.toString() || '0');
  const [contractStartDate, setContractStartDate] = useState(
    existingTenant?.contractStartDate || new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState(existingTenant?.notes || '');

  const isEditing = !!existingTenant;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !rentAmount) return;

    const tenant: Tenant = {
      id: existingTenant?.id || uuidv4(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      roomNumber,
      rentalPeriod,
      rentAmount: parseFloat(rentAmount),
      contractStartDate,
      deposit: parseFloat(deposit) || 0,
      notes: notes.trim(),
      payments: existingTenant?.payments || [],
      active: true,
      createdAt: existingTenant?.createdAt || new Date().toISOString(),
    };

    onSave(tenant);
  };

  const inputClass = "w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors";
  const labelClass = "block text-white/70 text-sm font-semibold mb-1";

  return (
    <div className="animate-slide-up">
      <button onClick={onBack} className="text-blue-400 mb-4 flex items-center gap-1 hover:text-blue-300">
        <span>←</span> Volver
      </button>

      <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <span>{isEditing ? '✏️' : '➕'}</span>
          {isEditing ? 'Editar Inquilino' : 'Nuevo Inquilino'} - Hab. #{roomNumber}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Nombre Completo *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Nombre del inquilino"
              className={inputClass}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Teléfono</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="10 dígitos"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Periodo de Renta *</label>
            <select
              value={rentalPeriod}
              onChange={e => setRentalPeriod(e.target.value as RentalPeriod)}
              className={inputClass}
            >
              <option value="diario">Diario</option>
              <option value="semanal">Semanal</option>
              <option value="quincenal">Quincenal</option>
              <option value="mensual">Mensual</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Monto de Renta *</label>
              <input
                type="number"
                value={rentAmount}
                onChange={e => setRentAmount(e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className={labelClass}>Depósito</label>
              <input
                type="number"
                value={deposit}
                onChange={e => setDeposit(e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Fecha de Inicio de Contrato *</label>
            <input
              type="date"
              value={contractStartDate}
              onChange={e => setContractStartDate(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Notas</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Observaciones, acuerdos especiales, etc."
              rows={3}
              className={inputClass + ' resize-none'}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-colors text-lg"
          >
            {isEditing ? '💾 Guardar Cambios' : '✅ Registrar Inquilino'}
          </button>
        </form>
      </div>
    </div>
  );
}
