import { useState, useEffect } from 'react'
import { stockApi } from '../../services/api'
import { PageHeader, Loading, Badge } from '../../components/UI'
import { Package, TrendingUp, TrendingDown } from 'lucide-react'

export function Stock() {
  const [stock, setStock]     = useState([])
  const [mvts, setMvts]       = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab]         = useState('stock')

  useEffect(() => {
    setLoading(true)
    Promise.all([stockApi.list({}), stockApi.mouvements({})]).then(([s,m]) => {
      setStock(s.data); setMvts(m.data.data || m.data)
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <PageHeader title="Gestion du stock" subtitle="Téléphones disponibles en réserve"/>
      <div className="flex gap-1 border-b border-gray-200 mb-4">
        {[['stock','Stock disponible'],['mouvements','Mouvements']].map(([id,label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${tab===id?'border-chu-mid text-chu-mid':'border-transparent text-gray-500 hover:text-gray-700'}`}>{label}</button>
        ))}
      </div>
      {loading ? <Loading/> : tab === 'stock' ? (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Marque / Modèle','Numéro','Type','Marché','Statut'].map(h=>(
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stock.length===0&&<tr><td colSpan={5} className="text-center py-10 text-gray-400 text-sm">Aucun téléphone en stock.</td></tr>}
              {stock.map(t=>(
                <tr key={t.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{t.marque} {t.modele}</td>
                  <td className="px-4 py-3 text-chu-mid">{t.numero}</td>
                  <td className="px-4 py-3">{t.type}</td>
                  <td className="px-4 py-3 text-xs">{t.marche?`${t.marche.numero}/${t.marche.annee}`:'—'}</td>
                  <td className="px-4 py-3"><Badge label="Disponible" type="warning"/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>{['Téléphone','Type','Quantité','Motif','Date'].map(h=>(
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {mvts.length===0&&<tr><td colSpan={5} className="text-center py-10 text-gray-400 text-sm">Aucun mouvement.</td></tr>}
              {mvts.map(m=>(
                <tr key={m.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-3">{m.telephone?.marque} {m.telephone?.modele}</td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 text-xs font-medium ${m.type==='Entree'?'text-green-700':'text-red-700'}`}>
                      {m.type==='Entree'?<TrendingUp size={13}/>:<TrendingDown size={13}/>}{m.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{m.quantite}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{m.motif||'—'}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{m.created_at?.split('T')[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Stock
