import { useState, useEffect, useCallback } from 'react';
import { Tenant, Payment, View } from './types';
import { loadTenants, saveTenants } from './storage';
import Dashboard from './components/Dashboard';
import RoomDetail from './components/RoomDetail';
import TenantForm from './components/TenantForm';
import AddPayment from './components/AddPayment';
import PaymentHistory from './components/PaymentHistory';
import Receipt from './components/Receipt';
import ConfirmModal from './components/ConfirmModal';

interface AppState {
  view: View;
  selectedRoom: number | null;
  selectedPayment: Payment | null;
}

function App() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [state, setState] = useState<AppState>({
    view: 'dashboard',
    selectedRoom: null,
    selectedPayment: null,
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setTenants(loadTenants());
  }, []);

  useEffect(() => {
    if (tenants.length > 0) {
      saveTenants(tenants);
    }
  }, [tenants]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const activeTenantForRoom = (roomNumber: number): Tenant | null => {
    return tenants.find(t => t.roomNumber === roomNumber && t.active) || null;
  };

  const navigate = (view: View, roomNumber?: number, payment?: Payment) => {
    setState({
      view,
      selectedRoom: roomNumber ?? state.selectedRoom,
      selectedPayment: payment ?? null,
    });
  };

  const handleSaveTenant = (tenant: Tenant) => {
    setTenants(prev => {
      const existing = prev.findIndex(t => t.id === tenant.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = tenant;
        return updated;
      }
      return [...prev, tenant];
    });
    showToast('✅ Inquilino guardado correctamente');
    navigate('room-detail', tenant.roomNumber);
  };

  const handleAddPayment = (payment: Payment) => {
    if (!state.selectedRoom) return;
    const tenant = activeTenantForRoom(state.selectedRoom);
    if (!tenant) return;

    setTenants(prev =>
      prev.map(t =>
        t.id === tenant.id
          ? { ...t, payments: [...t.payments, payment] }
          : t
      )
    );
    showToast('💰 Pago registrado correctamente');
    navigate('receipt', state.selectedRoom, payment);
  };

  const handleDeactivateTenant = () => {
    if (!state.selectedRoom) return;
    const tenant = activeTenantForRoom(state.selectedRoom);
    if (!tenant) return;

    setTenants(prev =>
      prev.map(t =>
        t.id === tenant.id
          ? { ...t, active: false }
          : t
      )
    );
    showToast('🚪 Habitación desocupada');
    setShowConfirm(false);
    navigate('dashboard');
  };

  const renderView = () => {
    const room = state.selectedRoom;
    const tenant = room ? activeTenantForRoom(room) : null;

    switch (state.view) {
      case 'dashboard':
        return (
          <Dashboard
            tenants={tenants}
            onRoomClick={(roomNumber) => navigate('room-detail', roomNumber)}
          />
        );

      case 'room-detail':
        return room ? (
          <RoomDetail
            roomNumber={room}
            tenant={tenant}
            onAddTenant={() => navigate('add-tenant', room)}
            onEditTenant={() => navigate('edit-tenant', room)}
            onViewPayments={() => navigate('payment-history', room)}
            onAddPayment={() => navigate('add-payment', room)}
            onDeactivateTenant={() => setShowConfirm(true)}
            onBack={() => navigate('dashboard')}
          />
        ) : null;

      case 'add-tenant':
        return room ? (
          <TenantForm
            roomNumber={room}
            onSave={handleSaveTenant}
            onBack={() => navigate('room-detail', room)}
          />
        ) : null;

      case 'edit-tenant':
        return room && tenant ? (
          <TenantForm
            roomNumber={room}
            existingTenant={tenant}
            onSave={handleSaveTenant}
            onBack={() => navigate('room-detail', room)}
          />
        ) : null;

      case 'add-payment':
        return room && tenant ? (
          <AddPayment
            tenant={tenant}
            onSave={handleAddPayment}
            onBack={() => navigate('room-detail', room)}
          />
        ) : null;

      case 'payment-history':
        // Need to re-fetch tenant to get updated payments
        const currentTenant = room ? tenants.find(t => t.roomNumber === room && t.active) || null : null;
        return room && currentTenant ? (
          <PaymentHistory
            tenant={currentTenant}
            onViewReceipt={(payment) => navigate('receipt', room, payment)}
            onBack={() => navigate('room-detail', room)}
          />
        ) : null;

      case 'receipt':
        const receiptTenant = room ? tenants.find(t => t.roomNumber === room && t.active) || null : null;
        return room && receiptTenant && state.selectedPayment ? (
          <Receipt
            tenant={receiptTenant}
            payment={state.selectedPayment}
            onBack={() => navigate('payment-history', room)}
          />
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header - hidden when printing */}
      <header className="no-print bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 border-b border-blue-700/50 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="text-2xl">🏠</span>
              <div>
                <h1 className="text-white font-bold text-lg leading-tight">RentaControl</h1>
                <p className="text-blue-300/60 text-xs">Gestión de Habitaciones</p>
              </div>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-white/50 text-xs hidden sm:block">
                {tenants.filter(t => t.active).length} inquilinos activos
              </span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {renderView()}
      </main>

      {/* Confirm Modal */}
      {showConfirm && (
        <ConfirmModal
          title="🚪 Desocupar Habitación"
          message="¿Estás seguro de que deseas marcar esta habitación como desocupada? El historial del inquilino se conservará."
          confirmText="Sí, desocupar"
          cancelText="Cancelar"
          onConfirm={handleDeactivateTenant}
          onCancel={() => setShowConfirm(false)}
          danger
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 border border-slate-700 text-white px-6 py-3 rounded-2xl shadow-2xl animate-slide-up z-50">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
