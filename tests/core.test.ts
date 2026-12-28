import { describe, expect, it, vi } from 'vitest'
import { deserialize, serialize } from '../src/index'

describe('@stillflow/serializer', () => {
  it('1. Сериализует вложенные объекты, массивы и Map, вырезая функции', () => {
    const source = {
      id: 7,
      tags: ['fast', 'soa'],
      nested: {
        active: true,
        compute() {
          return 123
        },
      },
      lookup: new Map<string, { score: number; reset?: () => void }>([
        ['a', { score: 10, reset: () => { } }],
        ['b', { score: 20 }],
      ]),
      noop() { },
    }

    const dto = serialize(source)

    expect(dto).toEqual({
      id: 7,
      tags: ['fast', 'soa'],
      nested: {
        active: true,
      },
      lookup: {
        a: { score: 10 },
        b: { score: 20 },
      },
    })
    expect('noop' in dto).toBe(false)
    expect('compute' in dto.nested).toBe(false)
  })

  it('2. Десериализует снимок in-place с сохранением ссылок на объекты, массивы и Map', () => {
    const nestedRef = { count: 1 }
    const mapItemRef = { label: 'Old' }
    const mapRef = new Map([['k1', mapItemRef]])
    const listRef = [1, 2, 3]

    const target = {
      title: 'Before',
      nested: nestedRef,
      items: listRef,
      map: mapRef,
    }

    deserialize(target, {
      title: 'After',
      nested: { count: 42 },
      items: [9, 8],
      map: { k1: { label: 'Updated' }, k2: { label: 'Added' } },
    })

    // Все исходные ссылки сохранились
    expect(target.nested).toBe(nestedRef)
    expect(target.items).toBe(listRef)
    expect(target.map).toBe(mapRef)
    expect(target.map.get('k1')).toBe(mapItemRef)

    // Значения обновились
    expect(target.title).toBe('After')
    expect(nestedRef.count).toBe(42)
    expect(listRef).toEqual([9, 8])
    expect(mapItemRef.label).toBe('Updated')
    expect(mapRef.get('k2')).toEqual({ label: 'Added' })
  })

  it('3. Делегирует сериализацию и десериализацию кастомным коллекциям с serialize/deserialize', () => {
    const customCollection: any = {
      data: [{ id: 1, name: 'Row 1' }],
      serialize: vi.fn((mapper: (item: any) => any) =>
        customCollection.data.map(mapper)
      ),
      deserialize: vi.fn((items: any[]) => {
        customCollection.data = items
      }),
    }

    const snap = serialize({ rows: customCollection })
    expect(customCollection.serialize).toHaveBeenCalledTimes(1)
    expect(snap).toEqual({
      rows: [{ id: 1, name: 'Row 1' }],
    })

    deserialize({ rows: customCollection }, { rows: [{ id: 2, name: 'Row 2' }] })
    expect(customCollection.deserialize).toHaveBeenCalledWith([{ id: 2, name: 'Row 2' }])
    expect(customCollection.data).toEqual([{ id: 2, name: 'Row 2' }])
  })
})
