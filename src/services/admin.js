// src/services/admin.js
// Service pour les appels API spécifiques à l'administrateur

import api from './api';

export const adminService = {
  // ----------------------------------------------------------------
  // Gestion des utilisateurs
  // ----------------------------------------------------------------
  
  // Récupérer tous les utilisateurs
  getAllUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  
  // Créer un nouvel utilisateur
  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },
  
  // Mettre à jour un utilisateur
  updateUser: async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  },
  
  // Supprimer un utilisateur
  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },
  
  // Activer un utilisateur
  activateUser: async (id) => {
    const response = await api.put(`/admin/users/${id}/activate`);
    return response.data;
  },
  
  // Désactiver un utilisateur
  deactivateUser: async (id) => {
    const response = await api.put(`/admin/users/${id}/deactivate`);
    return response.data;
  },
  
  // Changer le rôle d'un utilisateur
  changeRole: async (id, role) => {
    const response = await api.put(`/admin/users/${id}/role`, { role });
    return response.data;
  },
  
  // ----------------------------------------------------------------
  // Statistiques
  // ----------------------------------------------------------------
  
  // Récupérer les statistiques globales
  getStatistics: async () => {
    const response = await api.get('/admin/statistics');
    return response.data;
  },
  
  // Récupérer les statistiques par période
  getStatisticsByPeriod: async (startDate, endDate) => {
    const response = await api.get('/admin/statistics/period', {
      params: { startDate, endDate }
    });
    return response.data;
  },
  
  // ----------------------------------------------------------------
  // Audit Logs
  // ----------------------------------------------------------------
  
  // Récupérer tous les logs d'audit
  getAuditLogs: async (page = 0, size = 50) => {
    const response = await api.get('/admin/audit-logs', {
      params: { page, size }
    });
    return response.data;
  },
  
  // Récupérer les logs par utilisateur
  getAuditLogsByUser: async (userId) => {
    const response = await api.get(`/admin/audit-logs/user/${userId}`);
    return response.data;
  },
  
  // Récupérer les logs par action
  getAuditLogsByAction: async (action) => {
    const response = await api.get(`/admin/audit-logs/action/${action}`);
    return response.data;
  }
};