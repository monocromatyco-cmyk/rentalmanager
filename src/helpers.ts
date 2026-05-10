import { RentalPeriod, Tenant, Payment } from './types';
import { addDays, addWeeks, addMonths, differenceInDays, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export function getPeriodLabel(period: RentalPeriod): string {
  const labels: Record<RentalPeriod, string> = {
    diario: 'Diario',
    semanal: 'Semanal',
    quincenal: 'Quincenal',
    mensual: 'Mensual',
  };
  return labels[period];
}

export function getPeriodDays(period: RentalPeriod): number {
  switch (period) {
    case 'diario': return 1;
    case 'semanal': return 7;
    case 'quincenal': return 15;
    case 'mensual': return 30;
  }
}

export function getNextPaymentDate(tenant: Tenant): Date {
  const startDate = parseISO(tenant.contractStartDate);
  const periodDays = getPeriodDays(tenant.rentalPeriod);
  const now = new Date();

  if (tenant.payments.length === 0) {
    // First payment is due at the start date + one period
    let dueDate = startDate;
    switch (tenant.rentalPeriod) {
      case 'diario':
        dueDate = addDays(startDate, 1);
        break;
      case 'semanal':
        dueDate = addWeeks(startDate, 1);
        break;
      case 'quincenal':
        dueDate = addDays(startDate, 15);
        break;
      case 'mensual':
        dueDate = addMonths(startDate, 1);
        break;
    }
    return dueDate;
  }

  // Calculate how many periods should have been paid
  const totalDaysSinceStart = differenceInDays(now, startDate);
  const periodsPassed = Math.floor(totalDaysSinceStart / periodDays);
  const periodsPaid = tenant.payments.length;

  if (periodsPaid >= periodsPassed) {
    // Paid up to date, next due is the next period
    let nextDue = startDate;
    for (let i = 0; i < periodsPaid + 1; i++) {
      switch (tenant.rentalPeriod) {
        case 'diario':
          nextDue = addDays(startDate, i + 1);
          break;
        case 'semanal':
          nextDue = addWeeks(startDate, i + 1);
          break;
        case 'quincenal':
          nextDue = addDays(startDate, (i + 1) * 15);
          break;
        case 'mensual':
          nextDue = addMonths(startDate, i + 1);
          break;
      }
    }
    return nextDue;
  } else {
    // Behind on payments
    let nextDue = startDate;
    for (let i = 0; i < periodsPaid + 1; i++) {
      switch (tenant.rentalPeriod) {
        case 'diario':
          nextDue = addDays(startDate, i + 1);
          break;
        case 'semanal':
          nextDue = addWeeks(startDate, i + 1);
          break;
        case 'quincenal':
          nextDue = addDays(startDate, (i + 1) * 15);
          break;
        case 'mensual':
          nextDue = addMonths(startDate, i + 1);
          break;
      }
    }
    return nextDue;
  }
}

export function getTenantStatus(tenant: Tenant): 'al_dia' | 'atrasado' {
  if (!tenant.active) return 'al_dia';
  
  const startDate = parseISO(tenant.contractStartDate);
  const now = new Date();
  const periodDays = getPeriodDays(tenant.rentalPeriod);
  
  const totalDaysSinceStart = differenceInDays(now, startDate);
  if (totalDaysSinceStart < 0) return 'al_dia'; // Contract hasn't started
  
  const periodsExpected = Math.floor(totalDaysSinceStart / periodDays);
  const periodsPaid = tenant.payments.length;
  
  return periodsPaid >= periodsExpected ? 'al_dia' : 'atrasado';
}

export function getPeriodsOwed(tenant: Tenant): number {
  const startDate = parseISO(tenant.contractStartDate);
  const now = new Date();
  const periodDays = getPeriodDays(tenant.rentalPeriod);
  
  const totalDaysSinceStart = differenceInDays(now, startDate);
  if (totalDaysSinceStart < 0) return 0;
  
  const periodsExpected = Math.floor(totalDaysSinceStart / periodDays);
  const periodsPaid = tenant.payments.length;
  
  return Math.max(0, periodsExpected - periodsPaid);
}

export function getAmountOwed(tenant: Tenant): number {
  return getPeriodsOwed(tenant) * tenant.rentAmount;
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "dd 'de' MMMM, yyyy", { locale: es });
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy');
  } catch {
    return dateStr;
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
}

export function generateReceiptNumber(): string {
  const now = new Date();
  const rand = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `RC-${format(now, 'yyyyMMdd')}-${rand}`;
}

export function generateEmailBody(tenant: Tenant, payment: Payment): string {
  const subject = encodeURIComponent(`Recibo de Pago - Habitación ${tenant.roomNumber} - ${payment.receiptNumber}`);
  const body = encodeURIComponent(
    `¡Gracias por su pago!\n\n` +
    `Estimado/a ${tenant.name},\n\n` +
    `Le confirmamos la recepción de su pago con los siguientes detalles:\n\n` +
    `📋 Recibo No: ${payment.receiptNumber}\n` +
    `🏠 Habitación: #${tenant.roomNumber}\n` +
    `💰 Monto: ${formatCurrency(payment.amount)}\n` +
    `📅 Fecha de pago: ${formatDate(payment.date)}\n` +
    `📆 Periodo cubierto: ${payment.periodCovered}\n` +
    `💳 Tipo de renta: ${getPeriodLabel(tenant.rentalPeriod)}\n` +
    (payment.notes ? `📝 Notas: ${payment.notes}\n` : '') +
    `\n¡Gracias por su puntualidad!\n` +
    `Saludos cordiales.`
  );
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(tenant.email)}&su=${subject}&body=${body}`;
}

export function generateMailtoLink(tenant: Tenant, payment: Payment): string {
  const subject = encodeURIComponent(`Recibo de Pago - Habitación ${tenant.roomNumber} - ${payment.receiptNumber}`);
  const body = encodeURIComponent(
    `¡Gracias por su pago!\n\n` +
    `Estimado/a ${tenant.name},\n\n` +
    `Le confirmamos la recepción de su pago con los siguientes detalles:\n\n` +
    `Recibo No: ${payment.receiptNumber}\n` +
    `Habitación: #${tenant.roomNumber}\n` +
    `Monto: ${formatCurrency(payment.amount)}\n` +
    `Fecha de pago: ${formatDate(payment.date)}\n` +
    `Periodo cubierto: ${payment.periodCovered}\n` +
    `Tipo de renta: ${getPeriodLabel(tenant.rentalPeriod)}\n` +
    (payment.notes ? `Notas: ${payment.notes}\n` : '') +
    `\nGracias por su puntualidad!\nSaludos cordiales.`
  );
  return `mailto:${encodeURIComponent(tenant.email)}?subject=${subject}&body=${body}`;
}
