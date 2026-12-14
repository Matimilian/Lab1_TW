// Exercitiul 4b - raportul jurnalului: cele mai cerute adrese
import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

// GET /api/jurnal/raport, cu filtrul optional ?metoda=GET
router.get('/raport', async (req, res) => {
  const metoda = req.query.metoda ?? ''

  // Varianta initiala, cu valoarea LIPITA in text (doar pentru fisa, punctul 4).
  // Este vulnerabila la SQL injection si cade la orice apostrof (O'Brien):
  //   const filtru = metoda !== '' ? `WHERE metoda = '${metoda}'` : ''
  //   const [randuri] = await pool.query(`SELECT ... FROM jurnal ${filtru} GROUP BY ...`)

  // Varianta corectata: valoarea pleaca separat, in locul semnului ?
  let sql = 'SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms FROM jurnal'
  const valori = []

  if (metoda !== '') {
    sql += ' WHERE metoda = ?'
    valori.push(metoda)
  }

  sql += ' GROUP BY metoda, cale ORDER BY cereri DESC LIMIT 10'

  const [randuri] = await pool.query(sql, valori)

  // COUNT si AVG sosesc ca BIGINT / DECIMAL; AVG ajunge in JavaScript ca sir
  res.json(
    randuri.map((r) => ({
      metoda: r.metoda,
      cale: r.cale,
      cereri: Number(r.cereri),
      medie_ms: Number(r.medie_ms),
    })),
  )
})

export default router
