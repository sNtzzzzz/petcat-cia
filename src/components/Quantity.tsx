import { Minus, Plus } from "lucide-react";
export function Quantity({
  value,
  onChange,
  name,
  max = 99,
}: {
  value: number;
  onChange: (n: number) => void;
  name: string;
  max?: number;
}) {
  return (
    <div className="quantity" role="group" aria-label={`Quantidade de ${name}`}>
      <button
        type="button"
        aria-label={`Diminuir quantidade de ${name}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <output aria-label={`Quantidade de ${name}`} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        aria-label={`Aumentar quantidade de ${name}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
