/**
 * Guard for app updates: a device that still has the database from an older version of Bloom
 * must open it with the current schema and keep every room, plant, diary entry and wish.
 * When you add a schema version in db.ts, this test must keep passing unchanged.
 */
import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'

describe('database upgrades keep existing data', () => {
  it('opens a version-1 database (first release) without losing plants', async () => {
    // Exactly the schema the first release shipped with.
    const old = new Dexie('blattwerk')
    old.version(1).stores({ rooms: 'id, name, createdAt', plants: 'id, speciesId, roomId, createdAt' })
    await old.table('rooms').add({ id: 'r1', name: 'Wohnzimmer', createdAt: 1 })
    await old.table('plants').add({
      id: 'p1', speciesId: 'monstera', nickname: 'Frida', roomId: 'r1',
      pot: { sizeCm: 17, material: 'plastic', drainage: true },
      acquiredOn: '2025-03-01', learnedFactor: 1.1, lastWateredOn: '2026-12-01', createdAt: 2,
    })
    old.close()

    const { db } = await import('./db')
    await db.open()
    expect(db.verno).toBeGreaterThan(1)
    expect(await db.rooms.toArray()).toEqual([{ id: 'r1', name: 'Wohnzimmer', createdAt: 1 }])
    const frida = await db.plants.get('p1')
    expect(frida?.nickname).toBe('Frida')
    expect(frida?.learnedFactor).toBe(1.1)
    expect(frida?.lastWateredOn).toBe('2026-12-01')
    // Stores added later exist and are usable.
    await db.diary.add({ id: 'd1', plantId: 'p1', day: '2026-12-13', at: 3, type: 'watered' })
    await db.wishlist.add({ id: 'w1', speciesId: 'aloe', priority: 2, addedOn: '2026-12-13', createdAt: 4 })
    expect(await db.diary.where('plantId').equals('p1').count()).toBe(1)
    expect(await db.wishlist.count()).toBe(1)
    db.close()
  })
})
