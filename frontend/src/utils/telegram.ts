export function getTelegramInitData(): string | null {
  return window.Telegram?.WebApp?.initData || null;
}

export function isTelegramAvailable(): boolean {
  return !!window.Telegram?.WebApp;
}

export function getTelegramUser() {
  return window.Telegram?.WebApp?.initDataUnsafe?.user;
}

export function getTelegramTheme(): 'light' | 'dark' {
  return window.Telegram?.WebApp?.colorScheme || 'dark';
}

export function closeTelegramApp() {
  window.Telegram?.WebApp?.close();
}
