# Contributing

Thanks for taking the time to contribute.

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
```

## Guidelines

- Keep every export focused on one failure mode and document the failure it prevents.
- Add or update a test for any behaviour change. Pure helpers should be unit-tested;
  hooks and components are tested with `@testing-library/react` under jsdom.
- Do not introduce a hard dependency on a UI framework. MUI and `html-to-image` stay
  optional.
- Public types must not leak optional peer types. Keep `html-to-image` out of the
  generated `.d.ts`.

## Pull requests

- Describe the problem and the failure mode the change addresses.
- Keep the diff small and scoped.
- Make sure `npm run typecheck`, `npm test` and `npm run build` pass.
