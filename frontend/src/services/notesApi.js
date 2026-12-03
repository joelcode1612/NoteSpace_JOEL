async function request(path = '', options = {}) {
  const response = await fetch(`/api/notes${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.message || `Request failed (${response.status})`)
  }
  return response.status === 204 ? null : response.json()
}
export const notesApi = {
  list: () => request(),
  create: note => request('', { method: 'POST', body: JSON.stringify(note) }),
  update: (id, note) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(note) }),
  remove: id => request(`/${id}`, { method: 'DELETE' }),
}
