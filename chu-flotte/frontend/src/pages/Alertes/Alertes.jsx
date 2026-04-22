import { useState, useEffect } from 'react'
import { alerteApi } from '../../services/api'
import { PageHeader, Loading } from '../../components/UI'
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const niveauStyle = {
  Info:    'border-blue-200 bg-blue-50',
  Warning: 'border-yellow-200 bg-yellow-50',
  Danger:  'border-red-200 bg-red-50',
}
const niveauDot = { Info:'bg-blue-400', Warning:'bg-yellow-400', Danger:'bg-red-500' }

export default function Alertes() {
  const [alertes, setAlertes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtre, setFiltre]   = useState('toutes') // toutes | non_lues | lues

  const load = () => {
    setLoading(true)
    const params = filtre === 'non_lues' ? { est_lue:'false' } : filtre === 'lues' ? { est_lue:'true' } : {}
    alerteApi.list(params).then(r => setAlertes(r.data.data || r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [filtre])

  const lireUne = async id => {
    await alerteApi.marquerLue(id); load()
  }
  const lireTout = async () => {
    await alerteApi.marquerToutesLues(); toast.success('Toutes marquées comme lues.'); load()
  }
  const suppr = async id => {
    await alerteApi.delete(id); load()
  }

  const nonLues = alertes.filter(a => !a.est_lue).length

  return (
    <div>
      <PageHeader title="Alertes système"
        subtitle={`${nonLues} alerte(s) non lue(s)`}
        action={
          <div className="flex gap-2">
            <button onClick={lireTout} className="btn-secondary"><CheckCheck size={15}/>Tout marquer lu</button>
          </div>
        }
      />

      {/* Filtres */}
      <div className="flex gap-1 border-b border-gray-200 mb-4">
        {[['toutes','Toutes'],['non_lues','Non lues'],['lues','Lues']].map(([id,label]) => (
          <button key={id} onClick={() => setFiltre(id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${filtre===id?'border-chu-mid text-chu-mid':'border-transparent text-gray-500 hover:text-gray-700'}`}>{label}</button>
        ))}
      </div>

      {loading ? <Loading/> : (
        <div className="space-y-3">
          {alertes.length === 0 && (
            <div className="card text-center py-14">
              <Bell size={32} className="mx-auto text-gray-200 mb-3"/>
              <p className="text-gray-400 text-sm">Aucune alerte.</p>
            </div>
          )}
          {alertes.map(a => (
            <div key={a.id} className={`card border flex items-start gap-4 ${niveauStyle[a.niveau]} ${!a.est_lue?'shadow-sm':''}`}>
              <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${niveauDot[a.niveau]} ${!a.est_lue?'':'opacity-40'}`}/>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-gray-600 uppercase">{a.type}</span>
                  {!a.est_lue && <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold bg-chu-mid text-white">NOUVEAU</span>}
                </div>
                <p className="text-sm text-gray-800">{a.message}</p>
                <p className="text-xs text-gray-400 mt-1">{a.created_at?.split('T')[0]}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {!a.est_lue && (
                  <button onClick={() => lireUne(a.id)} title="Marquer comme lu"
                    className="text-gray-400 hover:text-green-600 p-1.5 rounded hover:bg-white/50">
                    <Check size={15}/>
                  </button>
                )}
                <button onClick={() => suppr(a.id)} title="Supprimer"
                  className="text-gray-400 hover:text-red-600 p-1.5 rounded hover:bg-white/50">
                  <Trash2 size={15}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
