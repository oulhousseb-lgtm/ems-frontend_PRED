// ============================================================
// FICHIER : src/services/auth.js
// DESCRIPTION : Service d'authentification (wrapper)
// ============================================================

import { authAPI } from './api';

/**
 * Service d'authentification
 * Fournit des méthodes simplifiées pour l'authentification
 */
export const authService = {
  /**
   * Connecte un utilisateur
   * @param {string} email - Adresse email de l'utilisateur
   * @param {string} password - Mot de passe
   * @returns {Promise<Object>} Données de l'utilisateur connecté
   */
  async login(email, password) {
    const response = await authAPI.login({ email, motDePasse: password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  /**
   * Déconnecte l'utilisateur
   * Supprime les données d'authentification du localStorage
   */
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /**
   * Récupère l'utilisateur courant depuis le localStorage
   * @returns {Object|null} Les données de l'utilisateur ou null
   */
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  /**
   * Vérifie si l'utilisateur est authentifié
   * @returns {boolean} true si un token existe
   */
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  /**
   * Récupère le token JWT stocké
   * @returns {string|null} Le token ou null
   */
  getToken() {
    return localStorage.getItem('token');
  },
};

export default authService;