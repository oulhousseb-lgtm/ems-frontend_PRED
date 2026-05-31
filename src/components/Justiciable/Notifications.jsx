// ============================================================
// FICHIER : src/components/Justiciable/Notifications.jsx
// DESCRIPTION : Liste des notifications - Version avec filtre demandes pièces
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, User, LogOut, LayoutDashboard, Plus,
  Bell, Eye, Clock, CheckCircle, AlertCircle, Send, Trash2, X,
  Check, Filter, RefreshCw, MailOpen, Mail, Calendar,
  FileWarning, Gavel, MessageSquare, Phone, Shield, Award
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { notificationsAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const Notifications = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [selectedNotifs, setSelectedNotifs] = useState([]);
  const [selectMode, setSelectMode] = useState(false);

  // Chargement des notifications
  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getAll(1, 100);
      
      if (res.data) {
        let data = [];
        if (Array.isArray(res.data)) data = res.data;
        else if (res.data.content) data = res.data.content;
        else if (res.data.data) data = Array.isArray(res.data.data) ? res.data.data : [];
        
        const normalized = data.map(n => ({
          id: n.id,
          recoursId: n.recoursId || n.recours_id || n.recours?.id,
          titreFr: n.titreFr || n.titre_fr || 'Notification',
          titreAr: n.titreAr || n.titre_ar || 'إشعار',
          messageFr: n.messageFr || n.message_fr || '',
          messageAr: n.messageAr || n.message_ar || '',
          dateEnvoi: n.dateEnvoi || n.date_envoi || new Date().toISOString(),
          lu: n.lu || false,
          typeNotification: n.typeNotification || n.type_notification || 'SYSTEME'
        }));
        
        setNotifications(normalized);
      }
    } catch (e) {
      console.error('Erreur chargement notifications:', e);
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    
    // Rafraîchissement automatique toutes les 30 secondes
    const interval = setInterval(() => {
      if (!selectMode) loadNotifications();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [loadNotifications, selectMode]);

  const handleLogout = () => { logout(); navigate('/login'); };
  const handleRefresh = () => { setRefreshing(true); loadNotifications(); };

  // ✅ التحقق من أن الإشعار هو طلب وثائق
  const isDemandePieces = (notification) => {
    const titre = (notification.titreFr || '').toLowerCase();
    const message = (notification.messageFr || '').toLowerCase();
    
    return titre.includes('demande de pièces') || 
           titre.includes('طلب وثائق') || 
           titre.includes('pièces complémentaires') ||
           message.includes('délai') || 
           message.includes('أجل') ||
           titre.includes('pièces requises');
  };

  // Déterminer le type d'icône en fonction du contenu
  const getNotificationType = useCallback((notification) => {
    const titre = (notification.titreFr || '').toLowerCase();
    const type = notification.typeNotification;
    
    // ✅ أولوية لطلبات الوثائق
    if (isDemandePieces(notification)) {
      return { key: 'demande_pieces', labelFr: 'Demande de pièces', labelAr: 'طلب وثائق', icon: FileWarning };
    }
    
    // Priorité au type de notification de la base de données
    if (type === 'EMAIL') return { key: 'email', labelFr: 'Email', labelAr: 'بريد إلكتروني', icon: Mail };
    if (type === 'SMS') return { key: 'sms', labelFr: 'SMS', labelAr: 'رسالة نصية', icon: MessageSquare };
    
    // Analyse du titre
    if (titre.includes('audience') || titre.includes('جلسة')) 
      return { key: 'audience', labelFr: 'Audience', labelAr: 'جلسة', icon: Calendar };
    if (titre.includes('décision') || titre.includes('jugement') || titre.includes('ordonnance') || 
        titre.includes('قرار') || titre.includes('حكم')) 
      return { key: 'decision', labelFr: 'Décision', labelAr: 'قرار', icon: Gavel };
    if (titre.includes('déposé') || titre.includes('recours') || titre.includes('طعن')) 
      return { key: 'depot', labelFr: 'Dépôt', labelAr: 'إيداع', icon: Send };
    if (titre.includes('statut') || titre.includes('état') || titre.includes('حالة')) 
      return { key: 'statut', labelFr: 'Statut', labelAr: 'حالة', icon: RefreshCw };
    
    return { key: 'system', labelFr: 'Système', labelAr: 'نظام', icon: Bell };
  }, []);

  const getIcon = (notification) => {
    const type = getNotificationType(notification);
    const Icon = type.icon;
    const colorMap = {
      demande_pieces: 'text-orange-600',
      audience: 'text-purple-500', 
      decision: 'text-green-500',
      depot: 'text-blue-500', 
      statut: 'text-indigo-500', 
      email: 'text-cyan-500',
      sms: 'text-pink-500', 
      system: 'text-gray-500'
    };
    return <Icon className={`w-6 h-6 ${colorMap[type.key] || 'text-gray-500'}`} />;
  };

  const getBgColor = (notification) => {
    const type = getNotificationType(notification);
    const colorMap = {
      demande_pieces: 'border-l-orange-500 bg-orange-50/50',
      audience: 'border-l-purple-500 bg-purple-50/50',
      decision: 'border-l-green-500 bg-green-50/50',
      depot: 'border-l-blue-500 bg-blue-50/50',
      statut: 'border-l-indigo-500 bg-indigo-50/50',
      email: 'border-l-cyan-500 bg-cyan-50/50',
      sms: 'border-l-pink-500 bg-pink-50/50',
      system: 'border-l-gray-300'
    };
    return `border-l-4 ${colorMap[type.key] || colorMap.system}`;
  };

  // ✅ تحديث الفلاتر لتشمل طلبات الوثائق
  const filteredNotifs = useCallback(() => {
    return notifications.filter(n => {
      if (filter === 'all') return true;
      if (filter === 'unread') return !n.lu;
      if (filter === 'demande_pieces') return isDemandePieces(n);
      return true;
    });
  }, [notifications, filter]);

  // ✅ تحديث العدادات
  const counts = {
    all: notifications.length,
    unread: notifications.filter(n => !n.lu).length,
    demandePieces: notifications.filter(n => isDemandePieces(n)).length,
  };

  // Supprimer une notification
  const handleDelete = async (id) => {
    try {
      await notificationsAPI.delete(id);
    } catch (e) {
      console.log('Suppression locale');
    }
    setNotifications(prev => prev.filter(n => n.id !== id));
    setSelectedNotifs(prev => prev.filter(sid => sid !== id));
    setDeleteConfirm(null);
  };

  // Supprimer toutes les notifications
  const handleDeleteAll = async () => {
    try {
      await notificationsAPI.deleteAll();
    } catch (e) {
      // Fallback: supprimer une par une
      for (const notif of notifications) {
        try { await notificationsAPI.delete(notif.id); } catch (err) {}
      }
    }
    setNotifications([]);
    setSelectedNotifs([]);
    setSelectMode(false);
    setDeleteConfirm(null);
  };

  // Supprimer les notifications sélectionnées
  const handleDeleteSelected = async () => {
    for (const id of selectedNotifs) {
      try { await notificationsAPI.delete(id); } catch (e) {}
    }
    setNotifications(prev => prev.filter(n => !selectedNotifs.includes(n.id)));
    setSelectedNotifs([]);
    setSelectMode(false);
  };

  // Marquer comme lu
  const handleMarkAsRead = async (id) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, lu: true } : n));
    } catch (error) {
      console.error('Erreur marquage lu:', error);
    }
  };

  // Marquer toutes comme lues
  const handleMarkAllAsRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
    } catch (error) {
      console.error('Erreur marquage tout lu:', error);
    }
  };

  // Sélectionner tout
  const handleSelectAll = () => {
    const currentFiltered = filteredNotifs();
    if (selectedNotifs.length === currentFiltered.length) {
      setSelectedNotifs([]);
    } else {
      setSelectedNotifs(currentFiltered.map(n => n.id));
    }
  };

  // Toggle sélection
  const toggleSelect = (id) => {
    setSelectedNotifs(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const diffMs = now - d;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 1) return currentLang === 'ar' ? 'الآن' : 'À l\'instant';
      if (diffMins < 60) return currentLang === 'ar' ? `منذ ${diffMins} د` : `Il y a ${diffMins} min`;
      if (diffHours < 24) return currentLang === 'ar' ? `منذ ${diffHours} س` : `Il y a ${diffHours} h`;
      if (diffDays < 7) return currentLang === 'ar' ? `منذ ${diffDays} يوم` : `Il y a ${diffDays} j`;
      return d.toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR');
    } catch { return dateStr; }
  };

  const currentFiltered = filteredNotifs();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={armoiriesImg} alt="Armoiries du Maroc" className="h-14 w-auto" />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Réquisitions Électroniques du Parquet'}
                </h1>
                <p className="text-sm text-gray-500">{currentLang === 'ar' ? 'إلكترونيات النيابة العامة' : 'Électroniques du Parquet'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' ? `${user?.prenomAr || user?.prenomFr} ${user?.nomAr || user?.nomFr}` : `${user?.prenomFr} ${user?.nomFr}`}
                  </p>
                  <p className="text-xs text-gray-500">
                    {currentLang === 'ar' 
                      ? (user?.role === 'AVOCAT' ? 'محامي' : 'متقاضي')
                      : (user?.role === 'AVOCAT' ? 'Avocat' : 'Justiciable')}
                  </p>
                </div>
                <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg"><LogOut className="w-5 h-5" /></button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span></Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملفاتي' : 'Mes dossiers'}</span></Link>
            <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium"><Bell className="w-5 h-5" /><span>{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</span></Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><Plus className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملف جديد' : 'Nouveau dossier'}</span></Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><User className="w-5 h-5" /><span>{t('profile')}</span></Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-5xl mx-auto">
            {/* En-tête avec actions */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Bell className="w-6 h-6 text-primary" />
                  {currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-gray-500 text-sm">
                    {notifications.length} {currentLang === 'ar' ? 'إشعار' : 'notification(s)'}
                  </p>
                  {counts.unread > 0 && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      {counts.unread} {currentLang === 'ar' ? 'غير مقروء' : 'non lu(s)'}
                    </span>
                  )}
                  {counts.demandePieces > 0 && (
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                      {counts.demandePieces} {currentLang === 'ar' ? 'طلب وثائق' : 'demandes pièces'}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-wrap">
                <button 
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                  title={currentLang === 'ar' ? 'تحديث' : 'Actualiser'}
                >
                  <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                </button>
                
                {notifications.length > 0 && (
                  <>
                    <button 
                      onClick={() => setSelectMode(!selectMode)}
                      className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
                        selectMode ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      {selectMode ? (currentLang === 'ar' ? 'إلغاء' : 'Annuler') : (currentLang === 'ar' ? 'تحديد' : 'Sélectionner')}
                    </button>
                    
                    {!selectMode && counts.unread > 0 && (
                      <button 
                        onClick={handleMarkAllAsRead}
                        className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <MailOpen className="w-4 h-4" />
                        {currentLang === 'ar' ? 'تحديد الكل كمقروء' : 'Tout marquer lu'}
                      </button>
                    )}
                    
                    <button 
                      onClick={() => setDeleteConfirm('all')}
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      {currentLang === 'ar' ? 'مسح الكل' : 'Tout supprimer'}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Sélection multiple */}
            {selectMode && selectedNotifs.length > 0 && (
              <div className="mb-4 p-3 bg-primary/10 rounded-lg flex items-center justify-between flex-wrap gap-2">
                <span className="text-sm text-primary font-medium">
                  {selectedNotifs.length} {currentLang === 'ar' ? 'محدد' : 'sélectionné(s)'}
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={handleSelectAll}
                    className="px-3 py-1.5 text-sm bg-white text-primary rounded-lg border border-primary/30 hover:bg-primary/5 transition-colors"
                  >
                    {selectedNotifs.length === currentFiltered.length 
                      ? (currentLang === 'ar' ? 'إلغاء الكل' : 'Tout désélectionner')
                      : (currentLang === 'ar' ? 'تحديد الكل' : 'Tout sélectionner')}
                  </button>
                  <button 
                    onClick={handleDeleteSelected}
                    className="px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 inline mr-1" />
                    {currentLang === 'ar' ? 'حذف المحدد' : 'Supprimer sélection'}
                  </button>
                </div>
              </div>
            )}

            {/* ✅ الفلاتر - الكل، غير مقروءة، طلبات الوثائق */}
            <div className="flex gap-2 mb-6 flex-wrap">
              {[
                { key: 'all', labelFr: 'Toutes', labelAr: 'الكل', count: counts.all, icon: Bell, color: 'gray' },
                { key: 'unread', labelFr: 'Non lues', labelAr: 'غير مقروءة', count: counts.unread, icon: MailOpen, color: 'blue' },
                { key: 'demande_pieces', labelFr: 'Demandes pièces', labelAr: 'طلبات وثائق', count: counts.demandePieces, icon: FileWarning, color: 'orange' },
              ].map(f => {
                const Icon = f.icon;
                const colorClasses = {
                  gray: 'bg-gray-50 text-gray-600 border-gray-200',
                  blue: 'bg-blue-50 text-blue-600 border-blue-200',
                  orange: 'bg-orange-50 text-orange-600 border-orange-200',
                };
                return (
                  <button key={f.key} onClick={() => setFilter(f.key)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      filter === f.key 
                        ? 'bg-primary text-white shadow-md' 
                        : `${colorClasses[f.color]} hover:bg-opacity-80`
                    }`}>
                    <Icon className="w-4 h-4" />
                    <span>{currentLang === 'ar' ? f.labelAr : f.labelFr}</span>
                    <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                      filter === f.key ? 'bg-white/20' : 'bg-white/80'
                    }`}>{f.count}</span>
                  </button>
                );
              })}
            </div>

            {/* Liste des notifications */}
            {loading ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
                <p className="text-gray-500 mt-4">{currentLang === 'ar' ? 'جار التحميل...' : 'Chargement...'}</p>
              </div>
            ) : currentFiltered.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {currentLang === 'ar' ? 'لا توجد إشعارات' : 'Aucune notification'}
                </p>
                {filter !== 'all' && (
                  <button onClick={() => setFilter('all')} className="mt-2 text-primary text-sm hover:underline">
                    {currentLang === 'ar' ? 'عرض جميع الإشعارات' : 'Voir toutes les notifications'}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {currentFiltered.map(n => {
                  const isUnread = !n.lu;
                  const notificationType = getNotificationType(n);
                  return (
                    <div key={n.id}
                      className={`bg-white rounded-xl shadow-sm border p-5 cursor-pointer hover:shadow-md transition-all relative group ${getBgColor(n)} ${isUnread ? 'bg-blue-50/10' : ''}`}
                      onClick={() => {
                        if (!selectMode) {
                          if (isUnread) handleMarkAsRead(n.id);
                          n.recoursId && navigate(`/recours/${n.recoursId}`);
                        }
                      }}>
                      <div className="flex items-start gap-4">
                        {/* Checkbox pour sélection multiple */}
                        {selectMode && (
                          <div className="flex-shrink-0 pt-1">
                            <input 
                              type="checkbox"
                              checked={selectedNotifs.includes(n.id)}
                              onChange={() => toggleSelect(n.id)}
                              onClick={(e) => e.stopPropagation()}
                              className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary focus:ring-2"
                            />
                          </div>
                        )}
                        
                        {/* Icône */}
                        <div className="p-2 bg-white rounded-lg shadow-sm flex-shrink-0 relative">
                          {getIcon(n)}
                          {isUnread && !selectMode && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-sm" />
                          )}
                        </div>
                        
                        {/* Contenu */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className={`font-semibold text-sm ${isUnread ? 'text-gray-900' : 'text-gray-600'}`}>
                                {currentLang === 'ar' ? n.titreAr : n.titreFr}
                              </h3>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                {currentLang === 'ar' ? notificationType.labelAr : notificationType.labelFr}
                              </span>
                              {isUnread && !selectMode && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                  {currentLang === 'ar' ? 'جديد' : 'Nouveau'}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-400 flex-shrink-0">
                              {formatRelativeTime(n.dateEnvoi)}
                            </span>
                          </div>
                          <p className={`text-sm ${isUnread ? 'text-gray-700' : 'text-gray-500'} line-clamp-2`}>
                            {currentLang === 'ar' ? n.messageAr : n.messageFr}
                          </p>
                        </div>
                        
                        {/* Actions au survol */}
                        {!selectMode && (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {isUnread && (
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleMarkAsRead(n.id); }}
                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                title={currentLang === 'ar' ? 'تحديد كمقروء' : 'Marquer comme lu'}
                              >
                                <MailOpen className="w-4 h-4" />
                              </button>
                            )}
                            <button 
                              onClick={(e) => { e.stopPropagation(); setDeleteConfirm(n.id); }}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title={currentLang === 'ar' ? 'حذف' : 'Supprimer'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal de confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6" onClick={e => e.stopPropagation()}>
            <div className="text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {currentLang === 'ar' ? 'تأكيد الحذف' : 'Confirmation'}
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                {deleteConfirm === 'all' 
                  ? (currentLang === 'ar' 
                      ? `هل أنت متأكد من مسح جميع الإشعارات (${notifications.length})؟`
                      : `Supprimer toutes les notifications (${notifications.length}) ?`)
                  : (currentLang === 'ar' 
                      ? 'هل أنت متأكد من مسح هذا الإشعار؟'
                      : 'Supprimer cette notification ?')}
              </p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                  {currentLang === 'ar' ? 'إلغاء' : 'Annuler'}
                </button>
                <button 
                  onClick={() => deleteConfirm === 'all' ? handleDeleteAll() : handleDelete(deleteConfirm)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                  {currentLang === 'ar' ? 'مسح' : 'Supprimer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;