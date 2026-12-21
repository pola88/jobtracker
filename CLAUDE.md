# jobTracker: Claude context

@AGENTS.md

Job application / interview tracker with invoicing. Built to show high-quality, AI-assisted development, so **code quality is a feature**.

## Stack

- **Next.js 16** (App Router, `src/app/[locale]/...`), **React 19**, **TypeScript** (strict)
- **Prisma 5** (PostgreSQL), schema in `prisma/schema.prisma`
- **next-intl**: translations in `messages/en.json` and `messages/es.json`, config in `src/i18n`
- **zustand** for client state (`src/stores`)
- **react-hook-form + zod v4** for forms and validation
- **shadcn/ui + Radix** primitives in `src/components/ui` (don't hand-edit unless needed), Tailwind 4
- Custom JWT auth: `src/lib/auth.ts` (node), `src/lib/edge-auth.ts` (edge), route guard in `src/proxy.ts`
- `@react-pdf/renderer` for invoices, `@tanstack/react-table` for tables, `@dnd-kit` for drag & drop

## Commands

- `npm run dev`: dev server
- `npm run check`: lint + type-check + prettier. **Must pass before finishing any task.**
- `npm run check:format:auto-fix`: auto-format
- `npm test` / `npm test -- <path>`: Jest unit tests

## Architecture and layering (follow strictly)

```
UI (src/app, src/components) → server actions (src/actions) → repository (src/lib/repository) → Prisma
                                         ↘ validators (src/lib/validators)
```

- **`src/actions/*`**: `'use server'`. Each action:
  1. gets the user with `requireCurrentUser()` from `@/lib/auth`
  2. validates input with the zod schema's `safeParse`
  3. calls repository functions (**never import `prisma` here**)
  4. invalidates cache with `updateTag(...)`
  5. returns a response that extends `ActionResponseBase` (`src/lib/types.ts`)
- **`src/lib/repository/*`**: the **only** layer that touches Prisma. Every query is scoped by `userId`. Returns DTOs via the `mapXToDTO` mappers.
- **`src/lib/validators/*`**: zod schemas, DTO types (`XDTO`, `XFormDTO`) and `mapXToDTO` mappers. One file per entity.
- **`src/lib/helpers/*`**: pure, framework-free functions (dates, compensation, business profile). Look here before writing a new util.
- **`src/stores/*`**: zustand stores for client state. Modals use `useModalStore` through `useModal` (`src/hooks/use-modal.ts`).
- **Client components never receive, send or store `userId`**. The server derives the user from the auth cookie.

## Engineering standards (staff-level)

- **DRY**: search for an existing helper, hook, component, schema or type before creating one. Extract only when logic is repeated (2+ real uses) or clearly reusable. Don't build premature abstractions.
- **Small, single-purpose components**: split anything past ~150 lines or with several responsibilities. Keep presentational components separate from data and side effects.
- **Server Components by default**. Add `'use client'` only for interactivity, browser APIs or client state, and push it as far down the tree as possible.
- **Hooks with intent**: create a custom hook only for reusable stateful logic or to hide complex effects. Don't wrap a plain value in a hook. Derive values during render instead of syncing state with `useEffect`. Use `useMemo`/`useCallback` only when there is a measurable or referential reason.
- **Types**: no `any`. Prefer types inferred from zod schemas and Prisma. Type all component props.
- **i18n**: no hard-coded user-facing strings. Add every key to **both** `messages/en.json` and `messages/es.json`.
- **Naming**: descriptive, intention-revealing names. Files in kebab-case, components in PascalCase.
- **Error handling**: actions catch errors and return `{ success: false, message }`. Don't leak internal errors to the client.
- **Readability over cleverness**: use early returns, keep nesting shallow, and write comments only for the _why_.
- Imports are sorted automatically by prettier (`@trivago/prettier-plugin-sort-imports`). Use the `@/` alias.

## Testing

- Jest + React Testing Library. Tests are colocated as `*.test.ts(x)` next to the source.
- Test behavior, not implementation. Mock Prisma, `next/cache`, `next/headers` and `requireCurrentUser` at the module boundary.

## Agents

Project subagents live in `.claude/agents/`:

- `staff-engineer`: implements features and refactors to these standards
- `security-reviewer`: read-only security audit, severity-ranked report
- `test-writer`: writes and runs Jest/RTL unit tests

Skills live in `.claude/skills/`:

- `pr-description`: writes the PR description (Motivation, Changes, Test, screenshots) from the branch diff
