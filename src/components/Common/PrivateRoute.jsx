// ============================================================
// FICHIER : src/components/Common/PrivateRoute.jsx
// DESCRIPTION : Route protégée avec contrôle de rôle
// ============================================================
import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Composant de protection des routes
 * @param {React.ReactNode} children - Le composant à afficher si autorisé
 * @param {string|string[]} requiredRole - Rôle(s) requis (ex: "ADMIN" ou ["JUSTICIABLE","AVOCAT"])
 */
const PrivateRoute = ({ children, requiredRole = null }) => {
  // Récupération du token et des informations utilisateur
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // 1. Si pas de token → rediriger vers login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si un rôle est requis, vérifier l'accès
  if (requiredRole) {
    // Convertir en tableau si c'est un seul rôle
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    
    // Vérifier si l'utilisateur a le bon rôle
    if (!allowedRoles.includes(user.role)) {
      // Redirection intelligente selon le rôle
      const redirectPath = getRedirectPath(user.role);
      return <Navigate to={redirectPath} replace />;
    }
  }

  // 3. Tout est bon → afficher la page
  return children;
};

/**
 * Retourne le chemin de redirection selon le rôle
 */
const getRedirectPath = (role) => {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'GREFFIER':
      return '/greffier';
    case 'JUSTICIABLE':
    case 'AVOCAT':
      return '/dashboard';
    default:
      return '/login';
  }
};

export default PrivateRoute;