// Re-export everything from localStorage for backward compatibility
export * from './local-storage';

// Export API client
export { apiClient } from './api-client';

// Feature flag to control which data layer to use
export const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

// Hybrid data service that switches between API and localStorage
import { storage } from './local-storage';
import { apiClient } from './api-client';

export const dataService = USE_API ? apiClient : storage;
