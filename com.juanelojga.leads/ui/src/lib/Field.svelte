<script lang="ts">
  import { pana } from './design';
  let {
    id,
    label,
    value = $bindable(),
    hint = '',
    error = '',
    options,
    kind = 'text',
    disabled = false,
    onchange,
    placeholder = '',
  }: {
    id: string;
    label: string;
    value?: string;
    hint?: string;
    error?: string;
    options?: { value: string; label: string }[];
    kind?: string;
    disabled?: boolean;
    onchange?: (value: string) => void;
    placeholder?: string;
  } = $props();
  const attrs = $derived({
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? id + '-status' : undefined,
  });
</script>

<div class="pana-field" class:pana-field--disabled={disabled}>
  <div class="pana-field__labels"><label class="pana-field__label" for={id}>{label}</label></div>
  <div class="pana-field__control">
    {#if options}
      <select
        {...attrs}
        {disabled}
        class="pana-selector"
        bind:value
        onchange={(e) => onchange?.(e.currentTarget.value)}
      >
        {#each options as option, i (i)}<option value={option.value}>{option.label}</option>{/each}
      </select>
    {:else if kind === 'textarea'}
      <div
        class="pana-text-area"
        class:pana-text-area--error={!!error}
        class:pana-text-area--disabled={disabled}
      >
        <textarea
          {...attrs}
          rows="4"
          readonly={disabled}
          aria-disabled={disabled || undefined}
          class="pana-text-area__control"
          {placeholder}
          bind:value
          oninput={(e) => onchange?.(e.currentTarget.value)}></textarea>
      </div>
    {:else if kind === 'checkbox'}
      <input
        {...attrs}
        type="checkbox"
        {disabled}
        class="pana-checkbox"
        checked={value === 'true'}
        onchange={(e) => {
          value = String(e.currentTarget.checked);
          onchange?.(value ?? '');
        }}
      />
    {:else}
      <div
        class="pana-text-input"
        class:pana-text-input--error={!!error}
        class:pana-text-input--disabled={disabled}
        use:pana={['PanaTextInput']}
      >
        <input
          {...attrs}
          class="pana-text-input__input"
          readonly={disabled}
          aria-disabled={disabled || undefined}
          type={kind === 'number' ? 'text' : kind}
          inputmode={kind === 'number' ? 'decimal' : undefined}
          {placeholder}
          {value}
          oninput={(e) => {
            value = e.currentTarget.value;
            onchange?.(value ?? '');
          }}
        />
      </div>
    {/if}
  </div>
  {#if error || hint}
    <div
      id="{id}-status"
      class="pana-field__status"
      class:pana-field__status--error={!!error}
      role={error ? 'alert' : undefined}
    >
      {error || hint}
    </div>
  {/if}
</div>
