import { useState } from 'react'
import { rechercheApi, serviceApi, structureApi } from '../../services/api'
import { PageHeader, Modal, FormField, Loading, Badge } from '../../components/UI'
import { Search, User, Phone, ArrowRightLeft, ChevronDown, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

// ── Onglets ────────────────────────────────────────────────────
const TABS = [
  { id: 'employe', label: 'Recherche par employé', icon: User },
  { id: 'numero',  label: 'Historique d\'un numéro', icon: Phone },
]

// ── Composant statut ────────────────────────────────────────────
const StatutBadge = ({ s }) => (
  <Badge label={s} type={s === 'Active' ? 'success' : 'default'} />
)

// ═══════════════════════════════════════════════════════════════
// PAGE PRINCIPALE
// ═══════════════════════════════════════════════════════════════
export default function Recherche() {
  const [tab, setTab] = useState('employe')

  return (
    <div>
      <PageHeader
        title="Recherche avancée"
        subtitle="Recherche par employé · Historique d'un numéro · Transfert de ligne"
      />

      {/* Onglets */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${tab === id ? 'border-chu-mid text-chu-mid' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {tab === 'employe' && <RechercheEmploye />}
      {tab === 'numero'  && <RechercheNumero  />}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// RECHERCHE PAR EMPLOYÉ
// ═══════════════════════════════════════════════════════════════
function RechercheEmploye() {
  const [q, setQ]             = useState('')
  const [resultats, setRes]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [expanded, setExp]    = useState({})

  const rechercher = async () => {
    if (q.trim().length < 2) { toast.error('Saisissez au moins 2 caractères.'); return }
    setLoading(true)
    try {
      const { data } = await rechercheApi.parEmploye(q.trim())
      setRes(data)
      setExp({})
    } catch { toast.error('Erreur lors de la recherche.') }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      {/* Barre de recherche */}
      <div className="card flex gap-3 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Nom du bénéficiaire</label>
          <input
            className="input-field"
            placeholder="Ex : Mohammed, Fatima…"
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && rechercher()}
          />
        </div>
        <button onClick={rechercher} className="btn-primary">
          <Search size={16} /> Rechercher
        </button>
      </div>

      {loading && <Loading />}

      {resultats && !loading && (
        <div>
          <p className="text-sm text-gray-500 mb-3">
            <strong>{resultats.total}</strong> bénéficiaire(s) trouvé(s) pour « <em>{resultats.query}</em> »
          </p>

          {resultats.total === 0 && (
            <div className="card text-center py-12 text-gray-400">
              <User size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">Aucun résultat.</p>
            </div>
          )}

          <div className="space-y-3">
            {resultats.resultats.map((r, i) => {
              const isOpen = expanded[i]
              const actuel = r.poste_actuel
              return (
                <div key={i} className="card p-0 overflow-hidden border border-gray-200">
                  {/* En-tête cliquable */}
                  <div
                    className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50"
                    onClick={() => setExp(p => ({ ...p, [i]: !p[i] }))}
                  >
                    <div className="w-10 h-10 rounded-full bg-chu-light flex items-center justify-center flex-shrink-0">
                      <span className="text-chu-mid font-bold text-sm">
                        {r.nom_beneficiaire.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{r.nom_beneficiaire}</p>
                      {actuel
                        ? <p className="text-xs text-gray-500">{actuel.fonction} · {actuel.service} · {actuel.structure_abr}</p>
                        : <p className="text-xs text-gray-400 italic">Aucun poste actif</p>
                      }
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">{r.total_postes} poste(s)</span>
                      {actuel
                        ? <Badge label="Actif" type="success" />
                        : <Badge label="Inactif" type="default" />
                      }
                      {isOpen ? <ChevronDown size={16} className="text-gray-400"/> : <ChevronRight size={16} className="text-gray-400"/>}
                    </div>
                  </div>

                  {/* Historique déplié */}
                  {isOpen && (
                    <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-3">
                        Historique complet des postes & téléphones
                      </p>
                      <div className="space-y-2">
                        {r.historique.map((h, j) => (
                          <div key={j} className="bg-white rounded-lg border border-gray-200 px-4 py-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-sm font-medium text-gray-800">{h.fonction || 'Fonction non spécifiée'}</p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                  📞 {h.numero_ligne} · {h.service} / {h.structure_abr}
                                </p>
                                <p className="text-xs text-gray-400 mt-0.5">
                                  📱 {h.marque_telephone} ({h.type_telephone})
                                </p>
                              </div>
                              <StatutBadge s={h.statut} />
                            </div>
                            <div className="mt-2 pt-2 border-t border-gray-50 flex gap-4 text-xs text-gray-400">
                              <span>Du : <strong>{h.date_debut}</strong></span>
                              <span>Au : <strong>{h.date_fin ?? 'En cours'}</strong></span>
                              {h.auteur_modif && <span>Par : {h.auteur_modif}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// HISTORIQUE PAR NUMÉRO + TRANSFERT
// ═══════════════════════════════════════════════════════════════
function RechercheNumero() {
  const [numero, setNumero]     = useState('')
  const [resultat, setRes]      = useState(null)
  const [loading, setLoading]   = useState(false)
  const [modal, setModal]       = useState(false)
  const [services, setServices] = useState([])
  const [transfert, setTransfert] = useState({
    ligne_telephone_id: '', nouveau_beneficiaire: '',
    nouvelle_fonction: '', nouveau_service_id: '', date_transfert: ''
  })

  const rechercher = async () => {
    if (!numero.trim()) { toast.error('Saisissez un numéro.'); return }
    setLoading(true)
    try {
      const { data } = await rechercheApi.parNumero(numero.trim())
      setRes(data)
    } catch (e) {
      if (e.response?.status === 404) { setRes(null); toast.error('Aucune ligne trouvée pour ce numéro.') }
      else toast.error('Erreur lors de la recherche.')
    } finally { setLoading(false) }
  }

  const ouvrirTransfert = async () => {
    const { data } = await serviceApi.list({})
    setServices(data)
    setTransfert(p => ({ ...p, ligne_telephone_id: resultat.ligne.id, date_transfert: new Date().toISOString().split('T')[0] }))
    setModal(true)
  }

  const doTransfert = async () => {
    try {
      const { data } = await rechercheApi.transferer(transfert)
      toast.success(data.message)
      setModal(false)
      rechercher()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur lors du transfert.') }
  }

  const ligne = resultat?.ligne

  return (
    <div className="space-y-4">
      {/* Barre de recherche */}
      <div className="card flex gap-3 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de téléphone</label>
          <input
            className="input-field"
            placeholder="Ex : 0661450002"
            value={numero}
            onChange={e => setNumero(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && rechercher()}
          />
        </div>
        <button onClick={rechercher} className="btn-primary"><Search size={16}/> Rechercher</button>
      </div>

      {loading && <Loading />}

      {resultat && !loading && ligne && (
        <div className="space-y-4">
          {/* Info ligne */}
          <div className="card border-l-4 border-chu-mid">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-lg text-chu-mid">{ligne.numero}</p>
                <p className="text-sm text-gray-600 mt-1">
                  Forfait : <strong>{ligne.forfait}</strong> · Type : <strong>{ligne.type_tel}</strong> · Nature : <strong>{ligne.nature_forfait}</strong>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {resultat.total_utilisateurs} utilisateur(s) distinct(s) · {resultat.historique.length} affectation(s)
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge label={ligne.statut} type={ligne.statut === 'Disponible' ? 'warning' : 'success'} />
                <button onClick={ouvrirTransfert} className="btn-primary">
                  <ArrowRightLeft size={15}/> Transférer
                </button>
              </div>
            </div>
            {resultat.beneficiaire_actuel && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-500 font-medium uppercase mb-1">Bénéficiaire actuel</p>
                <p className="font-semibold text-gray-800">{resultat.beneficiaire_actuel.nom_beneficiaire}</p>
                <p className="text-xs text-gray-500">{resultat.beneficiaire_actuel.fonction} · {resultat.beneficiaire_actuel.service} · {resultat.beneficiaire_actuel.structure}</p>
                <p className="text-xs text-gray-400">Depuis le : {resultat.beneficiaire_actuel.date_debut}</p>
              </div>
            )}
          </div>

          {/* Historique */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4 text-sm">
              Historique complet — tous les utilisateurs
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Bénéficiaire','Fonction','Structure','Téléphone / Type','Année','Du','Au','Statut'].map(h => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {resultat.historique.map((h, i) => (
                    <tr key={i} className={`hover:bg-gray-50 ${h.statut === 'Active' ? 'bg-green-50/40' : ''}`}>
                      <td className="px-3 py-2.5 font-medium text-gray-800">{h.nom_beneficiaire}</td>
                      <td className="px-3 py-2.5 text-gray-500 text-xs">{h.fonction || '—'}</td>
                      <td className="px-3 py-2.5 text-xs"><span className="font-medium">{h.structure_abr}</span></td>
                      <td className="px-3 py-2.5 text-xs">{h.marque_telephone}<br/><span className="text-gray-400">{h.type_telephone}</span></td>
                      <td className="px-3 py-2.5 text-xs font-bold text-chu-mid">{h.annee_utilisation}</td>
                      <td className="px-3 py-2.5 text-xs">{h.date_debut}</td>
                      <td className="px-3 py-2.5 text-xs text-gray-400">{h.date_fin ?? '—'}</td>
                      <td className="px-3 py-2.5"><StatutBadge s={h.statut}/></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal transfert */}
      <Modal open={modal} onClose={() => setModal(false)} title="Transférer le numéro" size="md">
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
            ⚠️ Cette action clôturera l'affectation actuelle et créera une nouvelle affectation.
          </div>
          <FormField label="Nouveau bénéficiaire" required>
            <input className="input-field" placeholder="Nom et prénom"
              value={transfert.nouveau_beneficiaire}
              onChange={e => setTransfert(p => ({ ...p, nouveau_beneficiaire: e.target.value }))}/>
          </FormField>
          <FormField label="Nouvelle fonction">
            <input className="input-field" placeholder="Chef de service, Technicien…"
              value={transfert.nouvelle_fonction}
              onChange={e => setTransfert(p => ({ ...p, nouvelle_fonction: e.target.value }))}/>
          </FormField>
          <FormField label="Service" required>
            <select className="input-field" value={transfert.nouveau_service_id}
              onChange={e => setTransfert(p => ({ ...p, nouveau_service_id: e.target.value }))}>
              <option value="">Choisir un service…</option>
              {services.map(s => (
                <option key={s.id} value={s.id}>{s.nom} – {s.division?.structure?.abreviation}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Date de transfert" required>
            <input type="date" className="input-field"
              value={transfert.date_transfert}
              onChange={e => setTransfert(p => ({ ...p, date_transfert: e.target.value }))}/>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn-secondary">Annuler</button>
            <button onClick={doTransfert} className="btn-primary">
              <ArrowRightLeft size={15}/> Confirmer le transfert
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
