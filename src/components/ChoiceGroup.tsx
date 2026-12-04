interface Props<K extends string> {
  label: string;
  options: Record<K, { label: string; points: number }>;
  value: K;
  onChange: (value: K) => void;
}

/** Grupo de opções em "pílulas", mostrando quantos pontos cada resposta vale. */
export function ChoiceGroup<K extends string>({ label, options, value, onChange }: Props<K>) {
  return (
    <div className="question" role="radiogroup" aria-label={label}>
      <span className="label">{label}</span>
      <div className="choices">
        {(Object.keys(options) as K[]).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={value === key}
            className={`choice ${value === key ? "is-active" : ""}`}
            onClick={() => onChange(key)}
          >
            {options[key].label}
            <span className="pts">+{options[key].points}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
