export {
  createDocument,
  isDocumentShaped,
  DOCUMENT_KEY,
  SCHEMA_VERSION,
  type AdnotiaDocument,
  type Baseline,
  type ChildProfile,
  type FamilyState,
  type KernelDay,
  type KernelSettings,
  type KernelState,
  type ModuleSlice,
  type Question,
  type Space,
} from './document';
export {
  isLocalStorageAvailable,
  localStorageAdapter,
  memoryStorageAdapter,
  type StorageAdapter,
} from './adapters';
export {
  emptyDomains,
  routineBookOf,
  type DayLog,
  type DomainsState,
  type MedicationLog,
} from './domains';
export { DOMAIN_SLICES, LOG_TEXT, daysOfSlice, readSlice } from './addresses';
export { gatherLog, questionKey, readLog, type LogState } from './log';
export { plainJsonCodec, type DocumentCodec } from './codec';
export { createStore, type CreateStoreOptions, type KernelStore, type Store } from './store';
export {
  detectSchemaVersion,
  migrateDocument,
  migrateOneToTwo,
  migrateTwoToThree,
  schemaMigrations,
  type MigrationContext,
  type SchemaMigration,
} from './migrations/index';
