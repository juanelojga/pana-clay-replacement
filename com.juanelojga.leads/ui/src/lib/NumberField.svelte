<script lang="ts">
  import { pana } from './design';
  // Amounts need the original text for validation. In particular, never let
  // NumberInput's blur formatter round, clamp, or parse a prefix of a budget.
  let {
    id,
    label,
    value,
    disabled = false,
    error = '',
    usd = false,
    min = 1,
    max = 10,
    onchange,
  }: {
    id: string;
    label: string;
    value: string;
    disabled?: boolean;
    error?: string;
    usd?: boolean;
    min?: number;
    max?: number;
    onchange: (value: string) => void;
  } = $props();
  const numeric = $derived(
    value.trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : undefined,
  );
  const update = (e: Event & { currentTarget: HTMLInputElement }) =>
    onchange(e.currentTarget.value);
  function keepInput(e: FocusEvent) {
    if (
      usd ||
      numeric === undefined ||
      !Number.isInteger(numeric) ||
      numeric < min ||
      numeric > max
    )
      e.stopPropagation();
  }
</script>

<div class="pana-field" class:pana-field--disabled={disabled}>
  <div class="pana-field__labels"><label class="pana-field__label" for={id}>{label}</label></div>
  <div class="pana-field__control">
    <div
      class="pana-text-input pana-number-input"
      use:pana={['PanaTextInput']}
      class:pana-text-input--error={!!error}
      class:pana-text-input--disabled={disabled}
    >
      <input
        class="pana-text-input__input pana-number-input__input"
        {id}
        type="text"
        inputmode={usd ? 'decimal' : 'numeric'}
        role="spinbutton"
        aria-valuemin={usd ? 0.000001 : min}
        aria-valuemax={usd ? undefined : max}
        aria-valuenow={numeric}
        data-step={usd ? '0.000001' : '1'}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : undefined}
        readonly={disabled}
        aria-disabled={disabled || undefined}
        {value}
        oninput={update}
        onchange={update}
        onfocusout={keepInput}
      />
    </div>
    {#if error}<div
        id="{id}-error"
        class="pana-field__status pana-field__status--error"
        role="alert"
      >
        {error}
      </div>{/if}
  </div>
</div>
