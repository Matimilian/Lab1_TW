// Exercitiul 1a - modulul de cereri pentru destinatii
// Ex. 5: portul se schimba temporar in 3002, apoi se pune la loc pe 3001.
const API_URL = 'http://localhost:3002' // TEMPORAR pentru ex. 5; dupa exercitiu se pune la loc 3001

async function verifica(response) {
  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }
  return response.json()
}

// Ex. 5c: primeste pagina si intoarce obiectul intreg {first, prev, next, last, pages, items, data}
export async function getDestinatii(pagina) {
  const response = await fetch(`${API_URL}/destinatii?_page=${pagina}&_per_page=20`)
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
