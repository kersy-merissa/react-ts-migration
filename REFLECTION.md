# Reflection

With `checkJs` on, TypeScript reported 76 errors in the working JavaScript (see typecheck-before.txt). Most were missing types. These were the most useful:

| What the checker reported | Risk | Fix |
|---|---|---|
| `selectEl` is possibly null and `Element` has no `value` | Adding to the trip relied on the page layout | Check `instanceof HTMLSelectElement` |
| `getElementById("root")` may be null | Unclear crash if the element is missing | Throw a clear error |
| `localStorage.getItem` may return null | Null passed to `JSON.parse` | Fall back to `"null"` |
| `createContext(null)` only allows `null` | No checking of `user`, `login` or `logout` | Add context value interfaces |
| Empty arrays were typed `never[]` | No checking of activity fields | Add the `Activity` interface |
| `getState()` returned `unknown` | A wrong state name would go unnoticed | Type the async thunk with `RootState` |

While converting, the checker also reported that `AppDispatch` was not exported from the store and that `throttleTimer` had an implicit `any` type. Exporting `AppDispatch` and typing the timer as `ReturnType<typeof setTimeout> | null` fixed both.

Generics and utility types used: `submitBooking<T>`, `readPref<K>`, `Pick`, `Partial`.

The errors were mostly possible problems, not bugs I could see while using the app. TypeScript checks code, not the data loaded while the app runs.
