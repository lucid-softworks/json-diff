# `@lucid-softworks/json-diff`

Produces deterministic RFC 6902 patches for JSON-compatible values.

```ts
import { jsonDiff } from "@lucid-softworks/json-diff";

const patch = jsonDiff({ count: 1 }, { count: 2 });
// [{ op: "replace", path: "/count", value: 2 }]
```

Objects are diffed recursively with sorted keys. Arrays are replaced atomically,
avoiding unstable or ambiguous move detection.
