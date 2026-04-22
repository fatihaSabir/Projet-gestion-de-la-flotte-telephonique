import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
})

// Attach token
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('chu_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// Handle 401
api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('chu_token')
      localStorage.removeItem('chu_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Auth ──
export const authApi = {
  login:   d  => api.post('/login', d),
  logout:  () => api.post('/logout'),
  me:      () => api.get('/me'),
}

// ── Dashboard ──
export const dashboardApi = {
  get:   () => api.get('/dashboard'),
  stats: () => api.get('/dashboard/stats'),
}

// ── Structures / Divisions / Services ──
export const structureApi = {
  list:       ()     => api.get('/structures'),
  get:        id     => api.get(`/structures/${id}`),
  create:     d      => api.post('/structures', d),
  update:     (id,d) => api.put(`/structures/${id}`, d),
  delete:     id     => api.delete(`/structures/${id}`),
  divisions:  id     => api.get(`/structures/${id}/divisions`),
}
export const divisionApi = {
  list:    p  => api.get('/divisions', { params: p }),
  create:  d  => api.post('/divisions', d),
  update:  (id,d) => api.put(`/divisions/${id}`, d),
  delete:  id => api.delete(`/divisions/${id}`),
  services: id => api.get(`/divisions/${id}/services`),
}
export const serviceApi = {
  list:   p      => api.get('/services', { params: p }),
  create: d      => api.post('/services', d),
  update: (id,d) => api.put(`/services/${id}`, d),
  delete: id     => api.delete(`/services/${id}`),
}

// ── Lignes Téléphoniques ──
export const ligneApi = {
  list:        p      => api.get('/lignes', { params: p }),
  get:         id     => api.get(`/lignes/${id}`),
  create:      d      => api.post('/lignes', d),
  update:      (id,d) => api.put(`/lignes/${id}`, d),
  delete:      id     => api.delete(`/lignes/${id}`),
  historique:  id     => api.get(`/lignes/${id}/historique`),
}

// ── Téléphones ──
export const telephoneApi = {
  list:        p      => api.get('/telephones', { params: p }),
  get:         id     => api.get(`/telephones/${id}`),
  create:      d      => api.post('/telephones', d),
  update:      (id,d) => api.put(`/telephones/${id}`, d),
  delete:      id     => api.delete(`/telephones/${id}`),
  disponibles: ()     => api.get('/telephones/disponibles'),
  historique:  id     => api.get(`/telephones/${id}/historique`),
  uploadPJ:    (id,f) => {
    const fd = new FormData(); fd.append('fichier', f)
    return api.post(`/telephones/${id}/pieces-jointes`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  deletePJ:    pjId   => api.delete(`/pieces-jointes/${pjId}`),
}

// ── Marchés ──
export const marcheApi = {
  list:        ()     => api.get('/marches'),
  get:         id     => api.get(`/marches/${id}`),
  create:      d      => api.post('/marches', d),
  update:      (id,d) => api.put(`/marches/${id}`, d),
  delete:      id     => api.delete(`/marches/${id}`),
  telephones:  id     => api.get(`/marches/${id}/telephones`),
}

// ── Bons de commande ──
export const bonCommandeApi = {
  list:   p      => api.get('/bons-commande', { params: p }),
  create: d      => api.post('/bons-commande', d),
  update: (id,d) => api.put(`/bons-commande/${id}`, d),
  delete: id     => api.delete(`/bons-commande/${id}`),
}

// ── Affectations ──
export const affectationApi = {
  list:     p      => api.get('/affectations', { params: p }),
  get:      id     => api.get(`/affectations/${id}`),
  create:   d      => api.post('/affectations', d),
  update:   (id,d) => api.put(`/affectations/${id}`, d),
  delete:   id     => api.delete(`/affectations/${id}`),
  cloturer: (id,d) => api.put(`/affectations/${id}/cloturer`, d),
}

// ── Stock ──
export const stockApi = {
  list:        p => api.get('/stock', { params: p }),
  mouvements:  p => api.get('/stock/mouvements', { params: p }),
  entree:      d => api.post('/stock/entree', d),
  sortie:      d => api.post('/stock/sortie', d),
}

// ── Alertes ──
export const alerteApi = {
  list:            p  => api.get('/alertes', { params: p }),
  marquerLue:      id => api.put(`/alertes/${id}/lire`),
  marquerToutesLues: () => api.put('/alertes/lire-toutes'),
  delete:          id => api.delete(`/alertes/${id}`),
}

// ── Recherche avancée (NOUVEAU) ──
export const rechercheApi = {
  parEmploye:  q  => api.get('/recherche/employe', { params: { q } }),
  parNumero:   n  => api.get('/recherche/numero', { params: { numero: n } }),
  transferer:  d  => api.post('/recherche/transfert', d),
}

// ── Statistiques avancées (NOUVEAU) ──
export const statistiquesApi = {
  dashboard:    p        => api.get('/statistiques/dashboard', { params: p }),
  parMarche:    marcheId => api.get(`/statistiques/marche/${marcheId}`),
  filtresAvances: p      => api.get('/statistiques/filtres', { params: p }),
}
