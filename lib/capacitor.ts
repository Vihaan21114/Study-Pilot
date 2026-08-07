export function isNativeApp(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const capacitor = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return capacitor?.isNativePlatform?.() === true;
}
