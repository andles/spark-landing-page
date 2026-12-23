import { fieldClass } from './toolForm';

type ToolTextFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
};

/** Labeled field for the header of a template builder (order number, dates, addresses, totals). */
export function ToolTextField({ id, label, value, onChange, type = 'text', placeholder }: ToolTextFieldProps) {
  const isNumber = type === 'number';
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="block truncate text-xs font-medium text-white/70">{label}</span>
      <input
        id={id}
        type={type}
        min={isNumber ? 0 : undefined}
        step={isNumber ? 'any' : undefined}
        inputMode={isNumber ? 'decimal' : undefined}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`mt-1.5 ${fieldClass}`}
      />
    </label>
  );
}
