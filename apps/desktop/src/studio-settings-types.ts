export type StorageArea = { name: string; path: string; bytes: number; files: number; partial: boolean; unavailable?: boolean };
export type ProjectStorageArea = StorageArea & { availableBytes?: number };
export type StudioStorage = { profile: string; availableBytes?: number; areas: StorageArea[]; projects?: ProjectStorageArea[] };
/** The brand lives in the brand kits (Configuración › Brand kit); this channel only measures storage. */
export type StudioSettingsRequest = { action: 'storage'; projects?: { name: string; path: string }[] };
export type StudioSettingsResult = { storage?: StudioStorage };
