import { Tenant, Room } from '../types';
import { getTenantStatus, formatCurrency, getPeriodLabel, getPeriodsOwed } from '../helpers';

interface DashboardProps {
  tenants: Tenant[];
  onRoomClick: (roomNumber: number) => void;
}

export default function Dashboard({ tenants, onRoomClick }: DashboardProps) {
  const rooms: Room[] = Array.from({ length: 8 }, (_, i) => {
    const roomNum = i + 1;
    const tenant = tenants.find(t => t.roomNumber === roomNum && t.active) || null;
    return { number: roomNum, tenant };
  });

  const occupied = rooms.filter(r => r.tenant).length;
  const vacant = rooms.filter(r => !r.tenant).length;
  const behindCount = rooms.filter(r => r.tenant && getTenantStatus(r.tenant) === 'atrasado').length;
  const totalIncome = tenants
    .filter(t => t.active)
    .reduce((sum, t) => sum + t.payments.reduce((s, p) => s + p.amount, 0), 0);

  return (
    <div className="animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-4 text-white">
          <p className="text-xs opacity-80 uppercase tracking-wide">Ocupadas</p>
          <p className="text-3xl font-bold">{occupied}</p>
          <p className="text-xs opacity-60">de 8</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-4 text-white">
          <p className="text-xs opacity-80 uppercase tracking-wide">Disponibles</p>
          <p className="text-3xl font-bold">{vacant}</p>
          <p className="text-xs opacity-60">habitaciones</p>
        </div>
        <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-2xl p-4 text-white">
          <p className="text-xs opacity-80 uppercase tracking-wide">Atrasados</p>
          <p className="text-3xl font-bold">{behindCount}</p>
          <p className="text-xs opacity-60">inquilinos</p>
        </div>
        <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-4 text-white">
          <p className="text-xs opacity-80 uppercase tracking-wide">Ingresos</p>
          <p className="text-xl font-bold">{formatCurrency(totalIncome)}</p>
          <p className="text-xs opacity-60">total cobrado</p>
        </div>
      </div>

      {/* Rooms Grid */}
      <h2 className="text-white text-lg font-semibold mb-3 flex items-center gap-2">
        <span>🏠</span> Habitaciones
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {rooms.map(room => {
          const status = room.tenant ? getTenantStatus(room.tenant) : null;
          const owed = room.tenant ? getPeriodsOwed(room.tenant) : 0;
          
          return (
            <button
              key={room.number}
              onClick={() => onRoomClick(room.number)}
              className={`room-card rounded-2xl p-4 text-left border-2 transition-all cursor-pointer ${
                !room.tenant
                  ? 'bg-slate-800/60 border-slate-700 hover:border-emerald-500'
                  : status === 'al_dia'
                  ? 'bg-slate-800/60 border-emerald-500/50 hover:border-emerald-400'
                  : 'bg-slate-800/60 border-red-500/50 hover:border-red-400'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-3xl">
                  {!room.tenant ? '🔓' : status === 'al_dia' ? '🏠' : '⚠️'}
                </span>
                <span className="text-white/60 text-sm font-mono">#{room.number}</span>
              </div>
              
              {room.tenant ? (
                <div>
                  <p className="text-white font-semibold text-sm truncate">{room.tenant.name}</p>
                  <p className="text-white/60 text-xs">{getPeriodLabel(room.tenant.rentalPeriod)}</p>
                  <p className="text-white/80 text-sm font-medium">{formatCurrency(room.tenant.rentAmount)}</p>
                  <div className={`mt-2 text-xs font-semibold px-2 py-1 rounded-full text-center ${
                    status === 'al_dia' 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {status === 'al_dia' ? '✅ Al día' : `❌ Debe ${owed} pago${owed > 1 ? 's' : ''}`}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-emerald-400 font-semibold text-sm">Disponible</p>
                  <p className="text-white/40 text-xs">Toca para asignar</p>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
