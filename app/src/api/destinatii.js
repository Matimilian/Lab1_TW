// Exercitiul 1a - modulul de cereri pentru destinatii
// Lucrarea 5, ex. 3b: datele vin acum din backendul Express (server/), nu din json-server
const API_URL = 'http://localhost:3000/api'

async function verifica(response) {
  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }
  return response.json()
}

export async function getDestinatii() {
  const response = await fetch(`${API_URL}/destinatii`)
  return verifica(response)
}

export async function postDestinatie(d) {
  const response = await fetch(`${API_URL}/destinatii`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(d),
  })
  return verifica(response)
}

export async function patchVizitat(id, vizitat) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vizitat }),
  })
  return verifica(response)
}
