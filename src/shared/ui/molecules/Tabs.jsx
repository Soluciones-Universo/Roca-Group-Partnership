export function Tabs({ id, labels, value, onChange }) {
  return (
    <div className="tabs" id={id}>
      {labels.map((label, i) => (
        <button
          key={label}
          aria-pressed={value === i}
          onClick={() => onChange(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
