import { useEffect, useState } from 'react'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import { getDestinatii, postDestinatie, patchVizitat } from './api/destinatii.js'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Rezumat from './components/Rezumat.jsx'
import Cautare from './components/Cautare.jsx'
import './App.css'

export default function App() {
  // Exercitiul 1b - cele trei stari ale cererii
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)

  // Exercitiul 2c - butonul dezactivat cat timp cererea POST e in curs
  const [seTrimite, setSeTrimite] = useState(false)
  const [eroareActiune, setEroareActiune] = useState(null)

  // Exercitiul 3a - textul cautarii sta in App
  const [cautare, setCautare] = useState('')

  // Exercitiul 5c - paginarea
  const [pagina, setPagina] = useState(1)
  const [totalPagini, setTotalPagini] = useState(1)

  useEffect(() => {
    async function incarca() {
      try {
        setIncarcare(true)
        const raspuns = await getDestinatii(pagina)
        setDestinatii(raspuns.data)
        setTotalPagini(raspuns.pages)
      } catch (error) {
        setEroare(error.message)
      } finally {
        setIncarcare(false)
      }
    }

    incarca()
  }, [pagina]) // o schimbare de pagina declanseaza o cerere noua

  // Exercitiul 1c - marcarea trece prin server
  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)
    if (!destinatie) return

    try {
      setEroareActiune(null)
      const salvata = await patchVizitat(id, !destinatie.vizitat)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
    } catch (error) {
      setEroareActiune(`Marcarea nu a reușit: ${error.message}`)
    }
  }

  // Exercitiul 2c - in stare intra obiectul intors de server, cu id-ul lui
  async function handleAdd(destinatie) {
    setSeTrimite(true)
    try {
      setEroareActiune(null)
      const salvata = await postDestinatie(destinatie)
      setDestinatii((curent) => [...curent, salvata])
      return true
    } catch (error) {
      setEroareActiune(`Adăugarea nu a reușit: ${error.message}`)
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  // Rezumatul descrie aplicatia, deci se calculeaza din starea completa
  const nevizitate = getNevizitate(destinatii)

  // Exercitiul 3b - se filtreaza doar lista afisata
  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) => d.oras.toLowerCase().includes(text) || d.tara.toLowerCase().includes(text),
  )

  // Ex. 1b - starile cererii; ex. 3c - doua motive diferite pentru o lista goala
  let continut
  if (incarcare) {
    continut = <p className="stare">Se încarcă destinațiile...</p>
  } else if (eroare) {
    continut = <p className="stare eroare">A apărut o eroare: {eroare}</p>
  } else if (destinatii.length === 0) {
    continut = (
      <p className="gol">
        Nu există nicio destinație încă. Adaugă prima destinație cu formularul de mai sus.
      </p>
    )
  } else if (afisate.length === 0) {
    continut = <p className="gol">Niciun rezultat pentru «{cautare.trim()}».</p>
  } else {
    continut = <ListaDestinatii destinatii={afisate} onToggle={handleToggle} />
  }

  return (
    <main>
      <h1>City Explorer</h1>
      {!incarcare && !eroare && (
        <>
          <Rezumat
            total={destinatii.length}
            nevizitate={nevizitate.length}
            zile={totalZile(nevizitate)}
          />
          <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
          {eroareActiune && <p className="stare eroare">{eroareActiune}</p>}
          <Cautare valoare={cautare} onChange={setCautare} />
        </>
      )}
      {continut}

      <div className="paginare">
        <button type="button" disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)}>
          Înapoi
        </button>
        <span>pagina {pagina} din {totalPagini}</span>
        <button
          type="button"
          disabled={pagina === totalPagini}
          onClick={() => setPagina((p) => p + 1)}
        >
          Înainte
        </button>
      </div>
    </main>
  )
}
