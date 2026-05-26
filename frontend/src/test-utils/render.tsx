/**
 * Custom render wrapper that includes all app-level providers so individual
 * tests don't need to set them up manually.
 *
 * Providers included:
 *  - QueryClientProvider (fresh client per test)
 *  - ThemeProvider (next-themes, default "dark")
 *  - UnifiedWalletProvider
 *  - I18nProvider
 *
 * next/navigation is mocked at the module level (see __mocks__ or jest.setup)
 * so I18nProvider's usePathname call resolves without a real router.
 */
import React from "react";
import { render, type RenderOptions, type RenderResult } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { UnifiedWalletProvider } from "@/components/wallet/UnifiedWalletProvider";
import { I18nProvider } from "@/components/i18n/I18nProvider";

// next/navigation must be mocked before this module is imported in tests.
// The mock is set up globally in jest.setup.ts or per-test via jest.mock().

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

interface AllProvidersProps {
  children: React.ReactNode;
  queryClient?: QueryClient;
}

function AllProviders({ children, queryClient }: AllProvidersProps) {
  const client = queryClient ?? makeQueryClient();
  return (
    <QueryClientProvider client={client}>
      <ThemeProvider attribute="class" defaultTheme="dark" disableTransitionOnChange>
        <UnifiedWalletProvider>
          <I18nProvider>{children}</I18nProvider>
        </UnifiedWalletProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export interface CustomRenderOptions extends Omit<RenderOptions, "wrapper"> {
  /** Provide a pre-configured QueryClient (e.g. with seeded cache). */
  queryClient?: QueryClient;
}

/**
 * Drop-in replacement for RTL `render` that wraps the component in all
 * app providers.
 *
 * @example
 * import { render, screen } from "@/test-utils";
 * render(<MyComponent />);
 * expect(screen.getByText("Hello")).toBeInTheDocument();
 */
export function renderWithProviders(
  ui: React.ReactElement,
  { queryClient, ...options }: CustomRenderOptions = {},
): RenderResult {
  return render(ui, {
    wrapper: ({ children }) => (
      <AllProviders queryClient={queryClient}>{children}</AllProviders>
    ),
    ...options,
  });
}
