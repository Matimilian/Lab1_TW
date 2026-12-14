// Lucrarea 5 - backendul City Explorer: Express + MariaDB
import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import statistici from './rute/statistici.js'
import raportJurnal from './rute/jurnal.js'

const app = express()

// Sectiunea 3.1 / fisa: tipareste fiecare cerere primita, in ordinea sosirii.
// Sta primul, ca sa vada si cererile OPTIONS la care cors() raspunde singur.
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

// Exercitiul 4d: jurnal se inregistreaza INAINTEA lui cors(). cors() raspunde singur
// la cererea OPTIONS de verificare prealabila (204) si nu mai apeleaza next(),
// deci un middleware scris dupa el nu ar vedea niciodata acea cerere.
app.use(jurnal)
app.use(cors()) // permite paginii (portul 5173) sa foloseasca raspunsul
app.use(express.json()) // citeste corpul cererilor POST si PATCH

// Exercitiul 1c - ruta de ecou, temporara, pentru punctul 1 al fisei
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

// conversiile cerute de interfata: id ca sir, vizitat ca valoare logica
const pentruInterfata = (d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })

// Exercitiul 1b - toate destinatiile, ordonate dupa identificator
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )
  res.json(randuri.map(pentruInterfata))
})

// Exercitiul 5a - cautarea exacta dupa oras, cu parametru
app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras],
  )
  res.json(randuri.map(pentruInterfata))
})

// Exercitiul 2 - adaugarea unei destinatii
app.post('/api/destinatii', async (req, res) => {
  const { oras, tara, zile } = req.body

  // a) validarea se face din nou pe server: interfata poate fi ocolita
  const textValid = (v) => typeof v === 'string' && v.trim() !== ''
  if (!textValid(oras) || !textValid(tara) || !Number.isInteger(zile) || zile < 1 || zile > 30) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  // b) patru semne de intrebare; destinatia noua porneste nevizitata
  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras.trim(), tara.trim(), zile, false],
  )

  // c) 201 si obiectul complet, cu id-ul generat de baza
  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// Exercitiul 3a - marcarea ca vizitat
app.patch('/api/destinatii/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { vizitat } = req.body

  if (!Number.isInteger(id) || typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query('UPDATE destinatii SET vizitat = ? WHERE id = ?', [
    vizitat,
    id,
  ])

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: `Destinația ${id} nu există.` })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [id],
  )
  res.json(pentruInterfata(randuri[0]))
})

// Exercitiul 3c - panoul de statistici
app.use('/api/statistici', statistici)

// Exercitiul 4b - raportul jurnalului
app.use('/api/jurnal', raportJurnal)

const PORT = Number(process.env.PORT) || 3000
app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`)
})
