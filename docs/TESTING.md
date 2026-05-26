# Testing Guide

## Overview

ChainBridge uses [Jest](https://jestjs.io/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for unit and component tests.

A shared render helper in `src/test-utils/` wraps every component in the same providers the app uses, so individual tests don't need to set up `QueryClient`, `ThemeProvider`, `UnifiedWalletProvider`, or `I18nProvider` themselves.

---

## Quick start

Replace `@testing-library/react` imports with `@/test-utils`:

```tsx
// Before
import { render, screen } from "@testing-library/react";

// After
import { render, screen } from "@/test-utils";
```

Everything from RTL is re-exported, so `screen`, `fireEvent`, `waitFor`, `act`, etc. all work as normal. `userEvent` is also exported for convenience.

---

## Basic example

```tsx
import { render, screen, userEvent } from "@/test-utils";
import { SwapForm } from "@/components/swap/SwapForm";

// Required: mock next/navigation (I18nProvider uses usePathname)
jest.mock("next/navigation", () => ({
  usePathname: jest.fn().mockReturnValue("/"),
  useRouter: jest.fn().mockReturnValue({ replace: jest.fn() }),
  useSearchParams: jest.fn().mockReturnValue(new URLSearchParams()),
}));

// Required: mock UnifiedWalletProvider (sats-connect is ESM-only)
jest.mock("@/components/wallet/UnifiedWalletProvider", () => ({
  UnifiedWalletProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useUnifiedWallet: () => ({ activeAddress: null, isConnected: false }),
}));

describe("SwapForm", () => {
  it("renders the submit button", () => {
    render(<SwapForm />);
    expect(screen.getByRole("button", { name: /swap/i })).toBeInTheDocument();
  });
});
```

---

## Providers included

| Provider | Purpose |
|---|---|
| `QueryClientProvider` | Fresh `QueryClient` per test (retries disabled) |
| `ThemeProvider` | next-themes, defaults to `"dark"` |
| `UnifiedWalletProvider` | Wallet context |
| `I18nProvider` | Locale / translation context |

---

## Seeding the query cache

Pass a pre-configured `QueryClient` to pre-populate server state:

```tsx
import { QueryClient } from "@tanstack/react-query";
import { render, screen } from "@/test-utils";
import { SwapHistory } from "@/components/swap/SwapHistory";

it("renders seeded swap history", () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(["swaps"], [{ id: "1", pair: "XLM/BTC" }]);

  render(<SwapHistory />, { queryClient: qc });
  expect(screen.getByText("XLM/BTC")).toBeInTheDocument();
});
```

---

## Required mocks

### `next/navigation`

`I18nProvider` calls `usePathname()`. Mock it in every test file (or add a global mock to `jest.setup.ts`):

```ts
jest.mock("next/navigation", () => ({
  usePathname: jest.fn().mockReturnValue("/"),
  useRouter: jest.fn().mockReturnValue({ replace: jest.fn() }),
  useSearchParams: jest.fn().mockReturnValue(new URLSearchParams()),
}));
```

### `UnifiedWalletProvider`

`sats-connect` (a dependency of the wallet provider) ships as ESM-only and cannot be parsed by Jest's CommonJS transformer. Mock the provider in any test that renders components inside the provider tree:

```ts
jest.mock("@/components/wallet/UnifiedWalletProvider", () => ({
  UnifiedWalletProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useUnifiedWallet: () => ({
    activeChain: null,
    activeAddress: null,
    isConnected: false,
    isConnecting: false,
    connectByChain: jest.fn(),
    disconnectActiveWallet: jest.fn(),
  }),
}));
```

---

## Running tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Single file
./node_modules/.bin/jest "src/__tests__/MyComponent.test.tsx"
```

---

## File locations

| Path | Purpose |
|---|---|
| `src/test-utils/render.tsx` | `renderWithProviders` implementation |
| `src/test-utils/index.ts` | Public API — re-exports RTL + custom helpers |
| `src/__tests__/renderHelper.test.tsx` | Smoke tests for the render helper |
| `jest.config.ts` | Jest configuration |
| `jest.setup.ts` | Global setup (jest-dom matchers, `window.matchMedia` stub) |
