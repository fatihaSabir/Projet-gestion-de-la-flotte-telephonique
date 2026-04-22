import { useState, useEffect, useCallback } from 'react'
import { ligneApi, structureApi } from '../../services/api'
import { PageHeader, Modal, ConfirmModal, FormField, Loading, EmptyState, Badge } from '../../components/UI'
import { Plus, Pencil, Trash2, History, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = { numero:'', forfait:'', type_tel:'Smart', nature_forfait:'', statut:'Disponible' }
const FORFAITS = ['F1','F2','F3','F4']
const NATURES  = ['30h+30Go','20h+20Go','15h','10h','5Go']

export default function Annuaire() {
  const [lignes, setLignes]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null) // null | 'create' | 'edit' | 'historique' | 'delete'
  const [selected, setSelected] = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [historique, setHistorique] = useState([])
  const [filters, setFilters]   = useState({ statut:'', forfait:'', search:'' })

  const load = useCallback(() => {
    setLoading(true)
    ligneApi.list(filters).then(r => setLignes(r.data.data || r.data)).finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setForm(EMPTY); setModal('create') }
  const openEdit   = row => { setSelected(row); setForm({ numero:row.numero, forfait:row.forfait, type_tel:row.type_tel, nature_forfait:row.nature_forfait, statut:row.statut }); setModal('edit') }
  const openDelete = row => { setSelected(row); setModal('delete') }
  const openHistorique = async row => {
    setSelected(row)
    const r = await ligneApi.historique(row.id)
    setHistorique(r.data)
    setModal('historique')
  }

  const save = async () => {
    try {
      if (modal === 'create') await ligneApi.create(form)
      else await ligneApi.update(selected.id, form)
      toast.success(modal === 'create' ? 'Ligne créée !' : 'Ligne mise à jour !')
      setModal(null); load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Erreur lors de la sauvegarde.')
    }
  }

  const deleteLigne = async () => {
    try {
      await ligneApi.delete(selected.id)
      toast.success('Ligne supprimée.')
      load()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const f = (k,v) => setFilters(p => ({ ...p, [k]:v }))

  const statutBadge = s => s === 'Affectee'
    ? <Badge label="Affectée" type="success"/>
    : <Badge label="Disponible" type="warning"/>

  return (
    <div>
      <PageHeader title="Annuaire des lignes téléphoniques"
        subtitle="Gestion des numéros et de leur affectation"
        action={<button onClick={openCreate} className="btn-primary"><Plus size={16}/>Ajouter une ligne</button>}
      />

      {/* Filters */}
      <div className="card mb-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Recherche</label>
          <input className="input-field w-52" placeholder="N° ou bénéficiaire…" value={filters.search} onChange={e => f('search', e.target.value)}/>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Statut</label>
          <select className="input-field" value={filters.statut} onChange={e => f('statut', e.target.value)}>
            <option value="">Tous</option>
            <option value="Disponible">Disponible</option>
            <option value="Affectee">Affectée</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Forfait</label>
          <select className="input-field" value={filters.forfait} onChange={e => f('forfait', e.target.value)}>
            <option value="">Tous</option>
            {FORFAITS.map(f => <option key={f}>{f}</option>)}
          </select>
        </div>
        <button onClick={() => setFilters({ statut:'', forfait:'', search:'' })} className="btn-secondary">
          <Filter size={14}/> Réinitialiser
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? <Loading/> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['N° Téléphone','Forfait','Type','Nature forfait','Statut','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lignes.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">Aucune ligne trouvée.</td></tr>
                )}
                {lignes.map(l => (
                  <tr key={l.id} className="bg-white hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-chu-mid">{l.numero}</td>
                    <td className="px-4 py-3"><span className="badge-inactive">{l.forfait}</span></td>
                    <td className="px-4 py-3">{l.type_tel}</td>
                    <td className="px-4 py-3 text-gray-600">{l.nature_forfait}</td>
                    <td className="px-4 py-3">{statutBadge(l.statut)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openHistorique(l)} title="Historique" className="text-gray-400 hover:text-chu-mid p-1 rounded hover:bg-gray-100"><History size={15}/></button>
                        <button onClick={() => openEdit(l)} title="Modifier" className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"><Pencil size={15}/></button>
                        <button onClick={() => openDelete(l)} title="Supprimer" className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100"><Trash2 size={15}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal open={modal==='create'||modal==='edit'} onClose={() => setModal(null)}
        title={modal==='create' ? 'Ajouter une ligne' : 'Modifier la ligne'}>
        <div className="space-y-4">
          <FormField label="Numéro de téléphone" required>
            <input className="input-field" value={form.numero} onChange={e => setForm(p=>({...p,numero:e.target.value}))} placeholder="06XXXXXXXX"/>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Forfait" required>
              <select className="input-field" value={form.forfait} onChange={e => setForm(p=>({...p,forfait:e.target.value}))}>
                <option value="">Choisir…</option>
                {FORFAITS.map(f => <option key={f}>{f}</option>)}
              </select>
            </FormField>
            <FormField label="Type" required>
              <select className="input-field" value={form.type_tel} onChange={e => setForm(p=>({...p,type_tel:e.target.value}))}>
                <option value="Smart">Smart</option>
                <option value="Simple">Simple</option>
              </select>
            </FormField>
          </div>
          <FormField label="Nature du forfait" required>
            <select className="input-field" value={form.nature_forfait} onChange={e => setForm(p=>({...p,nature_forfait:e.target.value}))}>
              <option value="">Choisir…</option>
              {NATURES.map(n => <option key={n}>{n}</option>)}
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(null)} className="btn-secondary">Annuler</button>
            <button onClick={save} className="btn-primary">Enregistrer</button>
          </div>
        </div>
      </Modal>

      {/* Historique Modal */}
      <Modal open={modal==='historique'} onClose={() => setModal(null)} title={`Historique – ${selected?.numero}`} size="lg">
        {historique.length === 0
          ? <EmptyState message="Aucun historique d'affectation pour cette ligne."/>
          : (
            <div className="space-y-3">
              {historique.map(h => (
                <div key={h.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-800">{h.nom_beneficiaire}</p>
                      <p className="text-sm text-gray-500">{h.fonction} · {h.service?.nom} / {h.service?.division?.structure?.nom}</p>
                    </div>
                    <Badge label={h.statut} type={h.statut === 'Active' ? 'success' : 'default'}/>
                  </div>
                  <div className="mt-2 text-xs text-gray-400 flex gap-4">
                    <span>Du : {h.date_debut}</span>
                    <span>Au : {h.date_fin ?? 'En cours'}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </Modal>

      <ConfirmModal open={modal==='delete'} onClose={() => setModal(null)} onConfirm={deleteLigne}
        title="Supprimer la ligne" message={`Supprimer la ligne ${selected?.numero} ?`} danger/>
    </div>
  )
}
