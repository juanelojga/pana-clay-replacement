<script lang="ts">
  let {
    choices = $bindable(),
    typed = $bindable(),
    error,
    disabled,
  }: { choices: string; typed: string; error: string; disabled: boolean } = $props();
  // Tokenizer owns the token nodes. Retain both committed choices and unfinished typing.
  function tokens(box: HTMLElement) {
    const input = box.querySelector('input')!;
    for (const choice of choices.split('\n')) if (choice) window.PanaTokenizer?.add(box, choice);
    const update = (event: Event) => {
      choices = (event as CustomEvent<{ values: string[] }>).detail.values.join('\n');
    };
    // The design system clears the input on document keydown without an input event.
    const sync = (event: KeyboardEvent) => {
      if (event.target === input) typed = input.value;
    };
    box.addEventListener('pana-tokens', update);
    window.addEventListener('keydown', sync);
    return {
      destroy() {
        box.removeEventListener('pana-tokens', update);
        window.removeEventListener('keydown', sync);
      },
    };
  }
</script>

<div class="pana-field">
  <div class="pana-field__labels">
    <label class="pana-field__label" for="choices">Choices</label>
  </div>
  <div
    class="pana-tokenizer"
    class:pana-tokenizer--error={!!error}
    data-pana-tokenizer
    role="group"
    aria-label="Answer options"
    use:tokens
    inert={disabled}
  >
    <input
      class="pana-tokenizer__input"
      id="choices"
      aria-invalid={error ? true : undefined}
      aria-describedby="choices-status"
      bind:value={typed}
      {disabled}
    />
  </div>
  <div
    id="choices-status"
    class="pana-field__status"
    class:pana-field__status--error={!!error}
    role={error ? 'alert' : undefined}
  >
    {error || 'Press Enter after each choice. Add at least two.'}
  </div>
</div>
