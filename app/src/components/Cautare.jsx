// Exercitiul 3a - campul de cautare controlat
export default function Cautare({ valoare, onChange }) {
  return (
    <div className="cautare">
      <input
        type="search"
        placeholder="Caută după oraș sau țară"
        value={valoare}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
