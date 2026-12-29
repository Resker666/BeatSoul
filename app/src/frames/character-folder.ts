import { parseManifest } from './character-pack'
import type { Character } from './characters'
import { readPackManifest } from './stored-zip'

export interface CharacterFolder extends FileSystemDirectoryHandle {
  queryPermission(): Promise<PermissionState>
  requestPermission(): Promise<PermissionState>
}

export interface FolderEntry {
  character: Character
  file: File
}

export interface FolderLink {
  handle: CharacterFolder
  selected?: string
}

export function pickFolder() {
  const picker = (
    window as Window & {
      showDirectoryPicker?: (options: { mode: 'read' }) => Promise<CharacterFolder>
    }
  ).showDirectoryPicker
  return picker?.call(window, { mode: 'read' })
}

export async function scanFolder(handle: FileSystemDirectoryHandle) {
  const files: FileSystemFileHandle[] = []
  for await (const entry of handle.values()) {
    if (entry.kind === 'file' && /\.beatsoul$/i.test(entry.name))
      files.push(entry as FileSystemFileHandle)
  }
  // Directory iteration order is unspecified. Keep the first valid manifest for each ID.
  files.sort((a, b) => a.name.localeCompare(b.name))
  const entries = new Map<string, FolderEntry>()
  for (const item of files) {
    try {
      const file = await item.getFile()
      const character = parseManifest(await readPackManifest(file))
      if (!entries.has(character.id)) entries.set(character.id, { character, file })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotAllowedError') throw error
    }
  }
  return { entries, count: files.length }
}

// Store a handle and the last directory selection only. Each offline player has its own key.
export function folderLink(change?: FolderLink | null): Promise<FolderLink | undefined> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('beatsoul-folders', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('links')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      try {
        const tx = db.transaction('links', change === undefined ? 'readonly' : 'readwrite')
        const store = tx.objectStore('links')
        const key = location.pathname
        const read = change === undefined ? store.get(key) : undefined
        if (change === null) store.delete(key)
        else if (change) store.put(change, key)
        tx.oncomplete = () => resolve(read?.result)
        tx.onabort = () => reject(tx.error)
      } catch (error) {
        reject(error)
      } finally {
        db.close()
      }
    }
  })
}
