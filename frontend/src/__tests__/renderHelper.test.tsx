/**
 * Smoke tests for the shared render helper.
 * Verifies that renderWithProviders mounts components without errors and that
 * each bundled provider is reachable from the rendered tree.
 */
import React from "react";
import { screen } from "@testing-library/react";
import { useTheme } from "next-themes";
import { useI18n } from "@/components/i18n/I18nProvider";
import { render } from "@/test-utils";

// ── Module mocks ──────────────────────────────────────────────────────────────

// I18nProvider calls usePathname internally.
jest.mock("next/navigation", () => ({
  usePathname: jest.fn().mockReturnValue("/"),
  useRouter: jest.fn().mockReturnValue({ replace: jest.fn() }),
  useSearchParams: jest.fn().mockReturnValue(new URLSearchParams()),
}));

// UnifiedWalletProvider depends on sats-connect (ESM-only); mock the whole
// provider so the smoke test doesn't need to transform that package.
jest.mock("@/components/wallet/UnifiedWalletProvider", () => ({
  UnifiedWalletProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  useUnifiedWallet: () => ({
    activeChain: null,
    activeAddress: null,
    isConnected: false,
    chains: {},
    isConnecting: false,
    isUnsupportedNetwork: false,
    network: null,
    walletName: null,
    balance: null,
    error: null,
    connectByChain: jest.fn(),
    disconnectActiveWallet: jest.fn(),
  }),
}));

// ── Probe components ──────────────────────────────────────────────────────────

function ThemeProbe() {
  const { resolvedTheme } = useTheme();
  return <span data-testid="theme">{resolvedTheme ?? "none"}</span>;
}

function I18nProbe() {
  const { locale } = useI18n();
  return <span data-testid="locale">{locale}</span>;
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("renderWithProviders (test-utils)", () => {
  it("renders a plain element without throwing", () => {
    render(<p>hello</p>);
    expect(screen.getByText("hello")).toBeInTheDocument();
  });

  it("provides ThemeProvider — resolvedTheme is available", () => {
    render(<ThemeProbe />);
    expect(screen.getByTestId("theme")).toBeInTheDocument();
  });

  it("provides I18nProvider — locale defaults to 'en'", () => {
    render(<I18nProbe />);
    expect(screen.getByTestId("locale")).toHaveTextContent("en");
  });

  it("accepts a custom queryClient option without throwing", () => {
    const { QueryClient } = require("@tanstack/react-query");
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<p>with-qc</p>, { queryClient: qc });
    expect(screen.getByText("with-qc")).toBeInTheDocument();
  });
});
