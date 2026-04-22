import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { telephoneApi } from '../../services/api'
import { Loading, Badge } from '../../components/UI'
import { ArrowLeft, Info, History, Paperclip, Upload, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = [
  { id:'info',      label:'Informations',   icon:Info },
  { id:'historique',label:'Historique',      icon:History },
  { id:'pj',        label:'Pièces jointes', icon:Paperclip },
]

export default function TelephoneDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tel, setTel]   = useState(null)
  const [tab, setTab]   = useState('info')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    telephoneApi.get(id).then(r => setTel(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [id])

  const uploadFile = async e => {
    const file = e.target.files[0]; if (!file) return
    try {
      await telephoneApi.uploadPJ(id, file)
      toast.success('Fichier joint !'); load()
    } catch { toast.error('Erreur lors du téléversement.') }
  }

  const deletePJ = async pjId => {
    try { await telephoneApi.deletePJ(pjId); toast.success('Fichier supprimé.'); load() }
    catch { toast.error('Erreur.') }
  }

  if (loading) return <Loading/>
  if (!tel) return <p className="text-gray-500">Téléphone introuvable.</p>

  const statutColor = { Disponible:'warning', Affecte:'success', Stock:'info', Reforme:'default' }
  const affActuelle = tel.affectation_actuelle

  return (
    <div>
      {/* Retour */}
      <button onClick={() => navigate('/telephones')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-4 text-sm">
        <ArrowLeft size={16}/> Retour aux téléphones
      </button>

    
      <div className="card mb-4 flex items-center gap-5">
        <div className="w-14 h-14 bg-chu-light rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl">📱</div>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-gray-800">{tel.marque} {tel.modele}</h1>
          <p className="text-chu-mid font-medium">{tel.numero}</p>
          {tel.imei && <p className="text-gray-400 text-xs">IMEI : {tel.imei}</p>}
        </div>
        <Badge label={tel.statut} type={statutColor[tel.statut]}/>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-4 flex gap-1">
        {TABS.map(({ id:tid, label, icon:Icon }) => (
          <button key={tid} onClick={() => setTab(tid)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${tab===tid ? 'border-chu-mid text-chu-mid' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Icon size={15}/>{label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'info' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Caractéristiques */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4 text-sm">Caractéristiques techniques</h3>
            <dl className="space-y-2.5">
              {[
                ['Numéro', tel.numero],
                ['IMEI', tel.imei || '—'],
                ['N° Série', tel.numero_serie || '—'],
                ['Marque', tel.marque],
                ['Modèle', tel.modele],
                ['Type', tel.type],
                ['Statut', tel.statut],
              ].map(([k,v]) => (
                <div key={k} className="flex justify-between border-b border-gray-50 pb-2">
                  <dt className="text-sm text-gray-500">{k}</dt>
                  <dd className="text-sm font-medium text-gray-800">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Marché / Contrat */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4 text-sm">Marché & Contrat</h3>
            <dl className="space-y-2.5">
              {[
                ['Marché', tel.marche ? `${tel.marche.numero}/${tel.marche.annee}` : '—'],
                ['Bon de commande', tel.bon_commande ? `${tel.bon_commande.numero}/${tel.bon_commande.annee}` : '—'],
                ['N° Prestation', tel.numero_prestation || '—'],
              ].map(([k,v]) => (
                <div key={k} className="flex justify-between border-b border-gray-50 pb-2">
                  <dt className="text-sm text-gray-500">{k}</dt>
                  <dd className="text-sm font-medium text-gray-800">{v}</dd>
                </div>
              ))}
            </dl>

            {affActuelle && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Affectation actuelle</h4>
                <p className="font-medium text-gray-800">{affActuelle.nom_beneficiaire}</p>
                <p className="text-sm text-gray-500">{affActuelle.fonction}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {affActuelle.service?.nom} / {affActuelle.service?.division?.structure?.nom}
                </p>
                <p className="text-xs text-gray-400">Depuis : {affActuelle.date_debut}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'historique' && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 text-sm">Historique des affectations</h3>
          {(!tel.affectations || tel.affectations.length === 0)
            ? <p className="text-gray-400 text-sm text-center py-8">Aucun historique.</p>
            : <div className="space-y-3">
                {tel.affectations.map(a => (
                  <div key={a.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-medium text-gray-800">{a.nom_beneficiaire}</p>
                        <p className="text-sm text-gray-500">{a.fonction} · {a.service?.nom} / {a.service?.division?.structure?.nom}</p>
                      </div>
                      <Badge label={a.statut} type={a.statut==='Active'?'success':'default'}/>
                    </div>
                    <div className="mt-2 text-xs text-gray-400 flex gap-4">
                      <span>Du : {a.date_debut}</span>
                      <span>Au : {a.date_fin ?? 'En cours'}</span>
                    </div>
                    {a.auteur_modif && <p className="text-xs text-gray-400 mt-1">Modifié par : {a.auteur_modif}</p>}
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      {tab === 'pj' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-sm">Pièces jointes</h3>
            <label className="btn-primary cursor-pointer">
              <Upload size={15}/> Joindre un fichier
              <input type="file" className="hidden" onChange={uploadFile}/>
            </label>
          </div>
          {(!tel.pieces_jointes || tel.pieces_jointes.length === 0)
            ? <p className="text-gray-400 text-sm text-center py-8">Aucune pièce jointe.</p>
            : <div className="space-y-2">
                {tel.pieces_jointes.map(pj => (
                  <div key={pj.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <Paperclip size={16} className="text-gray-400"/>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{pj.nom_fichier}</p>
                        {pj.description && <p className="text-xs text-gray-500">{pj.description}</p>}
                        <p className="text-xs text-gray-400">{pj.created_at?.split('T')[0]}</p>
                      </div>
                    </div>
                    <button onClick={() => deletePJ(pj.id)} className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100">
                      <Trash2 size={15}/>
                    </button>
                  </div>
                ))}
              </div>
          }
        </div>
      )}
    </div>
  )
}
