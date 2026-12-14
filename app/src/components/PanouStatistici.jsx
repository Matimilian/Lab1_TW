// Lucrarea 5 - panoul de statistici: cifrele se calculeaza in SQL (COUNT, SUM),
// pe server, la ruta /api/statistici; componenta doar le cere si le afiseaza.
import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [statistici, setStatistici] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    let anulat = false

    async function incarca() {
      try {
        setEroare(null)
        const date = await getStatistici(prag, tara.trim())
        if (!anulat) setStatistici(date)
      } catch (err) {
        if (!anulat) setEroare(err.message)
      }
    }

    incarca()
    // un raspuns vechi, sosit dupa o tasta noua, nu mai suprascrie starea
    return () => {
      anulat = true
    }
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{' '}
        <input type="number" min="1" value={prag} onChange={(e) => setPrag(e.target.value)} />{' '}
        zile
      </label>{' '}
      <label>
        Țara{' '}
        <input
          className="panou-tara"
          placeholder="toate"
          value={tara}
          onChange={(e) => setTara(e.target.value)}
        />
      </label>

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}

      {!eroare && statistici && statistici.destinatii === 0 && (
        <p className="gol">Nicio destinație care să respecte filtrul.</p>
      )}

      {!eroare && statistici && statistici.destinatii > 0 && (
        <ul>
          <li>Destinații: {statistici.destinatii}</li>
          <li>Total zile: {statistici.zile}</li>
          <li>Media: {statistici.medie.toFixed(1)} zile</li>
        </ul>
      )}
    </section>
  )
}
