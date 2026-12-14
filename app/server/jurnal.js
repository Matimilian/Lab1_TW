// Exercitiul 4a - middleware-ul care scrie fiecare cerere terminata in tabela jurnal
import { pool } from './db.js'

export function jurnal(req, res, next) {
  const inceput = process.hrtime.bigint()
  // calea se retine aici: in interiorul unui router, req.path ar deveni '/'
  const cale = req.originalUrl
  const metoda = req.method

  // codul de stare si durata se cunosc abia dupa ce raspunsul a plecat
  res.on('finish', async () => {
    const durata = Number(process.hrtime.bigint() - inceput) / 1e6
    try {
      await pool.query(
        'INSERT INTO jurnal (metoda, cale, status, durata_ms) VALUES (?, ?, ?, ?)',
        [metoda, cale.slice(0, 255), res.statusCode, Math.round(durata)],
      )
    } catch (err) {
      // raspunsul a plecat deja: eroarea nu mai poate deveni raspuns, doar se afiseaza
      console.error('Jurnal: INSERT esuat:', err.message)
    }
  })

  next()
}
