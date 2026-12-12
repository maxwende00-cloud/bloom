import { describe, expect, it } from 'vitest'
import { backupFileName, countPhotos, parseBackup, toBackupFile, type BackupData } from './backup'

const photo = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x10, 0x80, 0xfe])], { type: 'image/jpeg' })

const sample: BackupData = {
  rooms: [{ id: 'r1', name: 'Wohnzimmer', createdAt: 1 }],
  plants: [
    {
      id: 'p1', speciesId: 'monstera', nickname: 'Frida', roomId: 'r1', photo,
      pot: { sizeCm: 21, material: 'terracotta', drainage: true },
      acquiredOn: '2025-06-01', learnedFactor: 1.1, lastWateredOn: '2026-12-08', createdAt: 2,
    },
  ],
  diary: [
    { id: 'd1', plantId: 'p1', day: '2026-12-08', at: 3, type: 'watered' },
    { id: 'd2', plantId: 'p1', day: '2026-12-10', at: 4, type: 'photo', text: 'Neues Blatt', photo },
  ],
  wishlist: [{ id: 'w1', speciesId: 'korbmarante', priority: 1, targetPriceEur: 19.5, note: 'Bauhaus', addedOn: '2026-12-01', createdAt: 5 }],
}

describe('backup', () => {
  it('round-trips data, settings and photos', async () => {
    const file = await toBackupFile(sample, { theme: 'dark' }, new Date('2026-12-12T10:00:00Z'))
    const text = JSON.stringify(file)
    expect(text).toContain('data:image/jpeg;base64,')

    const back = parseBackup(text)
    expect(back.settings).toEqual({ theme: 'dark' })
    expect(back.exportedAt).toBe('2026-12-12T10:00:00.000Z')
    expect(back.data.rooms).toEqual(sample.rooms)
    const { photo: p1, ...plant } = back.data.plants[0]
    const { photo: _p, ...orig } = sample.plants[0]
    expect(plant).toEqual(orig)
    expect(p1?.type).toBe('image/jpeg')
    expect(new Uint8Array(await p1!.arrayBuffer())).toEqual(new Uint8Array(await photo.arrayBuffer()))
    expect(back.data.diary[0]).toEqual(sample.diary[0])
    expect(back.data.wishlist).toEqual(sample.wishlist)
    expect(back.data.diary[1].text).toBe('Neues Blatt')
    expect(countPhotos(back.data)).toBe(2)
  })

  it('reads older backups without a wishlist', async () => {
    const file = await toBackupFile({ ...sample, wishlist: [] }, {})
    const old = JSON.parse(JSON.stringify(file))
    delete old.data.wishlist
    expect(parseBackup(JSON.stringify(old)).data.wishlist).toEqual([])
  })

  it('rejects files that are not Blattwerk backups', () => {
    expect(() => parseBackup('not json')).toThrow('keine gültige JSON-Datei')
    expect(() => parseBackup('{"app":"other"}')).toThrow('keine Blattwerk-Sicherung')
    expect(() => parseBackup('{"app":"blattwerk","format":99}')).toThrow('neueren Blattwerk-Version')
  })

  it('rejects broken records', async () => {
    const file = await toBackupFile(sample, {})
    const broken = JSON.parse(JSON.stringify(file))
    delete broken.data.plants[0].pot
    expect(() => parseBackup(JSON.stringify(broken))).toThrow('Pflanze')
  })

  it('names the file by date', () => {
    expect(backupFileName(new Date(2026, 11, 12))).toBe('blattwerk-backup-2026-12-12.json')
  })
})
