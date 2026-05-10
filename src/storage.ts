import { Tenant } from './types';

const STORAGE_KEY = 'rentacontrol_tenants';

export function loadTenants(): Tenant[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading tenants:', e);
  }
  return [];
}

export function saveTenants(tenants: Tenant[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tenants));
  } catch (e) {
    console.error('Error saving tenants:', e);
  }
}
