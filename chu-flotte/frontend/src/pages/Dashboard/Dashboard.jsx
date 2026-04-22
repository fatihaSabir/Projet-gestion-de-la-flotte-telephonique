import { useState, useEffect } from 'react'
import { dashboardApi } from '../../services/api'
import { StatCard, Loading } from '../../components/UI'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Smartphone, PhoneCall, Package, Bell, CheckCircle, XCircle, BarChart2 } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

const COLORS = ['#2E5FA3','#4472C4','#60a5fa','#93c5fd','#bfdbfe','#1e3a8a','#1d4ed8','#3b82f6']

export default function Dashboard() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.get().then(r => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />
  if (!data)   return <p className="text-gray-500">Impossible de charger le tableau de bord.</p>

  const { indicateurs, par_structure, par_type, par_forfait, par_marche, affectations_recentes } = data

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-500 text-sm">Vue d'ensemble de la flotte téléphonique – CHU Mohammed VI</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total lignes"        value={indicateurs.total_lignes}          icon={PhoneCall}  color="blue"   />
        <StatCard label="Lignes affectées"    value={indicateurs.lignes_affectees}      icon={CheckCircle} color="green"  />
        <StatCard label="Lignes disponibles"  value={indicateurs.lignes_disponibles}    icon={XCircle}    color="orange" />
        <StatCard label="Total téléphones"    value={indicateurs.total_telephones}      icon={Smartphone} color="purple" />
        <StatCard label="Tél. disponibles"    value={indicateurs.telephones_disponibles} icon={Package}    color="green"  />
        <StatCard label="Stock"               value={indicateurs.stock_disponible}       icon={Package}    color="blue"   />
        <StatCard label="Alertes actives"     value={indicateurs.alertes_non_lues}       icon={Bell}       color="red"    />
        <StatCard label="Statistiques"        value="↗"                                 icon={BarChart2}  color="purple" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Par structure */}
        <div className="card col-span-2">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Lignes affectées par structure</h3>
          {par_structure?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={par_structure} margin={{top:0,right:10,left:-20,bottom:0}}>
                <XAxis dataKey="nom" tick={{fontSize:11}} />
                <YAxis tick={{fontSize:11}} />
                <Tooltip />
                <Bar dataKey="total" fill="#2E5FA3" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm py-8 text-center">Aucune affectation active</p>}
        </div>

        {/* Par type */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Types de téléphones</h3>
          {par_type?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={par_type} dataKey="total" nameKey="type" cx="50%" cy="50%" outerRadius={70} label={({type,percent})=>`${type} ${(percent*100).toFixed(0)}%`}>
                  {par_type.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Pie>
                <Tooltip/>
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm py-8 text-center">Aucune donnée</p>}
        </div>
      </div>

      {/* Marchés + Affectations récentes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Marchés */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Téléphones par marché</h3>
          <div className="space-y-3">
            {par_marche?.map(m => (
              <div key={m.numero} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700">{m.numero}/{m.annee}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-100 rounded-full h-1.5">
                    <div className="bg-chu-mid h-1.5 rounded-full" style={{width:`${Math.min((m.total/20)*100,100)}%`}}/>
                  </div>
                  <span className="text-sm font-semibold text-gray-800 w-6 text-right">{m.total}</span>
                </div>
              </div>
            ))}
            {!par_marche?.length && <p className="text-gray-400 text-sm">Aucun marché</p>}
          </div>
        </div>

        {/* Affectations récentes */}
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Affectations récentes</h3>
          <div className="space-y-3">
            {affectations_recentes?.map(a => (
              <div key={a.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                <div className="w-8 h-8 bg-chu-light rounded-full flex items-center justify-center flex-shrink-0">
                  <PhoneCall size={14} className="text-chu-mid"/>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{a.beneficiaire}</p>
                  <p className="text-xs text-gray-500">{a.numero} · {a.service}</p>
                </div>
                <span className={a.statut === 'Active' ? 'badge-active' : 'badge-inactive'}>{a.statut}</span>
              </div>
            ))}
            {!affectations_recentes?.length && <p className="text-gray-400 text-sm">Aucune affectation</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
