// ============================================================
// FICHIER : src/router.jsx
// DESCRIPTION : Routes protégées par rôle
// ============================================================
import { createBrowserRouter } from 'react-router-dom';

// Pages publiques
import Home from './pages/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';

// Pages Justiciable/Avocat
import Dashboard from './components/Justiciable/Dashboard';
import RecoursList from './components/Justiciable/RecoursList';
import NewRecours from './components/Justiciable/NewRecours';
import RecoursDetail from './components/Justiciable/RecoursDetail';
import Profile from './components/Justiciable/Profile';
import Notifications from './components/Justiciable/Notifications';

// Pages Admin
import AdminDashboard from './components/Admin/AdminDashboard';
import UsersList from './components/Admin/UsersList';
import TypesRecoursList from './components/Admin/TypesRecoursList';
import AuditLogs from './components/Admin/AuditLogs';
import Statistics from './components/Admin/Statistics';
import Configuration from './components/Admin/Configuration';
import AdminProfile from './components/Admin/AdminProfile';

// Pages Greffier
import GreffierDashboard from './components/Greffier/GreffierDashboard';
import AllRecours from './components/Greffier/AllRecours';
import GreffierRecoursDetail from './components/Greffier/GreffierRecoursDetail';
import DemandesPieces from './components/Greffier/DemandesPieces';
import Statistiques from './components/Greffier/Statistiques';
import GreffierProfile from './components/Greffier/GreffierProfile';

// Protection des routes
import PrivateRoute from './components/Common/PrivateRoute';

// Page À propos
const About = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-gray-100">
    <div className="text-center max-w-3xl px-6">
      <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
        <span className="text-white text-2xl font-bold">⚖️</span>
      </div>
      <h1 className="text-3xl font-bold text-primary mb-4">À propos de PRED</h1>
      <p className="text-gray-600 mb-4 text-lg">
        Plateforme de Recours Électronique à Distance - Ministère de la Justice du Maroc
      </p>
      <p className="text-gray-500">Version 3.0 - Avril 2026</p>
    </div>
  </div>
);

// Page 404
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-400 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-6">Page introuvable</p>
      <a href="/" className="text-primary hover:underline">Retour à l'accueil</a>
    </div>
  </div>
);

const router = createBrowserRouter([
  // ============================================================
  // ROUTES PUBLIQUES (accessibles sans authentification)
  // ============================================================
  { path: '/', element: <Home /> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password', element: <ResetPassword /> },
  { path: '/about', element: <About /> },

  // ============================================================
  // ROUTES JUSTICIABLE + AVOCAT (même niveau)
  // ============================================================
  {
    path: '/dashboard',
    element: (
      <PrivateRoute requiredRole={['JUSTICIABLE', 'AVOCAT']}>
        <Dashboard />
      </PrivateRoute>
    ),
  },
  {
    path: '/recours',
    element: (
      <PrivateRoute requiredRole={['JUSTICIABLE', 'AVOCAT']}>
        <RecoursList />
      </PrivateRoute>
    ),
  },
  {
    path: '/recours/new',
    element: (
      <PrivateRoute requiredRole={['JUSTICIABLE', 'AVOCAT']}>
        <NewRecours />
      </PrivateRoute>
    ),
  },
  {
    path: '/recours/:id',
    element: (
      <PrivateRoute requiredRole={['JUSTICIABLE', 'AVOCAT']}>
        <RecoursDetail />
      </PrivateRoute>
    ),
  },
  {
    path: '/profile',
    element: (
      <PrivateRoute requiredRole={['JUSTICIABLE', 'AVOCAT']}>
        <Profile />
      </PrivateRoute>
    ),
  },
  {
  path: '/notifications',
  element: (
    <PrivateRoute requiredRole={['JUSTICIABLE', 'AVOCAT']}>
      <Notifications />
    </PrivateRoute>
  ),
},

  // ============================================================
  // ROUTES GREFFIER (كاتب الضبط - استلام ودراسة الملف)
  // ============================================================
  {
    path: '/greffier',
    element: (
      <PrivateRoute requiredRole="GREFFIER">
        <GreffierDashboard />
      </PrivateRoute>
    ),
  },
  {
    path: '/greffier/recours',
    element: (
      <PrivateRoute requiredRole="GREFFIER">
        <AllRecours />
      </PrivateRoute>
    ),
  },
  {
    path: '/greffier/recours/:id',
    element: (
      <PrivateRoute requiredRole="GREFFIER">
        <GreffierRecoursDetail />
      </PrivateRoute>
    ),
  },
  {
    path: '/greffier/demandes',
    element: (
      <PrivateRoute requiredRole="GREFFIER">
        <DemandesPieces />
      </PrivateRoute>
    ),
  },
  {
    path: '/greffier/statistiques',
    element: (
      <PrivateRoute requiredRole="GREFFIER">
        <Statistiques />
      </PrivateRoute>
    ),
  },
{
  path: '/greffier/profile',
  element: (
    <PrivateRoute requiredRole="GREFFIER">
      <GreffierProfile />
    </PrivateRoute>
  ),
},


  // ============================================================
  // ROUTES ADMIN (إدارة ومراقبة النظام)
  // ============================================================
  {
    path: '/admin',
    element: (
      <PrivateRoute requiredRole="ADMIN">
        <AdminDashboard />
      </PrivateRoute>
    ),
  },
  {
    path: '/admin/users',
    element: (
      <PrivateRoute requiredRole="ADMIN">
        <UsersList />
      </PrivateRoute>
    ),
  },
  {
    path: '/admin/types-recours',
    element: (
      <PrivateRoute requiredRole="ADMIN">
        <TypesRecoursList />
      </PrivateRoute>
    ),
  },
  {
    path: '/admin/audit-logs',
    element: (
      <PrivateRoute requiredRole="ADMIN">
        <AuditLogs />
      </PrivateRoute>
    ),
  },
  {
    path: '/admin/statistics',
    element: (
      <PrivateRoute requiredRole="ADMIN">
        <Statistics />
      </PrivateRoute>
    ),
  },
  {
    path: '/admin/configuration',
    element: (
      <PrivateRoute requiredRole="ADMIN">
        <Configuration />
      </PrivateRoute>
    ),
  },
  {
  path: '/admin/profile',
  element: (
    <PrivateRoute requiredRole="ADMIN">
      <AdminProfile />
    </PrivateRoute>
  ),
},

  // ============================================================
  // PAGE 404 (toujours en dernier)
  // ============================================================
  { path: '*', element: <NotFound /> },
]);

export default router;