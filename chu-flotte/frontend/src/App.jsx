import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Auth/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Annuaire from './pages/Annuaire/Annuaire'
import Telephones from './pages/Telephones/Telephones'
import TelephoneDetail from './pages/Telephones/TelephoneDetail'
import Marches from './pages/Marches/Marches'
import Affectations from './pages/Affectations/Affectations'
import Stock from './pages/Stock/Stock'
import Parametrage from './pages/Parametrage/Parametrage'
import Alertes from './pages/Alertes/Alertes'
import Recherche from './pages/Recherche/Recherche'
import StatistiquesMarche from './pages/Statistiques/StatistiquesMarche'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="annuaire" element={<Annuaire />} />
        <Route path="telephones" element={<Telephones />} />
        <Route path="telephones/:id" element={<TelephoneDetail />} />
        <Route path="marches" element={<Marches />} />
        <Route path="affectations" element={<Affectations />} />
        <Route path="stock" element={<Stock />} />
        <Route path="alertes" element={<Alertes />} />
        <Route path="parametrage" element={<Parametrage />} />
        <Route path="recherche" element={<Recherche />} />
        <Route path="statistiques" element={<StatistiquesMarche />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}
