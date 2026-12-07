# features/

Feature-sliced modules land here starting Phase 2 (auth) and Phase 3
(restaurants, cart, checkout, orders...). Each feature folder owns its
own components, hooks, and Redux slice, e.g.:

features/
├── auth/
│   ├── components/
│   ├── hooks/
│   └── authSlice.ts
├── cart/
└── restaurants/

This keeps domain logic colocated instead of scattered across global
components/ and store/ folders.
