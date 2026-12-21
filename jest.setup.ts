import '@testing-library/jest-dom';

// jsdom doesn't implement it. Tests run at desktop size unless they change it.
// Tests with the node environment have no window.
if (typeof window !== 'undefined') {
  window.matchMedia = (media) =>
    ({
      media,
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
}

// jsdom doesn't have it, and Radix measures the checkboxes inside forms.
if (typeof window !== 'undefined') {
  window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
