// Exercitiul 4 - varianta CORECTATA (cele cinci greseli de cod reparate)
import { useEffect, useState } from 'react'

export default function PanouStatistici() {
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [prag, setPrag] = useState('3')

  useEffect(() => {
    async function incarca() {
      try {
        const response = await fetch('http://localhost:3001/destinatii')

        if (!response.ok) {
          throw new Error(`Serverul a răspuns cu ${response.status}`)
        }

        const date = await response.json()
        setDestinatii(date)
      } catch (err) {
        setEroare(err.message)
      } finally {
        // Greseala 5: era in try, deci la eroare ramanea pe "Se incarca..."
        setIncarcare(false)
      }
    }

    incarca()
  }, [])

  if (incarcare) {
    return <p className="stare">Se încarcă statisticile...</p>
  }

  if (eroare) {
    return <p className="stare eroare">Statistici indisponibile: {eroare}</p>
  }

  // Greseala 3: era > ("cel putin" inseamna >=), Porto (3 zile) lipsea
  const filtrate = destinatii.filter((d) => d.zile >= Number(prag))
  // Greseala 1: totalul era calculat din toate destinatiile, nu din cele filtrate
  const totalZile = filtrate.reduce((suma, d) => suma + d.zile, 0)
  const medie = filtrate.length === 0 ? 0 : totalZile / filtrate.length

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{' '}
        <input
          type="number"
          value={prag}
          // Greseala 4: onChange={setPrag} punea in stare obiectul eveniment
          onChange={(event) => setPrag(event.target.value)}
        />{' '}
        zile
      </label>

      {/* Greseala 2: era filtrate.length && ..., adevarat tocmai cand lista NU e goala */}
      {filtrate.length === 0 && (
        <p className="gol">Nicio destinație cu cel puțin {prag} zile.</p>
      )}

      {filtrate.length > 0 && (
        <ul>
          <li>Destinații: {filtrate.length}</li>
          <li>Total zile: {totalZile}</li>
          <li>Media: {medie.toFixed(1)} zile</li>
        </ul>
      )}
    </section>
  )
}
