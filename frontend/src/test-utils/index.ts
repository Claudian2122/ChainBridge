/**
 * Centralised test utilities.
 *
 * Import from "@/test-utils" instead of "@testing-library/react" to get the
 * custom render wrapper and all RTL helpers in one place.
 *
 * @example
 * import { render, screen, userEvent } from "@/test-utils";
 */

// Re-export everything from RTL so tests only need one import.
export * from "@testing-library/react";

// Override `render` with the provider-wrapped version.
export { renderWithProviders as render } from "./render";
export type { CustomRenderOptions } from "./render";

// Re-export userEvent for convenience.
export { default as userEvent } from "@testing-library/user-event";
