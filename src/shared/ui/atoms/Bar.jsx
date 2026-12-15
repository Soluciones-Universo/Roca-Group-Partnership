export function Bar({ value }) {
  return (
    <div className="bar">
      <span style={{ width: value + "%" }} />
    </div>
  );
}
