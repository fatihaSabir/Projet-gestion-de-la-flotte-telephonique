import { useState, useEffect, useCallback } from 'react'
import { affectationApi, ligneApi, telephoneApi, serviceApi, structureApi } from '../../services/api'
import { PageHeader, Modal, ConfirmModal, FormField, Loading, Badge } from '../../components/UI'
import { Plus, Pencil, StopCircle, Trash2, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = { ligne_telephone_id:'', telephone_id:'', service_id:'', nom_beneficiaire:'', fonction:'', date_debut:'' }

export default function Affectations() {
  const [data, setData]           = useState([])
  const [loading, setLoading]     = useState(true)
  const [lignes, setLignes]       = useState([])
  const [telephones, setTelephones] = useState([])
  const [services, setServices]   = useState([])
  const [structures, setStructures] = useState([])
  const [modal, setModal]         = useState(null)
  const [selected, setSelected]   = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [filters, setFilters]     = useState({ statut:'', structure_id:'', search:'' })

  const load = useCallback(() => {
    setLoading(true)
    affectationApi.list(filters).then(r => setData(r.data.data || r.data)).finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    ligneApi.list({ statut:'Disponible' }).then(r => setLignes(r.data.data || r.data))
    telephoneApi.disponibles().then(r => setTelephones(r.data))
    serviceApi.list({}).then(r => setServices(r.data))
    structureApi.list().then(r => setStructures(r.data))
  }, [])

  const openCreate = () => { setForm(EMPTY); setModal('create') }
  const openEdit   = row => { setSelected(row); setForm({ ligne_telephone_id:row.ligne_telephone_id, telephone_id:row.telephone_id||'', service_id:row.service_id, nom_beneficiaire:row.nom_beneficiaire, fonction:row.fonction||'', date_debut:row.date_debut }); setModal('edit') }
  const openCloturer = row => { setSelected(row); setModal('cloturer') }
  const openDelete = row => { setSelected(row); setModal('delete') }

  const save = async () => {
    try {
      const payload = { ...form, telephone_id: form.telephone_id || null }
      if (modal === 'create') await affectationApi.create(payload)
      else await affectationApi.update(selected.id, payload)
      toast.success(modal === 'create' ? 'Affectation créée !' : 'Mise à jour !')
      setModal(null); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const cloturer = async () => {
    try { await affectationApi.cloturer(selected.id, {}); toast.success('Affectation clôturée.'); load() }
    catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const deleteAff = async () => {
    try { await affectationApi.delete(selected.id); toast.success('Supprimée.'); load() }
    catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const f = (k,v) => setFilters(p => ({ ...p, [k]:v }))

  return (
    <div>
      <PageHeader title="Gestion des affectations"
        subtitle="Suivi des attributions de lignes téléphoniques"
        action={<button onClick={openCreate} className="btn-primary"><Plus size={16}/>Nouvelle affectation</button>}
      />

      {/* Filters */}
      <div className="card mb-4 flex flex-wrap gap-3 items-end">
        <div><label className="block text-xs text-gray-500 mb-1">Recherche</label>
          <input className="input-field w-52" placeholder="Bénéficiaire ou numéro…" value={filters.search} onChange={e=>f('search',e.target.value)}/></div>
        <div><label className="block text-xs text-gray-500 mb-1">Statut</label>
          <select className="input-field" value={filters.statut} onChange={e=>f('statut',e.target.value)}>
            <option value="">Tous</option><option value="Active">Active</option><option value="Cloturee">Clôturée</option>
          </select></div>
        <div><label className="block text-xs text-gray-500 mb-1">Structure</label>
          <select className="input-field" value={filters.structure_id} onChange={e=>f('structure_id',e.target.value)}>
            <option value="">Toutes</option>
            {structures.map(s=><option key={s.id} value={s.id}>{s.abreviation} – {s.nom}</option>)}
          </select></div>
        <button onClick={() => setFilters({ statut:'', structure_id:'', search:'' })} className="btn-secondary">
          <Filter size={14}/>Réinitialiser
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? <Loading/> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Ligne / N°','Bénéficiaire','Fonction','Service / Structure','Date début','Date fin','Statut','Actions'].map(h=>(
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-gray-400 text-sm">Aucune affectation trouvée.</td></tr>}
                {data.map(a => (
                  <tr key={a.id} className="bg-white hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-chu-mid">{a.ligne_telephone?.numero ?? '—'}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{a.nom_beneficiaire}</td>
                    <td className="px-4 py-3 text-gray-500">{a.fonction || '—'}</td>
                    <td className="px-4 py-3 text-xs">
                      <p>{a.service?.nom}</p>
                      <p className="text-gray-400">{a.service?.division?.structure?.abreviation}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{a.date_debut}</td>
                    <td className="px-4 py-3 text-gray-400">{a.date_fin ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge label={a.statut} type={a.statut==='Active'?'success':'default'}/>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {a.statut === 'Active' && <>
                          <button onClick={() => openEdit(a)} title="Modifier" className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"><Pencil size={15}/></button>
                          <button onClick={() => openCloturer(a)} title="Clôturer" className="text-gray-400 hover:text-orange-600 p-1 rounded hover:bg-gray-100"><StopCircle size={15}/></button>
                        </>}
                        <button onClick={() => openDelete(a)} title="Supprimer" className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100"><Trash2 size={15}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modal==='create'||modal==='edit'} onClose={() => setModal(null)}
        title={modal==='create'?'Nouvelle affectation':'Modifier l\'affectation'} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Ligne téléphonique" required>
              <select className="input-field" value={form.ligne_telephone_id} onChange={e=>setForm(p=>({...p,ligne_telephone_id:e.target.value}))}>
                <option value="">Choisir une ligne…</option>
                {lignes.map(l=><option key={l.id} value={l.id}>{l.numero} ({l.forfait})</option>)}
              </select>
            </FormField>
            <FormField label="Téléphone (optionnel)">
              <select className="input-field" value={form.telephone_id} onChange={e=>setForm(p=>({...p,telephone_id:e.target.value}))}>
                <option value="">Aucun</option>
                {telephones.map(t=><option key={t.id} value={t.id}>{t.marque} {t.modele} – {t.numero}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Service" required>
            <select className="input-field" value={form.service_id} onChange={e=>setForm(p=>({...p,service_id:e.target.value}))}>
              <option value="">Choisir un service…</option>
              {services.map(s=><option key={s.id} value={s.id}>{s.nom} – {s.division?.structure?.abreviation}</option>)}
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Bénéficiaire" required>
              <input className="input-field" value={form.nom_beneficiaire} onChange={e=>setForm(p=>({...p,nom_beneficiaire:e.target.value}))} placeholder="Nom et prénom"/>
            </FormField>
            <FormField label="Fonction">
              <input className="input-field" value={form.fonction} onChange={e=>setForm(p=>({...p,fonction:e.target.value}))} placeholder="Chef de service…"/>
            </FormField>
          </div>
          <FormField label="Date de début" required>
            <input type="date" className="input-field" value={form.date_debut} onChange={e=>setForm(p=>({...p,date_debut:e.target.value}))}/>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(null)} className="btn-secondary">Annuler</button>
            <button onClick={save} className="btn-primary">Enregistrer</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={modal==='cloturer'} onClose={() => setModal(null)} onConfirm={cloturer}
        title="Clôturer l'affectation" message={`Clôturer l'affectation de ${selected?.nom_beneficiaire} ?`} danger={false}/>
      <ConfirmModal open={modal==='delete'} onClose={() => setModal(null)} onConfirm={deleteAff}
        title="Supprimer l'affectation" message="Cette action est irréversible." danger/>
    </div>
  )
}
