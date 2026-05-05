// ============================================================
// FICHIER : src/context/AuthContext.jsx
// DESCRIPTION : Contexte d'authentification global (SANS TOAST)
// ============================================================

import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Erreur parsing user:', e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  /**
   * Connexion
   */
  const login = async (credentials) => {
    try {
      const response = await authAPI.login({
        email: credentials.email,
        motDePasse: credentials.motDePasse
      });
      
      const { token, ...userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true, data: userData };
      
    } catch (error) {
      let errorMessage = 'Email ou mot de passe incorrect';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Inscription
   */
  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      return { success: true };
    } catch (error) {
      let errorMessage = 'Erreur lors de l\'inscription';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Mot de passe oublié
   * @param {string} email - Adresse email de l'utilisateur
   * @returns {Promise<Object>} { success: boolean, error?: string }
   */
  const forgotPassword = async (email) => {
    try {
      const response = await authAPI.forgotPassword(email);
      
      console.log('Réponse forgot-password:', response.data); // للتحقق
      
      // Chercher le token sous différents noms possibles
      const token = response.data?.token 
        || response.data?.debugToken 
        || response.data?.resetToken
        || response.data?.data?.token;
      
      // Construire le lien
      let resetLink = null;
      if (token) {
        resetLink = `${window.location.origin}/reset-password?token=${token}`;
        console.log('Lien généré:', resetLink);
      } else {
        console.warn('Aucun token trouvé dans la réponse');
      }
      
      return { 
        success: true,
        resetLink
      };
    } catch (error) {
      let errorMessage = 'Erreur lors de l\'envoi de l\'email';
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      return { success: false, error: errorMessage };
    }
  };
  /**
   * Réinitialisation du mot de passe avec token
   * @param {Object} data - { token, nouveauMotDePasse, confirmationMotDePasse }
   * @returns {Promise<Object>} { success: boolean, error?: string }
   */
  const resetPassword = async (data) => {
    try {
      await authAPI.resetPassword(data);
      return { success: true };
    } catch (error) {
      let errorMessage = 'Erreur lors de la réinitialisation';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Déconnexion
   */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    forgotPassword,
    resetPassword,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isGreffier: user?.role === 'GREFFIER',
    isJusticiable: user?.role === 'JUSTICIABLE' || user?.role === 'AVOCAT' || !user?.role,
    isAvocat: user?.role === 'AVOCAT',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;