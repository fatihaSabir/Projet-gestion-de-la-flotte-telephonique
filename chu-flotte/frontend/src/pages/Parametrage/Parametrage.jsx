import { useState, useEffect } from 'react'
import { structureApi, divisionApi, serviceApi } from '../../services/api'
import { PageHeader, Modal, ConfirmModal, FormField, Loading } from '../../components/UI'
import { Plus, Pencil, Trash2, Building2, Layers, Grid } from 'lucide-react'
import toast from 'react-hot-toast'

const TYPES = ['Direction Generale','Hopital','Centre']

export default function Parametrage() {
  const [tab, setTab]           = useState('structures')
  const [structures, setStr]    = useState([])
  const [divisions, setDiv]     = useState([])
  const [services, setSvc]      = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null)
  const [selected, setSelected] = useState(null)
  const [form, setForm]         = useState({})

  const load = () => {
    setLoading(true)
    Promise.all([structureApi.list(), divisionApi.list({}), serviceApi.list({})]).then(([s,d,sv]) => {
      setStr(s.data); setDiv(d.data); setSvc(sv.data)
    }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => {
    const defaults = { structures:{nom:'',type:'Hopital',abreviation:''}, divisions:{nom:'',structure_id:''}, services:{nom:'',division_id:''} }
    setForm(defaults[tab]); setSelected(null); setModal('form')
  }
  const openEdit = row => { setSelected(row); setForm({...row}); setModal('form') }
  const openDel  = row => { setSelected(row); setModal('delete') }

  const save = async () => {
    try {
      const apis = { structures: structureApi, divisions: divisionApi, services: serviceApi }
      const api  = apis[tab]
      if (selected) await api.update(selected.id, form)
      else await api.create(form)
      toast.success('Enregistré !'); setModal(null); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const del = async () => {
    try {
      const apis = { structures: structureApi, divisions: divisionApi, services: serviceApi }
      await apis[tab].delete(selected.id); toast.success('Supprimé.'); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const tabs = [
    { id:'structures', label:'Structures', icon:Building2 },
    { id:'divisions',  label:'Divisions',  icon:Layers },
    { id:'services',   label:'Services',   icon:Grid },
  ]

  const currentData = { structures, divisions: divisions, services }[tab] || []

  return (
    <div>
      <PageHeader title="Paramétrage"
        subtitle="Configuration des structures, divisions et services du CHU"
        action={<button onClick={openCreate} className="btn-primary"><Plus size={16}/>Ajouter</button>}
      />

      <div className="flex gap-1 border-b border-gray-200 mb-4">
        {tabs.map(({ id,label,icon:Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
              ${tab===id?'border-chu-mid text-chu-mid':'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Icon size={15}/>{label}
          </button>
        ))}
      </div>

      {loading ? <Loading/> : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {tab==='structures' && ['Nom','Type','Abréviation','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
                {tab==='divisions' && ['Nom','Structure','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
                {tab==='services' && ['Nom','Division','Structure','Actions'].map(h=>(
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentData.length===0&&<tr><td colSpan={5} className="text-center py-10 text-gray-400 text-sm">Aucune donnée.</td></tr>}
              {tab==='structures'&&structures.map(s=>(
                <tr key={s.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{s.nom}</td>
                  <td className="px-4 py-3"><span className="badge-inactive">{s.type}</span></td>
                  <td className="px-4 py-3 font-bold text-chu-mid">{s.abreviation}</td>
                  <td className="px-4 py-3"><div className="flex gap-1">
                    <button onClick={() => openEdit(s)} className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"><Pencil size={15}/></button>
                    <button onClick={() => openDel(s)} className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100"><Trash2 size={15}/></button>
                  </div></td>
                </tr>
              ))}
              {tab==='divisions'&&divisions.map(d=>(
                <tr key={d.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{d.nom}</td>
                  <td className="px-4 py-3 text-gray-500">{d.structure?.nom}</td>
                  <td className="px-4 py-3"><div className="flex gap-1">
                    <button onClick={() => openEdit(d)} className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"><Pencil size={15}/></button>
                    <button onClick={() => openDel(d)} className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100"><Trash2 size={15}/></button>
                  </div></td>
                </tr>
              ))}
              {tab==='services'&&services.map(s=>(
                <tr key={s.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{s.nom}</td>
                  <td className="px-4 py-3 text-gray-500">{s.division?.nom}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{s.division?.structure?.nom}</td>
                  <td className="px-4 py-3"><div className="flex gap-1">
                    <button onClick={() => openEdit(s)} className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"><Pencil size={15}/></button>
                    <button onClick={() => openDel(s)} className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100"><Trash2 size={15}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal==='form'} onClose={() => setModal(null)}
        title={selected ? 'Modifier' : `Ajouter ${tab==='structures'?'une structure':tab==='divisions'?'une division':'un service'}`}>
        <div className="space-y-4">
          <FormField label="Nom" required>
            <input className="input-field" value={form.nom||''} onChange={e=>setForm(p=>({...p,nom:e.target.value}))}/>
          </FormField>
          {tab==='structures'&&<>
            <FormField label="Type" required>
              <select className="input-field" value={form.type||''} onChange={e=>setForm(p=>({...p,type:e.target.value}))}>
                {TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Abréviation" required>
              <input className="input-field" value={form.abreviation||''} onChange={e=>setForm(p=>({...p,abreviation:e.target.value}))} placeholder="DG, HIT…"/>
            </FormField>
          </>}
          {tab==='divisions'&&(
            <FormField label="Structure" required>
              <select className="input-field" value={form.structure_id||''} onChange={e=>setForm(p=>({...p,structure_id:e.target.value}))}>
                <option value="">Choisir…</option>
                {structures.map(s=><option key={s.id} value={s.id}>{s.abreviation} – {s.nom}</option>)}
              </select>
            </FormField>
          )}
          {tab==='services'&&(
            <FormField label="Division" required>
              <select className="input-field" value={form.division_id||''} onChange={e=>setForm(p=>({...p,division_id:e.target.value}))}>
                <option value="">Choisir…</option>
                {divisions.map(d=><option key={d.id} value={d.id}>{d.nom} ({d.structure?.abreviation})</option>)}
              </select>
            </FormField>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(null)} className="btn-secondary">Annuler</button>
            <button onClick={save} className="btn-primary">Enregistrer</button>
          </div>
        </div>
      </Modal>
      <ConfirmModal open={modal==='delete'} onClose={() => setModal(null)} onConfirm={del}
        title="Confirmer la suppression" message="Attention : la suppression peut affecter les données liées." danger/>
    </div>
  )
}
