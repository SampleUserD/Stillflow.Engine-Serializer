# @stillflow/serializer

**@stillflow/serializer** is a zero-dependency structural serializer and in-place snapshot hydrator for **Stillflow**.
It recursively converts live object graphs, `Map` instances, arrays, and custom `Serializable` collections into plain JSON-compatible DTO snapshots (`Serialized<T>`)—stripping out methods—and restores them back into existing live instances in place without breaking object references.

## Features

- **Recursive DTO Serialization (serialize)**:
	- Converts nested plain objects, arrays, and `Map` collections into plain JSON-serializable records.
	- Automatically strips all functions and methods at both runtime and the TypeScript type level (`Serialized<T>`).
	- Delegates custom collections implementing `.serialize(mapper)` (such as `FlushableCollection` or `GleeCollection` from `@stillflow/collection`).
- **In-Place Snapshot Hydration (`deserialize`)**:
	- Restores snapshots directly into existing target objects, arrays, `Map` instances, and `.deserialize()` collections without replacing top-level references.
	- Preserves live bindings and reactive handles across hydration cycles.
- **Zero Dependencies**: Tiny, self-contained ESNext module with full TypeScript generic inference.

## Installation

```bash
npm install @stillflow/serializer
```

## Quick Start

```ts
import { serialize, deserialize } from '@stillflow/serializer'

class CounterStore {
  count = 0
  meta = new Map<string, { label: string }>([
    ['main', { label: 'Clicks' }],
  ])

  increment() {
    this.count++
  }
}

const store = new CounterStore()
store.increment()

// 1. Serialize to a plain JSON-safe DTO (methods are stripped)
const snapshot = serialize(store)
// => { count: 1, meta: { main: { label: 'Clicks' } } }

// 2. Mutate state and restore in place without losing the `store` reference
store.count = 99
deserialize(store, snapshot)

console.log(store.count) // 1
console.log(store.meta.get('main')?.label) // 'Clicks'
```

## API


| Export | Signature | Description |
| --- | --- | --- |
| `serialize` | `<T>(value: T) => Serialized<T>` |	Recursively converts a live value or collection into a plain DTO snapshot, omitting functions. |
| `deserialize` | `<T>(target: T, snapshot: Serialized<T>) => T` | Recursively hydrates snapshot in place into target (supports objects, arrays, `Map`, and `.deserialize()`). |
| `Serialized<T>` | Utility Type | Type-level mapper transforming `Map`, arrays, `Serializable<U>`, and objects into method-free DTO shapes. |


## License

MIT
