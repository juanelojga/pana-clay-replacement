<script lang="ts">
  let {
    titles = false,
    choices = $bindable(),
    typed = $bindable(),
    error,
    disabled,
  }: {
    titles?: boolean;
    choices: string;
    typed: string;
    error: string;
    disabled: boolean;
  } = $props();
  const id = $derived(titles ? 'titles' : 'choices');
  // Tokenizer owns the token nodes. Retain both committed choices and unfinished typing.
  function tokens(box: HTMLElement, initial: string) {
    const input = box.querySelector('input')!;
    const update = (event: Event) => {
      choices = (event as CustomEvent<{ values: string[] }>).detail.values.join('\n');
    };
    // Chat can replace the choices without replacing the text input or losing focus.
    const render = (next: string) => {
      const tokenizer = window.PanaTokenizer;
      if (!tokenizer || tokenizer.values(box).join('\n') === next) return;
      const active = document.activeElement;
      const label =
        active && box.contains(active) && active !== input && active.getAttribute('aria-label');
      box.removeEventListener('pana-tokens', update);
      for (const token of box.querySelectorAll('.pana-token')) token.remove();
      for (const choice of next.split('\n')) if (choice) tokenizer.add(box, choice);
      box.addEventListener('pana-tokens', update);
      if (label) {
        const current = Array.from(box.querySelectorAll('button')).find(
          (b) => b.getAttribute('aria-label') === label,
        );
        (current ?? input).focus({ preventScroll: true });
      }
    };
    render(initial);
    // The design system clears the input on document keydown without an input event.
    const sync = (event: KeyboardEvent) => {
      if (event.target === input) typed = input.value;
    };
    box.addEventListener('pana-tokens', update);
    window.addEventListener('keydown', sync);
    return {
      update: render,
      destroy() {
        box.removeEventListener('pana-tokens', update);
        window.removeEventListener('keydown', sync);
      },
    };
  }
</script>

<div class="pana-field">
  <div class="pana-field__labels">
    <label class="pana-field__label" for={id}>{titles ? 'Job titles' : 'Choices'}</label>
  </div>
  <div
    class="pana-tokenizer"
    class:pana-tokenizer--error={!!error}
    data-pana-tokenizer
    role="group"
    aria-label={titles ? 'Requested roles' : 'Answer options'}
    use:tokens={choices}
    inert={disabled}
  >
    <input
      class="pana-tokenizer__input"
      {id}
      aria-invalid={error ? true : undefined}
      aria-describedby="{id}-status"
      bind:value={typed}
      {disabled}
    />
  </div>
  <div
    id="{id}-status"
    class="pana-field__status"
    class:pana-field__status--error={!!error}
    role={error ? 'alert' : undefined}
  >
    {error ||
      (titles
        ? 'Press Enter after each title. Add 1 to 10.'
        : 'Press Enter after each choice. Add at least two.')}
  </div>
</div>
