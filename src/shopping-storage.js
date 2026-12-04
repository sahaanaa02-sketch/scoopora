import { emptyShopping, loadShopping, saveShopping, serializeShopping, shoppingReducer, STORAGE_KEY } from './shopping'

export const storageMessages = {
  unavailable: 'Browser storage is unavailable. Changes stay in this tab and may be lost on reload.',
  unsupported: 'This browser has shopping data from a different version. Your changes stay in this tab to protect the saved data.',
  recovered: 'Unreadable shopping data was skipped. You can start a fresh cart.',
  conflict: 'Your shopping data changed in another tab. Review the latest cart and try the action again.',
  synced: 'Shopping data was updated from another tab.',
  unsaved: 'Another tab saved newer shopping data. Unsaved changes in this tab were not applied.',
}

export function readShopping(storage) {
  let raw
  try { raw = storage.getItem(STORAGE_KEY) }
  catch { return { raw: undefined, state: emptyShopping(), message: storageMessages.unavailable, writable: false } }
  let version
  if (raw !== null) {
    try { version = JSON.parse(raw)?.version } catch { /* Malformed data is safe to replace on the next successful action. */ }
  }
  const supported = raw === null || version === undefined || [1, 2].includes(version)
  const state = loadShopping({ getItem: () => raw })
  return {
    raw, state, writable: supported, legacy: version === 1,
    message: !supported ? storageMessages.unsupported : raw !== null && version === undefined ? storageMessages.recovered : '',
  }
}

export function refreshShopping(storage, current, actionPending = false) {
  const saved = readShopping(storage)
  if (saved.raw === undefined || saved.raw === current.raw) return current
  return {
    ...saved,
    message: saved.message || (current.unsaved ? storageMessages.unsaved : actionPending ? storageMessages.conflict : storageMessages.synced),
  }
}

export function updateShopping(storage, current, action) {
  const fresh = refreshShopping(storage, current, true)
  if (fresh !== current) return { record: fresh, applied: false }
  const state = shoppingReducer(current.state, action)
  if (state === current.state) return { record: current, applied: false }
  const after = refreshShopping(storage, current, true)
  if (after !== current) return { record: after, applied: false }
  if (!current.writable || !saveShopping(storage, state)) {
    return { record: { ...current, state, unsaved: true, message: current.writable ? storageMessages.unavailable : current.message }, applied: true }
  }
  const saved = readShopping(storage)
  if (saved.raw === undefined) {
    return { record: { ...current, state, unsaved: true, message: storageMessages.unavailable }, applied: true }
  }
  if (saved.raw !== serializeShopping(state)) {
    return { record: { ...saved, message: storageMessages.conflict }, applied: false }
  }
  return { record: { ...saved, state }, applied: true }
}

export function upgradeShopping(storage, current) {
  const fresh = refreshShopping(storage, current)
  if (fresh !== current || !current.legacy) return fresh
  if (!saveShopping(storage, current.state)) return { ...current, message: storageMessages.unavailable }
  return readShopping(storage)
}
