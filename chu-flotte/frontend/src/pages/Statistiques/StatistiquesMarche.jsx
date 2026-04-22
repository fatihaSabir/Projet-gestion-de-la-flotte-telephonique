import { useState, useEffect } from 'react'
import { statistiquesApi, marcheApi, structureApi, serviceApi } from '../../services/api'
import { PageHeader, Loading, Badge, StatCard } from '../../components/UI'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { FileText, Users, Smartphone, BarChart2, Filter } from 'lucide-react'

const COLORS = ['#2E5FA3','#4472C4','#60a5fa','#93c5fd','#1e3a8a','#bfdbfe','#3b82f6']

// ═══════════════════════════════════════════════════════════════
// ONGLETS
// ═══════════════════════════════════════════════════════════════
const TABS = [
  { id: 'marche',    label: 'Stats par marché',   icon: FileText  },
  { id: 'dashboard', label: 'Dashboard filtrable', icon: BarChart2 },
  { id: 'filtres',   label: 'Filtres avancés',     icon: Filter    },
]

export default function StatistiquesMarche() {
  const [tab, setTab] = useState('marche')

  return (
    <div>
      <PageHeader title="Statistiques avancées"
        subtitle="Analyse par marché · Dashboard filtrable · Filtres multicritères"/>

      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${tab === id ? 'border-chu-mid text-chu-mid' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Icon size={15}/>{label}
          </button>
        ))}
      </div>

      {tab === 'marche'    && <StatsParMarche />}
      {tab === 'dashboard' && <DashboardFiltrable />}
      {tab === 'filtres'   && <FiltresAvances />}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// STATS PAR MARCHÉ
