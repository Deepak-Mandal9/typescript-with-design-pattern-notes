No problem at all — this is exactly what the "teach first" part of the mixed approach is for. Let me build it up from the problem to the solution so the pattern sticks, not just the code.

## What problem does Singleton solve?

Some objects in your system should only ever exist **once** — shared across the entire app. Creating multiples causes bugs, resource exhaustion, or inconsistent state.

Real examples you'll encounter on day one:
- Database connection pool
- App configuration / env loader
- Logger instance
- Cache client (Redis)
- Feature flag serviceGo through all five tabs in order — "Classic singleton" first so the three moves are clear, then "Node.js way" which is what you'll actually write at work, then "Pitfalls" so you know what senior engineers flag in code reviews.

---

## The three moves — memorise these

```
1. private static instance         ← stores the one copy
2. private constructor             ← blocks `new` from outside  
3. static getInstance()            ← the only door in
```

That's the entire pattern. Everything else is variation.

---

## Practice Problem — Singleton

Now you try it. This is a real scenario from a startup backend:

> **Scenario**: You're building a feature flag service at a fintech company. Feature flags are key-value pairs loaded from a remote config server at startup (e.g. `{ "upi_v2_enabled": true, "new_checkout_ui": false }`). Every service in the app needs to read these flags — but the config server allows a maximum of **one connection per app instance**, and loading flags is expensive (500ms network call).
>
> ```typescript
> // What you need to support:
> const flags = FeatureFlagService.getInstance();
> flags.isEnabled('upi_v2_enabled');   // true
> flags.isEnabled('new_checkout_ui');  // false
> flags.isEnabled('unknown_flag');     // false (safe default)
> ```

**Your tasks in TypeScript:**
1. Implement `FeatureFlagService` as a Singleton with a `private constructor` and `static getInstance()`
2. Store flags as a `private readonly` `Map<string, boolean>` — loaded in the constructor
3. Implement `isEnabled(flagName: string): boolean` — returns `false` for unknown flags, never throws
4. Bonus: How would you write a unit test for a class that uses `FeatureFlagService` without hitting the real config server?

Give it a go! 🚀