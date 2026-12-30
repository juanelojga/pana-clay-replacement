// Thin, typed bridges to the design system's JS (gui/design/, loaded as classic scripts).
// The design system owns markup and behavior: copy markup from docs/components/<name>.md
// and keep every role, aria-* and data-* attribute.

/** A Huge Icons SVG string. Trusted: it comes from design/js/pana-icons.js, never from data. */
export function iconSvg(name: string, cls = 'pana-icon pana-icon--sm'): string {
  return window.PanaIcons?.svg(name, cls) ?? '';
}

/** A short message tied to what the person just did (Toast). */
export function toast(message: string, options: Omit<PanaToastOptions, 'message'> = {}) {
  if (window.PanaToast) return window.PanaToast.show({ message, ...options });
  console.info('[toast]', message);
}

type Attachable = {
  attach?: (el: Element, ...args: never[]) => void;
  bind?: (el: Element) => void;
};

/**
 * Svelte action for components whose script binds to an element (Tooltip, Tabs,
 * ButtonGroup, SegmentedControl, Slider, Table...). Their scripts scan the page on
 * DOMContentLoaded, before Svelte renders, so attach each one as it mounts:
 *
 *   <button use:pana={['PanaTooltip', 'Remove']}>
 *   <div class="pana-tabs" use:pana={['PanaTabs']}>
 *
 * Components that listen on `document` (Dialog, AlertDialog, Banner, Toast) need nothing.
 */
export function pana(
  node: HTMLElement,
  [name, ...args]: [keyof Window & `Pana${string}`, ...unknown[]],
) {
  const api = window[name] as Attachable | undefined;
  const fn = api?.attach ?? api?.bind;
  if (typeof fn === 'function')
    (fn as (el: Element, ...a: unknown[]) => void).call(api, node, ...args);
  else if (api === undefined)
    console.warn(
      `[pana] ${name} is not loaded: add its component to panaTrick() in vite.config.ts`,
    );
}

export function focus(id = 'screen-heading') {
  (document.getElementById(id) ?? document.getElementById('screen-heading'))?.focus();
}

export function actionMenu(node: HTMLElement, select: (value: string) => void) {
  const canDelete = node.dataset.canDelete === 'true';
  const menu = window.PanaMenu?.attach(
    node,
    [
      { label: 'Rename' },
      { label: 'Duplicate' },
      { type: 'divider' },
      {
        label: canDelete ? 'Delete' : 'Delete (creator or owner only)',
        disabled: !canDelete,
        destructive: true,
      },
    ],
    select,
  );
  return {
    destroy() {
      menu?.close();
      menu?.el.remove();
    },
  };
}

/** PanaDialog delegates Tab handling to the browser. Keep Tab inside embedded forms. */
export function formDialog(node: HTMLDialogElement) {
  const cycle = (event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !node.open) return;
    const fields = Array.from(
      node.querySelectorAll<HTMLElement>('button,input,textarea,select,a[href],[tabindex="0"]'),
    ).filter((el) => !el.matches(':disabled') && el.tabIndex >= 0 && el.getClientRects().length);
    const first = fields.at(0),
      last = fields.at(-1);
    if (!first || !last) return;
    if (
      !fields.some((el) => el === document.activeElement) ||
      document.activeElement === (event.shiftKey ? first : last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };
  node.addEventListener('keydown', cycle);
  return {
    destroy() {
      node.removeEventListener('keydown', cycle);
      if (!node.open) return;
      if (node.id === 'filters-sheet' && window.PanaSheet) window.PanaSheet.close(node);
      else node.close();
    },
  };
}
