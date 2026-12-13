import { key, backupPrefix } from './storage.js';

// Keep the existing CIS 4100 namespace and adapt the same backup and recovery
// routines to an independent namespace for CIS 3050.
export function courseStorage(courseId, readStorage = () => globalThis.localStorage) {
  // v2: the CIS 3050 bank was replaced by the v2 question bank (new IDs), so it starts a fresh save.
  // The v1 save is left untouched in the browser.
  const prefix = courseId === 'cis3050' ? 'smartprep-cis3050-v2' : key;
  const mapKey = name => prefix + name.slice(key.length);
  return {
    get length() { return readStorage().length; },
    key(index) {
      const name = readStorage().key(index);
      return name?.startsWith(prefix + backupPrefix.slice(key.length)) ? key + name.slice(prefix.length) : null;
    },
    getItem(name) { return readStorage().getItem(mapKey(name)); },
    setItem(name, value) { readStorage().setItem(mapKey(name), value); },
  };
}