// ═══════════════════════════════════════════════════════════════
function StatsParMarche() {
  const [marches, setMarches]   = useState([])
  const [selected, setSelected] = useState('')
  const [data, setData]         = useState(null)
  const [loading, setLoading]   = useState(false)

  useEffect(() => { marcheApi.list().then(r => setMarches(r.data)) }, [])

  const charger = async () => {
    if (!selected) return
    setLoading(true)
    try {
      const { data: d } = await statistiquesApi.parMarche(selected)
      setData(d)
    } catch { } finally { setLoading(false) }
  }

  return (
    <div className="space-y-5">
      {/* Sélection marché */}
      <div className="card flex gap-3 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Sélectionner un marché</label>
          <select className="input-field" value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">Choisir un marché…</option>
            {marches.map(m => (
              <option key={m.id} value={m.id}>{m.numero}/{m.annee} — {m.description || ''}</option>
            ))}
          </select>
        </div>
        <button onClick={charger} className="btn-primary">Afficher les statistiques</button>
      </div>

      {loading && <Loading />}

      {data && !loading && (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-4">
            <StatCard label="Téléphones dans ce marché" value={data.total_telephones} icon={Smartphone} color="blue"/>
            <StatCard label="Personnes concernées"      value={data.total_personnes}  icon={Users}      color="green"/>
            <StatCard label="Marques différentes"       value={data.par_marque.length} icon={BarChart2}  color="purple"/>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Répartition par marque */}
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 text-sm">Répartition par marque</h3>
              {data.par_marque.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={data.par_marque} dataKey="total" nameKey="marque"
                      cx="50%" cy="50%" outerRadius={80}
                      label={({ marque, percent }) => `${marque} ${(percent * 100).toFixed(0)}%`}>
                      {data.par_marque.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-gray-400 text-sm text-center py-8">Aucune donnée</p>}
            </div>

            {/* Téléphones du marché */}
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 text-sm">Téléphones du marché {data.marche.numero}/{data.marche.annee}</h3>
              <div className="overflow-y-auto max-h-56 space-y-2">
                {data.telephones.map((t, i) => (
                  <div key={i} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                    <div>
                      <p className="font-medium text-chu-mid">{t.numero}</p>
                      <p className="text-xs text-gray-500">{t.marque} {t.modele} · {t.type}</p>
                      <p className="text-xs text-gray-400">BC : {t.bon_commande}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-gray-700">{t.affecte_a}</p>
                      <Badge label={t.statut}
                        type={t.statut === 'Affecte' ? 'success' : t.statut === 'Disponible' ? 'warning' : 'default'}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Personnes concernées */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4 text-sm">
              Personnes concernées par le marché {data.marche.numero}/{data.marche.annee}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>{['Bénéficiaire','Fonction','Numéro ligne','Téléphone','Service','Structure','Période','Statut'].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}</tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.personnes.map((p, i) => (
                    <tr key={i} className={`hover:bg-gray-50 ${p.statut === 'Active' ? 'bg-green-50/30' : ''}`}>
                      <td className="px-3 py-2.5 font-medium text-gray-800">{p.nom_beneficiaire}</td>
                      <td className="px-3 py-2.5 text-xs text-gray-500">{p.fonction || '—'}</td>
                      <td className="px-3 py-2.5 text-chu-mid font-medium text-xs">{p.numero_ligne}</td>
                      <td className="px-3 py-2.5 text-xs">{p.marque}<br/><span className="text-gray-400">{p.type}</span></td>
                      <td className="px-3 py-2.5 text-xs">{p.service}</td>
                      <td className="px-3 py-2.5 text-xs font-medium">{p.structure}</td>
                      <td className="px-3 py-2.5 text-xs text-gray-500">{p.date_debut} → {p.date_fin ?? '…'}</td>
                      <td className="px-3 py-2.5">
                        <Badge label={p.statut} type={p.statut === 'Active' ? 'success' : 'default'}/>
                      </td>
                    </tr>
                  ))}
                  {data.personnes.length === 0 && (
                    <tr><td colSpan={8} className="text-center py-8 text-gray-400 text-sm">Aucune personne trouvée.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// DASHBOARD FILTRABLE (par hôpital / service)
// ═══════════════════════════════════════════════════════════════
function DashboardFiltrable() {
  const [structures, setStructures] = useState([])
  const [services, setServices]     = useState([])
  const [filtStructure, setFS]      = useState('')
  const [filtService, setFSvc]      = useState('')
  const [data, setData]             = useState(null)
  const [loading, setLoading]       = useState(false)

  useEffect(() => {
    structureApi.list().then(r => setStructures(r.data))
    serviceApi.list({}).then(r => setServices(r.data))
  }, [])

  const charger = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filtStructure) params.structure_id = filtStructure
      if (filtService)   params.service_id   = filtService
      const { data: d } = await statistiquesApi.dashboard(params)
      setData(d)
    } catch {} finally { setLoading(false) }
  }

  // Filtrer services selon structure choisie
  const servicesFiltres = filtStructure
    ? services.filter(s => s.division?.structure?.id === parseInt(filtStructure))
    : services

  return (
    <div className="space-y-5">
      {/* Filtres */}
      <div className="card flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Filtrer par structure / hôpital</label>
          <select className="input-field min-w-[220px]" value={filtStructure}
            onChange={e => { setFS(e.target.value); setFSvc('') }}>
            <option value="">Toutes les structures</option>
            {structures.map(s => (
              <option key={s.id} value={s.id}>{s.abreviation} – {s.nom}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Filtrer par service</label>
          <select className="input-field min-w-[180px]" value={filtService}
            onChange={e => setFSvc(e.target.value)}>
            <option value="">Tous les services</option>
            {servicesFiltres.map(s => (
              <option key={s.id} value={s.id}>{s.nom} ({s.division?.structure?.abreviation})</option>
            ))}
          </select>
        </div>
        <button onClick={charger} className="btn-primary"><Filter size={15}/>Appliquer</button>
        <button onClick={() => { setFS(''); setFSvc(''); setData(null) }} className="btn-secondary">Réinitialiser</button>
      </div>

      {loading && <Loading />}

      {data && !loading && (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-4">
            <StatCard label="Lignes dans la sélection"        value={data.indicateurs.total_lignes}               icon={Smartphone} color="blue"/>
            <StatCard label="Affectations actives"             value={data.indicateurs.total_affectations_actives} icon={Users}      color="green"/>
            <StatCard label="Bénéficiaires distincts"         value={data.indicateurs.total_beneficiaires}        icon={Users}      color="purple"/>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Par service */}
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 text-sm">Affectations par service</h3>
              {data.par_service.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={data.par_service} margin={{ top:0, right:10, left:-20, bottom:20 }}>
                    <XAxis dataKey="service" tick={{ fontSize:10 }} angle={-30} textAnchor="end"/>
                    <YAxis tick={{ fontSize:11 }}/>
                    <Tooltip formatter={(v) => [v, 'Affectations']}/>
                    <Bar dataKey="total_affectations" fill="#2E5FA3" radius={[4,4,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-gray-400 text-sm text-center py-8">Aucune donnée</p>}
            </div>

            {/* Par structure */}
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 text-sm">Affectations par structure</h3>
              {data.par_structure.length > 0 ? (
                <div className="space-y-3">
                  {data.par_structure.map((s, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs font-bold text-chu-mid w-12 flex-shrink-0">{s.abreviation}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div className="bg-chu-mid h-2 rounded-full transition-all"
                          style={{ width: `${Math.min((s.total / Math.max(...data.par_structure.map(x=>x.total))) * 100, 100)}%` }}/>
                      </div>
                      <span className="text-sm font-semibold text-gray-800 w-8 text-right">{s.total}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-gray-400 text-sm text-center py-8">Aucune donnée</p>}
            </div>
          </div>
        </div>
      )}

      {!data && !loading && (
        <div className="card text-center py-16 text-gray-400">
          <BarChart2 size={40} className="mx-auto mb-3 opacity-20"/>
          <p className="text-sm">Sélectionnez des filtres et cliquez sur « Appliquer » pour voir les statistiques.</p>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// FILTRES AVANCÉS SUR TÉLÉPHONES
// ═══════════════════════════════════════════════════════════════
function FiltresAvances() {
  const [filtres, setFiltres]   = useState({ marche_numero:'', bon_commande_numero:'', marque:'', type:'', statut:'' })
  const [resultats, setRes]     = useState(null)
  const [loading, setLoading]   = useState(false)

  const chercher = async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filtres).filter(([,v]) => v !== ''))
      const { data } = await statistiquesApi.filtresAvances(params)
      setRes(data)
    } catch {} finally { setLoading(false) }
  }

  const f = (k,v) => setFiltres(p => ({ ...p, [k]: v }))
  const rows = resultats?.data || []

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">N° Marché (ex: 117)</label>
          <input className="input-field w-36" placeholder="117" value={filtres.marche_numero} onChange={e=>f('marche_numero',e.target.value)}/>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">N° Bon de commande</label>
          <input className="input-field w-36" placeholder="17" value={filtres.bon_commande_numero} onChange={e=>f('bon_commande_numero',e.target.value)}/>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Marque</label>
          <input className="input-field w-36" placeholder="Samsung, Nokia…" value={filtres.marque} onChange={e=>f('marque',e.target.value)}/>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Type</label>
          <select className="input-field" value={filtres.type} onChange={e=>f('type',e.target.value)}>
            <option value="">Tous</option><option>Smart</option><option>Simple</option><option>Basique</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Statut</label>
          <select className="input-field" value={filtres.statut} onChange={e=>f('statut',e.target.value)}>
            <option value="">Tous</option><option value="Disponible">Disponible</option>
            <option value="Affecte">Affecté</option><option value="Stock">Stock</option>
          </select>
        </div>
        <button onClick={chercher} className="btn-primary"><Filter size={15}/>Filtrer</button>
        <button onClick={() => { setFiltres({ marche_numero:'', bon_commande_numero:'', marque:'', type:'', statut:'' }); setRes(null) }} className="btn-secondary">Réinitialiser</button>
      </div>

      {loading && <Loading />}

      {resultats && !loading && (
        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b text-sm text-gray-600">
            <strong>{resultats.total}</strong> téléphone(s) trouvé(s)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>{['Numéro','Marque / Modèle','Type','Marché','Bon de commande','N° Prestation','Statut','Affecté à'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-10 text-gray-400 text-sm">Aucun résultat.</td></tr>
                )}
                {rows.map(t => (
                  <tr key={t.id} className="bg-white hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-chu-mid">{t.numero}</td>
                    <td className="px-4 py-3"><span className="font-medium">{t.marque}</span> <span className="text-gray-400">{t.modele}</span></td>
                    <td className="px-4 py-3 text-xs">{t.type}</td>
                    <td className="px-4 py-3 text-xs">{t.marche ? `${t.marche.numero}/${t.marche.annee}` : '—'}</td>
                    <td className="px-4 py-3 text-xs">{t.bon_commande ? `${t.bon_commande.numero}/${t.bon_commande.annee}` : '—'}</td>
                    <td className="px-4 py-3 text-xs">{t.numero_prestation || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge label={t.statut} type={t.statut==='Affecte'?'success':t.statut==='Disponible'?'warning':'default'}/>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {t.affectation_actuelle?.nom_beneficiaire || <span className="text-gray-300">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
