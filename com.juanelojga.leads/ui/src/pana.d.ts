// Globals set by the design system's classic scripts in gui/design/ (loaded before app.js).
// Add the ones your GUI calls; docs/components/<name>.md lists each component's JS API.
interface PanaToastOptions {
  message: string;
  action?: string;
  onAction?: () => void;
  duration?: number;
}

interface Window {
  PanaTextInput?: { attach(el: Element): void };
  PanaToast?: { show(options: PanaToastOptions): { dismiss(): void; el: HTMLElement } };
  PanaIcons?: { svg(name: string, cls?: string): string; names: string[] };
  PanaHaptics?: { press(): void };
  PanaDialog?: {
    open(dialog: HTMLDialogElement, opener?: Element): void;
    close(dialog: HTMLDialogElement): void;
  };
  PanaTooltip?: { attach(el: Element, label: string): void };
}
interface Window {
  PanaSegmented?: { bind(el: Element): void };
  PanaMenu?: {
    attach(
      el: Element,
      options: unknown[],
      select: (value: string) => void,
    ): { el: HTMLElement; close(): void };
  };
  PanaTokenizer?: { add(el: Element, value: string): void; values(el: Element): string[] };
  PanaTable?: { attach(el: Element): void };
  PanaTextArea?: { attach(el: Element): void };
  PanaFileInput?: { add(el: Element, files: File[]): void };
  PanaSheet?: { open(el: HTMLDialogElement): void; close(el: HTMLDialogElement): void };
}
