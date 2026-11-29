// TS: Generics sederhana untuk membaca data bertipe T dari localStorage secara aman
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw: string | null = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// TS: Generics sederhana untuk menyimpan data bertipe T ke localStorage
export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika storage penuh atau diblokir oleh mode privat browser
  }
}
