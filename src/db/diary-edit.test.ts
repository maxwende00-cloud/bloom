import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { db } from './db'
import { updateEntry } from './diary'
import { deleteRoom, renameRoom } from './repo'

const pot = { sizeCm: 14, material: 'plastic' as const, drainage: true }

describe('editing diary entries and rooms', () => {
  it('moves the watering schedule when a watering entry gets another day', async () => {
    await db.plants.put({ id: 'p1', speciesId: 'efeutute', nickname: 'A', roomId: 'r1', pot, acquiredOn: '2026-01-01', learnedFactor: 1, createdAt: 0, lastWateredOn: '2026-12-10' })
    await db.diary.bulkPut([
      { id: 'e1', plantId: 'p1', day: '2026-12-01', at: 1, type: 'watered' },
      { id: 'e2', plantId: 'p1', day: '2026-12-10', at: 2, type: 'watered' },
    ])
    await updateEntry((await db.diary.get('e2'))!, { day: '2026-12-12', text: 'abends' })
    expect((await db.plants.get('p1'))?.lastWateredOn).toBe('2026-12-12')
    expect((await db.diary.get('e2'))?.text).toBe('abends')
    await updateEntry((await db.diary.get('e2'))!, { day: '2026-11-20' })
    expect((await db.plants.get('p1'))?.lastWateredOn).toBe('2026-12-01')
  })

  it('renames rooms without duplicates and moves plants when deleting', async () => {
    await db.rooms.bulkPut([{ id: 'r1', name: 'Bad', createdAt: 0 }, { id: 'r2', name: 'Küche', createdAt: 1 }])
    expect(await renameRoom('r2', 'bad')).toMatch(/schon/)
    expect(await renameRoom('r2', 'Wintergarten')).toBeNull()
    await deleteRoom('r1', 'r2')
    expect(await db.rooms.get('r1')).toBeUndefined()
    expect((await db.plants.get('p1'))?.roomId).toBe('r2')
    await expect(deleteRoom('r2')).rejects.toThrow()
  })
})
