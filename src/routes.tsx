import { Navigate, Route, Routes } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth'
import Layout from './components/Layout'
import PagePlaceholder from './components/PagePlaceholder'
import CheckResultPage from './pages/CheckResultPage'
import DocumentDetailPage from './pages/DocumentDetailPage'
import DocumentsPage from './pages/DocumentsPage'
import HistoryPage from './pages/HistoryPage'
import LoginPage from './pages/LoginPage'
import NewCheckPage from './pages/NewCheckPage'
import SignupPage from './pages/SignupPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/checks/new" replace />} />
          <Route path="/checks/new" element={<NewCheckPage />} />
          <Route path="/checks/:id" element={<CheckResultPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/documents/:id" element={<DocumentDetailPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="*" element={<PagePlaceholder title="Page not found" />} />
        </Route>
      </Route>
    </Routes>
  )
}
