import { describe,it,expect } from 'vitest';
import { readStorage, STORAGE_KEYS } from '../src/services/storage';
describe('storage',()=>{it('falls back if browser storage is unavailable',()=>{expect(readStorage(STORAGE_KEYS.favorites,[],Array.isArray)).toEqual([])});it('uses versioned keys',()=>{expect(Object.values(STORAGE_KEYS).every(k=>k.startsWith('bavi:v1:'))).toBe(true)})});
