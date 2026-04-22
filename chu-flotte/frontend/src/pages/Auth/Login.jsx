import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Smartphone, Eye, EyeOff, Lock, User } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifiant: '', mot_de_passe: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    const res = await login(form.identifiant, form.mot_de_passe)
    if (res.ok) {
      toast.success('Connexion réussie !')
      navigate('/')
    } else {
      setError(res.message)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-chu-dark via-chu-mid to-chu-accent flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
      }} />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-chu-dark to-chu-mid p-8 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Smartphone size={32} className="text-white"/>
            </div>
            <h1 className="text-white text-xl font-bold">CHU Mohammed VI</h1>
            <p className="text-white/70 text-sm mt-1">Gestion de Flotte Téléphonique</p>
          </div>

          {/* Form */}
          <div className="p-8">
            <h2 className="text-gray-800 font-semibold text-lg mb-6">Connexion administrateur</h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Identifiant</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                  <input
                    type="text"
                    value={form.identifiant}
                    onChange={e => setForm(f => ({ ...f, identifiant: e.target.value }))}
                    placeholder="Votre identifiant"
                    required
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={form.mot_de_passe}
                    onChange={e => setForm(f => ({ ...f, mot_de_passe: e.target.value }))}
                    placeholder="••••••••"
                    required
                    className="input-field pl-9 pr-10"
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPwd ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full btn-primary justify-center py-3 text-base mt-2">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                    Connexion…
                  </span>
                ) : 'Se connecter'}
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-6">
              Identifiant par défaut : <strong>admin</strong> / <strong>admin123</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
