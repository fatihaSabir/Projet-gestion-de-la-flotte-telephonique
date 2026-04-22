import { useState, useEffect } from 'react'
import { marcheApi, bonCommandeApi } from '../../services/api'
import { PageHeader, Modal, ConfirmModal, FormField, Loading, Badge } from '../../components/UI'
import { Plus, Pencil, Trash2, ChevronDown, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Marches() {
  const [marches, setMarches]   = useState([])
  const [bons, setBons]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null)
  const [target, setTarget]     = useState('marche') // 'marche' | 'bon'
  const [selected, setSelected] = useState(null)
  const [form, setForm]         = useState({})
  const [expanded, setExpanded] = useState({})

  const load = () => {
    setLoading(true)
    Promise.all([marcheApi.list(), bonCommandeApi.list({})]).then(([m,b]) => {
      setMarches(m.data); setBons(b.data)
    }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = t => { setTarget(t); setForm(t==='marche'?{numero:'',annee:new Date().getFullYear(),description:''}:{numero:'',annee:new Date().getFullYear(),marche_id:'',numero_prestation:''}); setSelected(null); setModal('form') }
  const openEdit   = (t,row) => { setTarget(t); setSelected(row); setForm({...row}); setModal('form') }
  const openDelete = (t,row) => { setTarget(t); setSelected(row); setModal('delete') }

  const save = async () => {
    try {
      if (target === 'marche') {
        if (selected) await marcheApi.update(selected.id, form)
        else await marcheApi.create(form)
      } else {
        const p = {...form, marche_id: form.marche_id||null}
        if (selected) await bonCommandeApi.update(selected.id, p)
        else await bonCommandeApi.create(p)
      }
      toast.success('Enregistré !'); setModal(null); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  const del = async () => {
    try {
      if (target === 'marche') await marcheApi.delete(selected.id)
      else await bonCommandeApi.delete(selected.id)
      toast.success('Supprimé.'); load()
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur.') }
  }

  return (
    <div>
      <PageHeader title="Marchés & Bons de commande"
        subtitle="Gestion des contrats d'approvisionnement"
        action={
          <div className="flex gap-2">
            <button onClick={() => openCreate('bon')} className="btn-secondary"><Plus size={16}/>Bon de commande</button>
            <button onClick={() => openCreate('marche')} className="btn-primary"><Plus size={16}/>Marché</button>
          </div>
        }
      />

      {loading ? <Loading/> : (
        <div className="space-y-3">
          {marches.map(m => {
            const mBons = bons.filter(b => b.marche_id === m.id)
            const isOpen = expanded[m.id]
            return (
              <div key={m.id} className="card p-0 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setExpanded(p => ({ ...p, [m.id]: !p[m.id] }))}>
                  <div className="flex items-center gap-3">
                    {isOpen ? <ChevronDown size={16} className="text-gray-400"/> : <ChevronRight size={16} className="text-gray-400"/>}
                    <div>
                      <p className="font-semibold text-gray-800">Marché n° {m.numero} / {m.annee}</p>
                      <p className="text-xs text-gray-500">{m.description || ''} · {m.telephones_count ?? 0} téléphone(s)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <button onClick={() => openEdit('marche',m)} className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"><Pencil size={15}/></button>
                    <button onClick={() => openDelete('marche',m)} className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-gray-100"><Trash2 size={15}/></button>
                  </div>
                </div>
                {isOpen && (
                  <div className="border-t border-gray-100 bg-gray-50 px-5 py-3">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-xs font-semibold text-gray-500 uppercase">Bons de commande associés</p>
                      <button onClick={() => { openCreate('bon'); setForm(p=>({...p, marche_id:m.id})) }} className="text-xs text-chu-mid hover:underline flex items-center gap-1"><Plus size={12}/>Ajouter BC</button>
                    </div>
                    {mBons.length === 0
                      ? <p className="text-xs text-gray-400 py-2">Aucun bon de commande.</p>
                      : <div className="space-y-1.5">
                          {mBons.map(b => (
                            <div key={b.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-gray-200">
                              <div>
                                <p className="text-sm font-medium text-gray-800">BC n° {b.numero} / {b.annee}</p>
                                {b.numero_prestation && <p className="text-xs text-gray-500">Prestation : {b.numero_prestation}</p>}
                              </div>
                              <div className="flex gap-1">
                                <button onClick={() => openEdit('bon',b)} className="text-gray-400 hover:text-blue-600 p-1 rounded"><Pencil size={14}/></button>
                                <button onClick={() => openDelete('bon',b)} className="text-gray-400 hover:text-red-600 p-1 rounded"><Trash2 size={14}/></button>
                              </div>
                            </div>
                          ))}
                        </div>
                    }
                  </div>
                )}
              </div>
            )
          })}
          {marches.length === 0 && <div className="card text-center py-12 text-gray-400 text-sm">Aucun marché enregistré.</div>}
        </div>
      )}

      <Modal open={modal==='form'} onClose={() => setModal(null)}
        title={target==='marche' ? (selected?'Modifier le marché':'Nouveau marché') : (selected?'Modifier le BC':'Nouveau bon de commande')}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Numéro" required>
              <input className="input-field" value={form.numero||''} onChange={e=>setForm(p=>({...p,numero:e.target.value}))} placeholder="117"/>
            </FormField>
            <FormField label="Année" required>
              <input type="number" className="input-field" value={form.annee||''} onChange={e=>setForm(p=>({...p,annee:e.target.value}))} placeholder="2024"/>
            </FormField>
          </div>
          {target === 'marche' && (
            <FormField label="Description">
              <input className="input-field" value={form.description||''} onChange={e=>setForm(p=>({...p,description:e.target.value}))}/>
            </FormField>
          )}
          {target === 'bon' && (
            <>
              <FormField label="Marché associé">
                <select className="input-field" value={form.marche_id||''} onChange={e=>setForm(p=>({...p,marche_id:e.target.value}))}>
                  <option value="">Aucun</option>
                  {marches.map(m=><option key={m.id} value={m.id}>{m.numero}/{m.annee}</option>)}
                </select>
              </FormField>
              <FormField label="N° Prestation">
                <input className="input-field" value={form.numero_prestation||''} onChange={e=>setForm(p=>({...p,numero_prestation:e.target.value}))} placeholder="PREST-001"/>
              </FormField>
            </>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(null)} className="btn-secondary">Annuler</button>
            <button onClick={save} className="btn-primary">Enregistrer</button>
          </div>
        </div>
      </Modal>
      <ConfirmModal open={modal==='delete'} onClose={() => setModal(null)} onConfirm={del}
        title="Confirmer la suppression" message="Cette action est irréversible." danger/>
    </div>
  )
}
