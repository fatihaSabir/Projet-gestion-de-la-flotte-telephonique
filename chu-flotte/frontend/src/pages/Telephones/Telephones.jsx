import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { telephoneApi, marcheApi, bonCommandeApi } from '../../services/api'
import { PageHeader, Modal, ConfirmModal, FormField, Loading, Badge } from '../../components/UI'
import { Plus, Pencil, Trash2, Eye, Filter } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = { numero:'', imei:'', numero_serie:'', marque:'', modele:'', type:'Smart', statut:'Disponible', marche_id:'', bon_commande_id:'', numero_prestation:'' }

export default function Telephones() {
  const navigate = useNavigate()
  const [data, setData]         = useState({ data:[], total:0 })
  const [loading, setLoading]   = useState(true)
  const [marches, setMarches]   = useState([])
  const [bons, setBons]         = useState([])
  const [modal, setModal]       = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [filters, setFilters]   = useState({ search:'', type:'', statut:'', marche_id:'', bon_commande_id:'' })

  const load = useCallback(() => {
    setLoading(true)
    telephoneApi.list(filters).then(r => setData(r.data)).finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    marcheApi.list().then(r => setMarches(r.data))
    bonCommandeApi.list({}).then(r => setBons(r.data))
  }, [])

  const openCreate = () => { setForm(EMPTY); setModal('create') }
  const openEdit   = row => { setSelected(row); setForm({ ...row, marche_id: row.marche_id||'', bon_commande_id: row.bon_commande_id||'' }); setModal('edit') }
  const openDelete = row => { setSelected(row); setModal('delete') }

  const save = async () => {
    try {
      const payload = { ...form, marche_id: form.marche_id || null, bon_commande_id: form.bon_commande_id || null }
      if (modal === 'create') await telephoneApi.create(payload)
      else await telephoneApi.update(selected.id, payload)
      toast.success(modal === 'create' ? 'Téléphone enregistré !' : 'Téléphone mis à jour !')
      setModal(null); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const deleteTel = async () => {
    try { await telephoneApi.delete(selected.id); toast.success('Supprimé.'); load() }
    catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const f = (k,v) => setFilters(p => ({ ...p, [k]:v }))
  const statutColor = { Disponible:'warning', Affecte:'success', Stock:'info', Reforme:'default' }

  const rows = data.data || data

  return (
    <div>
      <PageHeader title="Gestion des téléphones"
        subtitle={`${data.total ?? rows.length} téléphones enregistrés`}
        action={<button onClick={openCreate} className="btn-primary"><Plus size={16}/>Ajouter</button>}
      />

      {/* Filters */}
      <div className="card mb-4 flex flex-wrap gap-3 items-end">
        <div><label className="block text-xs text-gray-500 mb-1">Recherche</label>
          <input className="input-field w-52" placeholder="Numéro, IMEI, marque…" value={filters.search} onChange={e=>f('search',e.target.value)}/></div>
        <div><label className="block text-xs text-gray-500 mb-1">Type</label>
          <select className="input-field" value={filters.type} onChange={e=>f('type',e.target.value)}>
            <option value="">Tous</option><option>Smart</option><option>Simple</option><option>Basique</option>
          </select></div>
        <div><label className="block text-xs text-gray-500 mb-1">Statut</label>
          <select className="input-field" value={filters.statut} onChange={e=>f('statut',e.target.value)}>
            <option value="">Tous</option><option value="Disponible">Disponible</option><option value="Affecte">Affecté</option><option value="Stock">Stock</option><option value="Reforme">Réformé</option>
          </select></div>
        <div><label className="block text-xs text-gray-500 mb-1">Marché</label>
          <select className="input-field" value={filters.marche_id} onChange={e=>f('marche_id',e.target.value)}>
            <option value="">Tous</option>
            {marches.map(m=><option key={m.id} value={m.id}>{m.numero}/{m.annee}</option>)}
          </select></div>
        <button onClick={() => setFilters({ search:'', type:'', statut:'', marche_id:'', bon_commande_id:'' })} className="btn-secondary">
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
                  {['Numéro','IMEI','Marque / Modèle','Type','Marché','N° Prestation','Statut','Actions'].map(h=>(
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-gray-400 text-sm">Aucun téléphone trouvé.</td></tr>}
                {rows.map(t => (
                  <tr key={t.id} className="bg-white hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-chu-mid">{t.numero}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{t.imei || '—'}</td>
                    <td className="px-4 py-3"><span className="font-medium">{t.marque}</span> <span className="text-gray-500">{t.modele}</span></td>
                    <td className="px-4 py-3">{t.type}</td>
                    <td className="px-4 py-3 text-xs">{t.marche ? `${t.marche.numero}/${t.marche.annee}` : '—'}</td>
                    <td className="px-4 py-3 text-xs">{t.numero_prestation || '—'}</td>
                    <td className="px-4 py-3"><Badge label={t.statut} type={statutColor[t.statut]}/></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => navigate(`/telephones/${t.id}`)} title="Détails" className="text-gray-400 hover:text-chu-mid p-1 rounded hover:bg-gray-100"><Eye size={15}/></button>
                        <button onClick={() => openEdit(t)} title="Modifier" className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"><Pencil size={15}/></button>
                        <button onClick={() => openDelete(t)} title="Supprimer" className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100"><Trash2 size={15}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal */}
      <Modal open={modal==='create'||modal==='edit'} onClose={() => setModal(null)}
        title={modal==='create'?'Ajouter un téléphone':'Modifier le téléphone'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Numéro" required>
            <input className="input-field" value={form.numero} onChange={e=>setForm(p=>({...p,numero:e.target.value}))} placeholder="06XXXXXXXX"/>
          </FormField>
          <FormField label="IMEI">
            <input className="input-field" value={form.imei} onChange={e=>setForm(p=>({...p,imei:e.target.value}))} placeholder="352099…"/>
          </FormField>
          <FormField label="Marque" required>
            <input className="input-field" value={form.marque} onChange={e=>setForm(p=>({...p,marque:e.target.value}))} placeholder="Samsung, Nokia…"/>
          </FormField>
          <FormField label="Modèle" required>
            <input className="input-field" value={form.modele} onChange={e=>setForm(p=>({...p,modele:e.target.value}))} placeholder="Galaxy A14…"/>
          </FormField>
          <FormField label="Type" required>
            <select className="input-field" value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}>
              <option>Smart</option><option>Simple</option><option>Basique</option>
            </select>
          </FormField>
          <FormField label="Statut">
            <select className="input-field" value={form.statut} onChange={e=>setForm(p=>({...p,statut:e.target.value}))}>
              <option value="Disponible">Disponible</option><option value="Stock">Stock</option><option value="Reforme">Réformé</option>
            </select>
          </FormField>
          <FormField label="Marché">
            <select className="input-field" value={form.marche_id} onChange={e=>setForm(p=>({...p,marche_id:e.target.value}))}>
              <option value="">Aucun</option>
              {marches.map(m=><option key={m.id} value={m.id}>{m.numero}/{m.annee}</option>)}
            </select>
          </FormField>
          <FormField label="Bon de commande">
            <select className="input-field" value={form.bon_commande_id} onChange={e=>setForm(p=>({...p,bon_commande_id:e.target.value}))}>
              <option value="">Aucun</option>
              {bons.map(b=><option key={b.id} value={b.id}>{b.numero}/{b.annee}</option>)}
            </select>
          </FormField>
          <FormField label="N° Prestation" className="col-span-2">
            <input className="input-field" value={form.numero_prestation} onChange={e=>setForm(p=>({...p,numero_prestation:e.target.value}))} placeholder="PREST-001"/>
          </FormField>
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(null)} className="btn-secondary">Annuler</button>
            <button onClick={save} className="btn-primary">Enregistrer</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={modal==='delete'} onClose={() => setModal(null)} onConfirm={deleteTel}
        title="Supprimer le téléphone" message={`Supprimer le ${selected?.marque} ${selected?.modele} (${selected?.numero}) ?`} danger/>
    </div>
  )
}
