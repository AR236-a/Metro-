import { TicketBooking, UserProfile } from '../types/metro';

const USER_STORAGE_KEY = 'dmrc_user_profile_v1';
const BOOKINGS_STORAGE_KEY = 'dmrc_user_bookings_v1';
const OFFLINE_PASS_KEY = 'dmrc_offline_passes_v1';

export const DEFAULT_USER: UserProfile = {
  id: 'usr-dmrc-883',
  name: 'Arnav Anand',
  email: 'arnavanand040@gmail.com',
  phone: '+91 98765 43210',
  preferredCity: 'delhi',
  smartCardNumber: '1004 8839 2190',
  smartCardBalance: 420.0,
  favouriteSeatType: 'window',
  favouriteCoachClass: 'general',
  savedRoutes: [
    {
      id: 'sr-1',
      name: 'Daily Office Commute',
      originId: 'rajiv-chowk',
      destinationId: 'millennium-city-centre',
    },
    {
      id: 'sr-2',
      name: 'Airport Express Route',
      originId: 'new-delhi',
      destinationId: 'igi-airport-t3',
    },
    {
      id: 'sr-3',
      name: 'Noida Tech Corridor',
      originId: 'kashmere-gate',
      destinationId: 'botanical-garden',
    },
  ],
  seatAlerts: [
    {
      id: 'alert-1',
      lineId: 'yellow',
      coachClass: 'executive',
      seatType: 'Window (Coach 6)',
      createdAt: '2026-08-25',
      active: true,
    },
  ],
  isGuest: false,
};

export function getStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveStoredUser(user: UserProfile): void {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (err) {
    console.error('Failed to save user profile', err);
  }
}

export function clearStoredUser(): void {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear user profile', err);
  }
}

export function getStoredBookings(): TicketBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveBooking(booking: TicketBooking): void {
  try {
    const existing = getStoredBookings();
    const updated = [booking, ...existing.filter((b) => b.pnr !== booking.pnr)];
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updated));

    // Also mirror to offline pass cache
    saveOfflineToWallet(booking);
  } catch (err) {
    console.error('Failed to save booking', err);
  }
}

export function saveOfflineToWallet(booking: TicketBooking): void {
  try {
    const raw = localStorage.getItem(OFFLINE_PASS_KEY);
    const passes: TicketBooking[] = raw ? JSON.parse(raw) : [];
    const updated = [booking, ...passes.filter((p) => p.pnr !== booking.pnr)];
    localStorage.setItem(OFFLINE_PASS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save offline pass', err);
  }
}

export function getOfflinePasses(): TicketBooking[] {
  try {
    const raw = localStorage.getItem(OFFLINE_PASS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function updateSmartCardBalance(delta: number): number {
  const user = getStoredUser() || DEFAULT_USER;
  user.smartCardBalance = Math.max(0, Number((user.smartCardBalance + delta).toFixed(2)));
  saveStoredUser(user);
  return user.smartCardBalance;
}
