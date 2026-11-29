// TS: Interface untuk konfigurasi environment aplikasi yang aman (non-rahasia)
export interface AppEnv {
  readonly appName: string;
  readonly appVersion: string;
  readonly appAuthor: string;
}

function readEnvValue(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

export const env: AppEnv = {
  appName: readEnvValue(import.meta.env.VITE_APP_NAME, 'Manajer Tugas Kuliah'),
  appVersion: readEnvValue(import.meta.env.VITE_APP_VERSION, '1.0.0'),
  appAuthor: readEnvValue(import.meta.env.VITE_APP_AUTHOR, 'Sausan Syakira R'),
};
