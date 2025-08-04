import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Filter, 
  Calendar,
  Phone,
  Mail,
  Users,
  Clock,
  CheckCircle,
  Circle,
  BellRing,
  Trash2 // Import Trash2 icon
} from 'lucide-react';
import { supabase } from '../utils/supabase';
import { formatDateTime } from '../utils/helpers';
import ActivityForm from './ActivityForm';

const ActivityList = () => {
  const [activities, setActivities] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data: activitiesData, error: activitiesError } = await supabase
          .from('activities')
          .select('*')
          .order('activity_date', { ascending: false });
        if (activitiesError) throw activitiesError;
        setActivities(activitiesData);

        const { data: customersData, error: customersError } = await supabase
          .from('customers')
          .select('id, name, company');
        if (customersError) throw customersError;
        setCustomers(customersData);

      } catch (err) {
        console.error("Error fetching activities data:", err);
        setError("No se pudieron cargar las actividades.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  
  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Cliente desconocido';
  };

  const filteredActivities = activities.filter(activity => {
    const customerName = getCustomerName(activity.customer_id);
    const matchesSearch = activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || activity.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'completed' && activity.completed) ||
                         (statusFilter === 'pending' && !activity.completed);
    return matchesSearch && matchesType && matchesStatus;
  });

  const typeOptions = [
    { value: 'all', label: 'Todos los tipos' },
    { value: 'call', label: 'Llamadas' },
    { value: 'email', label: 'Emails' },
    { value: 'meeting', label: 'Reuniones' },
    { value: 'task', label: 'Tareas' }
  ];

  const statusOptions = [
    { value: 'all', label: 'Todos' },
    { value: 'pending', label: 'Pendientes' },
    { value: 'completed', label: 'Completadas' }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'call': return Phone;
      case 'email': return Mail;
      case 'meeting': return Users;
      case 'task': return Clock;
      default: return Calendar;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'call': return 'from-blue-500 to-blue-600';
      case 'email': return 'from-green-500 to-green-600';
      case 'meeting': return 'from-purple-500 to-purple-600';
      case 'task': return 'from-orange-500 to-orange-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const toggleActivityStatus = async (activityId, currentStatus) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('activities')
        .update({ completed: !currentStatus })
        .eq('id', activityId)
        .select();
      
      if (error) throw error;
      setActivities(prev => prev.map(act => act.id === activityId ? data[0] : act));
    } catch (err) {
      console.error("Error updating activity status:", err);
      setError("Error al actualizar el estado de la actividad.");
    } finally {
      setLoading(false);
    }
  };

  const pendingActivities = filteredActivities.filter(a => !a.completed);
  const completedActivities = filteredActivities.filter(a => a.completed);

  const handleAddActivityClick = () => {
    setEditingActivity(null);
    setIsFormOpen(true);
  };

  const handleSaveActivity = async (activityData, id = null) => {
    setLoading(true);
    setError(null);
    try {
      if (id) {
        const { data, error } = await supabase
          .from('activities')
          .update(activityData)
          .eq('id', id)
          .select();
        
        if (error) throw error;
        setActivities(prev => prev.map(act => act.id === id ? data[0] : act));
        alert(`¡Actividad "${activityData.title}" actualizada con éxito!`);
      } else {
        const { data, error } = await supabase
          .from('activities')
          .insert(activityData)
          .select();
        
        if (error) throw error;
        setActivities(prev => [data[0], ...prev]);
        alert(`¡Nueva actividad "${activityData.title}" añadida!`);
      }
    } catch (err) {
      console.error("Error saving activity:", err);
      setError("Error al guardar la actividad.");
    } finally {
      setLoading(false);
      setIsFormOpen(false);
    }
  };

  const handleEditActivity = (activity) => {
    setEditingActivity(activity);
    setIsFormOpen(true);
  };

  const handleDeleteActivity = async (id, title) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar la actividad "${title}"? Esta acción es irreversible.`)) {
      setLoading(true);
      setError(null);
      try {
        const { error } = await supabase
          .from('activities')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        setActivities(prev => prev.filter(act => act.id !== id));
        alert(`Actividad "${title}" eliminada con éxito.`);
      } catch (err) {
        console.error("Error deleting activity:", err);
        setError("Error al eliminar la actividad.");
      } finally {
        setLoading(false);
      }
    }
  };

  // Reminder logic
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const newReminders = [];
      activities.forEach(activity => {
        if (!activity.completed && activity.activity_date) {
          const activityTime = new Date(activity.activity_date);
          const reminderTime = new Date(activityTime.getTime() - 15 * 60 * 1000); 

          if (now >= reminderTime && now < activityTime) {
            if (!reminders.some(r => r.id === activity.id)) {
              newReminders.push({
                id: activity.id,
                title: activity.title,
                time: activityTime,
                customerName: getCustomerName(activity.customer_id)
              });
            }
          }
        }
      });
      if (newReminders.length > 0) {
        setReminders(prev => [...prev, ...newReminders]);
      }
    };

    const interval = setInterval(checkReminders, 60 * 1000);
    checkReminders();
    return () => clearInterval(interval);
  }, [activities, reminders, customers]);

  const dismissReminder = (id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 dark:text-red-400 p-4">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Reminders Display */}
      <AnimatePresence>
        {reminders.map(reminder => (
          <motion.div
            key={reminder.id}
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 bg-yellow-500 text-white p-4 rounded-lg shadow-lg flex items-center justify-between z-50 max-w-sm"
          >
            <div className="flex items-center">
              <BellRing className="w-6 h-6 mr-3" />
              <div>
                <h3 className="font-bold">Recordatorio: {reminder.title}</h3>
                <p className="text-sm">Con {reminder.customerName} a las {formatDateTime(reminder.time)}</p>
              </div>
            </div>
            <motion.button
              onClick={() => dismissReminder(reminder.id)}
              className="ml-4 p-1 rounded-full hover:bg-yellow-600"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-5 h-5" />
            </motion.button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Actividades</h1>
          <p className="text-gray-600 dark:text-gray-300">Gestiona tus tareas y seguimientos</p>
        </div>
        
        <motion.button
          onClick={handleAddActivityClick}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="w-5 h-5" />
          Nueva Actividad
        </motion.button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-xl">
              <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Total Actividades</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredActivities.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-xl">
              <Clock className="w-6 h-6 text-orange-600 dark:text-orange-300" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Pendientes</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{pendingActivities.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-xl">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-300" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Completadas</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{completedActivities.length}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar actividades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                {typeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Activities List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredActivities
            .sort((a, b) => new Date(a.activity_date) - new Date(b.activity_date))
            .map((activity, index) => {
              const IconComponent = getActivityIcon(activity.type);
              const colorClass = getActivityColor(activity.type);
              
              return (
                <motion.div
                  key={activity.id}
                  className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border-2 transition-all duration-300 hover:shadow-lg`}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -2 }}
                >
                  <div className="flex items-start gap-4">
                    <motion.button
                      onClick={(e) => { e.stopPropagation(); toggleActivityStatus(activity.id, activity.completed); }}
                      className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                        activity.completed
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'border-gray-300 dark:border-gray-600 hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900'
                      }`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {activity.completed ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </motion.button>

                    <div className={`p-3 rounded-xl bg-gradient-to-r ${colorClass}`}>
                      <IconComponent className="w-5 h-5 text-white" />
                    </div>

                    <div className="flex-1 cursor-pointer" onClick={() => handleEditActivity(activity)}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className={`text-lg font-semibold ${
                            activity.completed ? 'text-gray-500 line-through dark:text-gray-400' : 'text-gray-900 dark:text-white'
                          }`}>
                            {activity.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            Cliente: {getCustomerName(activity.customer_id)}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatDateTime(activity.activity_date)}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {activity.duration} min
                          </p>
                        </div>
                      </div>
                      
                      <p className={`text-gray-600 dark:text-gray-300 text-sm ${
                        activity.completed ? 'line-through' : ''
                      }`}>
                        {activity.notes}
                      </p>
                    </div>
                    <motion.button
                      onClick={(e) => { e.stopPropagation(); handleDeleteActivity(activity.id, activity.title); }}
                      className="p-1 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Trash2 className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
        </AnimatePresence>
      </div>

      {filteredActivities.length === 0 && (
        <motion.div
          className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-12 h-12 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No se encontraron actividades</h3>
          <p className="text-gray-500 dark:text-gray-400">¡Es hora de añadir una nueva actividad!</p>
        </motion.div>
      )}

      <ActivityForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSave={handleSaveActivity}
        activity={editingActivity}
      />
    </div>
  );
};

export default ActivityList;