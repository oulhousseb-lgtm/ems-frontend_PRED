// ============================================================
// FICHIER : src/components/Justiciable/Notifications.jsx
// AJOUT : Bouton de suppression + Confirmation
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, User, LogOut, LayoutDashboard, Plus,
  Bell, Eye, Clock, CheckCircle, AlertCircle, Send, Trash2, X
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
  const [filter, setFilter] = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState(null); // ✅ ID de l'élément à supprimer

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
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
          type: (n.titreFr || '').includes('pièces') || (n.titreFr || '').includes('Pièces') ? 'pieces' :
                (n.titreFr || '').includes('Audience') || (n.titreFr || '').includes('audience') ? 'audience' :
                (n.titreFr || '').includes('Jugement') || (n.titreFr || '').includes('ordonnance') || (n.titreFr || '').includes('Ordonnance') ? 'decision' :
                (n.titreFr || '').includes('déposé') || (n.titreFr || '').includes('Déposé') ? 'depot' : 'info'
        }));
        
        setNotifications(normalized);
      }
    } catch (e) {
      console.log('Erreur chargement notifications:', e);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };



  const handleLogout = () => { logout(); navigate('/login'); };

  const getIcon = (type) => {
    if (type === 'pieces') return <AlertCircle className="w-6 h-6 text-orange-500" />;
    if (type === 'audience') return <Clock className="w-6 h-6 text-purple-500" />;
    if (type === 'decision') return <CheckCircle className="w-6 h-6 text-green-500" />;
    if (type === 'depot') return <Send className="w-6 h-6 text-blue-500" />;
    return <Bell className="w-6 h-6 text-gray-500" />;
  };

  const getBgColor = (type) => {
    if (type === 'pieces') return 'border-l-4 border-l-orange-500 bg-orange-50/50';
    if (type === 'audience') return 'border-l-4 border-l-purple-500 bg-purple-50/50';
    if (type === 'decision') return 'border-l-4 border-l-green-500 bg-green-50/50';
    if (type === 'depot') return 'border-l-4 border-l-blue-500 bg-blue-50/50';
    return 'border-l-4 border-l-gray-300';
  };

  const filteredNotifs = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  const counts = {
    all: notifications.length,
    pieces: notifications.filter(n => n.type === 'pieces').length,
    statut: notifications.filter(n => n.type === 'audience' || n.type === 'depot').length,
    decision: notifications.filter(n => n.type === 'decision').length,
  };
    // ✅ Supprimer une notification (avec appel API)
    const handleDelete = async (id) => {
    try {
        await notificationsAPI.delete(id);
    } catch (e) {
        console.log('Suppression locale');
    }
    setNotifications(prev => prev.filter(n => n.id !== id));
    setDeleteConfirm(null);
    };

    // ✅ Supprimer toutes les notifications (avec appel API)
    const handleDeleteAll = async () => {
    try {
        await notificationsAPI.deleteAll();
    } catch (e) {
        console.log('Suppression locale');
    }
    setNotifications([]);
    setDeleteConfirm(null);
    };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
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
                        : (user?.role === 'AVOCAT' ? 'Avocat' : 'Justiciable')
                      }
                    </p>
                  </div>
                  <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600"><LogOut className="w-5 h-5" /></button>
                </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span></Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملفاتي' : 'Mes dossiers'}</span></Link>
            <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium"><Bell className="w-5 h-5" /><span>{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</span></Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><Plus className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملف جديد' : 'Nouveau dossier'}</span></Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><User className="w-5 h-5" /><span>{t('profile')}</span></Link>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Bell className="w-6 h-6 text-primary" />
                  {currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}
                </h1>
                <p className="text-gray-500 mt-1">{notifications.length} {currentLang === 'ar' ? 'إشعار' : 'notification(s)'}</p>
              </div>
              {/* ✅ Bouton supprimer tout */}
              {notifications.length > 0 && (
                <button 
                  onClick={() => setDeleteConfirm('all')}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  {currentLang === 'ar' ? 'مسح الكل' : 'Tout supprimer'}
                </button>
              )}
            </div>

            <div className="flex gap-3 mb-6">
              {[
                { key: 'all', labelFr: 'Toutes', labelAr: 'الكل', count: counts.all },
                { key: 'pieces', labelFr: 'Pièces', labelAr: 'وثائق', count: counts.pieces },
                { key: 'statut', labelFr: 'Statuts', labelAr: 'حالات', count: counts.statut },
                { key: 'decision', labelFr: 'Décisions', labelAr: 'قرارات', count: counts.decision },
              ].map(f => (
                <button key={f.key} onClick={() => setFilter(f.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f.key ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600 border hover:bg-gray-50'}`}>
                  {currentLang === 'ar' ? f.labelAr : f.labelFr}
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${filter === f.key ? 'bg-white/20' : 'bg-gray-100'}`}>{f.count}</span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="p-12 text-center"><div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div></div>
            ) : filteredNotifs.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">{currentLang === 'ar' ? 'لا توجد إشعارات' : 'Aucune notification'}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifs.map(n => (
                  <div key={n.id}
                    className={`bg-white rounded-xl shadow-sm border p-5 cursor-pointer hover:shadow-md transition-all relative group ${getBgColor(n.type)}`}
                    onClick={() => n.recoursId && navigate(`/recours/${n.recoursId}`)}>
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-white rounded-lg shadow-sm flex-shrink-0">{getIcon(n.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-gray-900 text-sm">{currentLang === 'ar' ? n.titreAr : n.titreFr}</h3>
                          <span className="text-xs text-gray-400">{n.dateEnvoi ? new Date(n.dateEnvoi).toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR') : ''}</span>
                        </div>
                        <p className="text-sm text-gray-600">{currentLang === 'ar' ? n.messageAr : n.messageFr}</p>
                      </div>
                      {/* ✅ Bouton supprimer */}
                      <button 
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirm(n.id); }}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                        title={currentLang === 'ar' ? 'حذف' : 'Supprimer'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ✅ Modal de confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full mx-4 p-6">
            <div className="text-center">
              <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {currentLang === 'ar' ? 'تأكيد الحذف' : 'Confirmation'}
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                {deleteConfirm === 'all' 
                  ? (currentLang === 'ar' ? 'هل أنت متأكد من مسح جميع الإشعارات؟' : 'Supprimer toutes les notifications ?')
                  : (currentLang === 'ar' ? 'هل أنت متأكد من مسح هذا الإشعار؟' : 'Supprimer cette notification ?')
                }
              </p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">
                  {currentLang === 'ar' ? 'إلغاء' : 'Annuler'}
                </button>
                <button 
                  onClick={() => deleteConfirm === 'all' ? handleDeleteAll() : handleDelete(deleteConfirm)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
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