import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, BookUser, Smartphone, FileText,
  ArrowLeftRight, Package, Bell, Settings, LogOut, Menu, X, ChevronRight,
  Search, BarChart2
} from 'lucide-react'

const nav = [
  { to:'/',              icon:LayoutDashboard, label:'Tableau de bord',    end:true },
  { to:'/annuaire',      icon:BookUser,        label:'Annuaire des lignes' },
  { to:'/telephones',    icon:Smartphone,      label:'Téléphones' },
  { to:'/marches',       icon:FileText,        label:'Marchés & BC' },
  { to:'/affectations',  icon:ArrowLeftRight,  label:'Affectations' },
  { to:'/recherche',     icon:Search,          label:'Recherche avancée' },
  { to:'/statistiques',  icon:BarChart2,       label:'Statistiques' },
  { to:'/stock',         icon:Package,         label:'Stock' },
  { to:'/alertes',       icon:Bell,            label:'Alertes' },
  { to:'/parametrage',   icon:Settings,        label:'Paramétrage' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(true)

  const handleLogout = async () => { await logout(); navigate('/login') }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${open?'w-60':'w-16'} flex-shrink-0 bg-chu-dark flex flex-col transition-all duration-200 z-30`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10 min-h-[64px]">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Smartphone size={16} className="text-white" />
          </div>
          {open && (
            <div className="overflow-hidden">
              <p className="text-white text-xs font-bold leading-tight">CHU Mohammed VI</p>
              <p className="text-white/60 text-[10px]">Flotte Téléphonique</p>
            </div>
          )}
          <button onClick={() => setOpen(!open)} className="ml-auto text-white/60 hover:text-white">
            {open ? <X size={16}/> : <Menu size={16}/>}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto space-y-0.5 px-2">
          {nav.map(({ to, icon:Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150
                ${isActive ? 'bg-white/20 text-white font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'}`
              }
            >
              <Icon size={18} className="flex-shrink-0" />
              {open && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="border-t border-white/10 px-3 py-3">
          {open ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-chu-accent rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">
                  {user?.nom?.charAt(0)}{user?.prenom?.charAt(0)}
                </span>
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-white text-xs font-medium truncate">{user?.nom} {user?.prenom}</p>
                <p className="text-white/50 text-[10px]">Administrateur</p>
              </div>
              <button onClick={handleLogout} title="Déconnexion"
                className="text-white/60 hover:text-red-400 transition-colors">
                <LogOut size={15}/>
              </button>
            </div>
          ) : (
            <button onClick={handleLogout} className="w-full flex justify-center text-white/60 hover:text-red-400 py-1">
              <LogOut size={16}/>
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between min-h-[64px]">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <span className="font-medium text-gray-800">CHU Mohammed VI</span>
            <ChevronRight size={14}/>
            <span>Gestion de Flotte Téléphonique</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Bienvenue,</span>
            <span className="font-semibold text-chu-mid">{user?.prenom} {user?.nom}</span>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
