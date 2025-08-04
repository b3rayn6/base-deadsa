import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, User, Info, AlertCircle, Check } from 'lucide-react';
import { supabase } from '../utils/supabase'; // Import supabase client

const ActivityForm = ({ isOpen, onClose, onSave, activity = null }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('call');
  const [customerId, setCustomerId] = useState('');
  const [dealId, setDealId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('30');
  const [notes, setNotes] = useState('');
  const [completed, setCompleted] = useState(false);
  
  const [customers, setCustomers] = useState([]);
  const [deals, setDeals] = useState([]); // All deals
  const [customerDeals, setCustomerDeals] = useState([]); // Deals filtered by customer

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const { data: customersData, error: customersError } = await supabase.from('customers').select('id, name, company');
      if (customersError) console.error("Error fetching customers for activity form:", customersError);
      else setCustomers(customersData);

      const { data: dealsData, error: dealsError } = await supabase.from('deals').select('id, title, customer_id');
      if (dealsError) console.error("Error fetching deals for activity form:", dealsError);
      else setDeals(dealsData);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (activity) {
      setTitle(activity.title || '');
      setType(activity.type || 'call');
      setCustomerId(activity.customer_id || ''); // Use customer_id
      setDealId(activity.deal_id || ''); // Use deal_id
      
      if (activity.activity_date) { // Use activity_date
        const activityDate = new Date(activity.activity_date);
        setDate(activityDate.toISOString().split('T')[0]);
        setTime(activityDate.toTimeString().substring(0, 5));
      } else {
        setDate('');
        setTime('');
      }
      
      setDuration(activity.duration ? activity.duration.toString() : '30');
      setNotes(activity.notes || '');
      setCompleted(activity.completed || false);
    } else {
      setTitle('');
      setType('call');
      setCustomerId('');
      setDealId('');
      
      const now = new Date();
      setDate(now.toISOString().split('T')[0]);
      setTime(now.toTimeString().substring(0, 5));
      
      setDuration('30');
      setNotes('');
      setCompleted(false);
    }
    setErrors({});
    setIsSubmitting(false);
  }, [activity, isOpen]);

  useEffect(() => {
    if (customerId) {
      setCustomerDeals(deals.filter(deal => deal.customer_id === customerId)); // Filter by customer_id
      // If current dealId is not for the selected customer, clear it
      if (dealId && !deals.some(d => d.id === dealId && d.customer_id === customerId)) {
        setDealId('');
      }
    } else {
      setCustomerDeals([]);
      setDealId('');
    }
  }, [customerId, deals]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!title.trim()) newErrors.title = 'El título es obligatorio';
    if (!customerId) newErrors.customerId = 'Selecciona un cliente';
    if (!date) newErrors.date = 'La fecha es obligatoria';
    if (!time) newErrors.time = 'La hora es obligatoria';
    
    const durationValue = parseInt(duration);
    if (isNaN(durationValue) || durationValue <= 0) {
      newErrors.duration = 'La duración debe ser un número positivo';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }
    
    const activityDateTime = new Date(`${date}T${time}`);
    
    const activityData = {
      title,
      type,
      customer_id: customerId, // Use customer_id
      deal_id: dealId || null, // Use deal_id
      activity_date: activityDateTime.toISOString(), // Format for Supabase
      duration: parseInt(duration),
      notes,
      completed,
    };
    
    onSave(activityData, activity ? activity.id : null); // Pass ID if editing
    onClose();
  };

  const typeOptions = [
    { value: 'call', label: 'Llamada' },
    { value: 'email', label: 'Email' },
    { value: 'meeting', label: 'Reunión' },
    { value: 'task', label: 'Tarea' },
  ];

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={overlayVariants}
        >
          <motion.div
            className="absolute inset-0 bg-black bg-opacity-50 dark:bg-opacity-70"
            onClick={onClose}
          ></motion.div>

          <motion.div
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all duration-300"
            variants={modalVariants}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {activity ? 'Editar Actividad' : 'Nueva Actividad'}
              </h2>
              <motion.button
                onClick={onClose}
                className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-6 h-6" />
              </motion.button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <Info className="inline-block w-4 h-4 mr-1 text-blue-500" /> Título
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-4 py-2 border ${errors.title ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                  placeholder="Ej: Llamada de seguimiento"
                  required
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-500 flex items-center">
                    <AlertCircle className="w-3 h-3 mr-1" /> {errors.title}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <Info className="inline-block w-4 h-4 mr-1 text-purple-500" /> Tipo
                  </label>
                  <select
                    id="type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    {typeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="customerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <User className="inline-block w-4 h-4 mr-1 text-green-500" /> Cliente
                  </label>
                  <select
                    id="customerId"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className={`w-full px-4 py-2 border ${errors.customerId ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                    required
                  >
                    <option value="">Selecciona un cliente</option>
                    {customers.map(customer => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name} ({customer.company})
                      </option>
                    ))}
                  </select>
                  {errors.customerId && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" /> {errors.customerId}
                    </p>
                  )}
                </div>
              </div>

              {customerId && (
                <div>
                  <label htmlFor="dealId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <Info className="inline-block w-4 h-4 mr-1 text-orange-500" /> Oportunidad (opcional)
                  </label>
                  <select
                    id="dealId"
                    value={dealId}
                    onChange={(e) => setDealId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Sin oportunidad asociada</option>
                    {customerDeals.map(deal => (
                      <option key={deal.id} value={deal.id}>
                        {deal.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <Calendar className="inline-block w-4 h-4 mr-1 text-red-500" /> Fecha
                  </label>
                  <input
                    type="date"
                    id="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={`w-full px-4 py-2 border ${errors.date ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                    required
                  />
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" /> {errors.date}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <Clock className="inline-block w-4 h-4 mr-1 text-cyan-500" /> Hora
                  </label>
                  <input
                    type="time"
                    id="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className={`w-full px-4 py-2 border ${errors.time ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                    required
                  />
                  {errors.time && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" /> {errors.time}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <Clock className="inline-block w-4 h-4 mr-1 text-yellow-500" /> Duración (minutos)
                </label>
                <input
                  type="number"
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className={`w-full px-4 py-2 border ${errors.duration ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                  min="1"
                  placeholder="Ej: 30"
                />
                {errors.duration && (
                  <p className="mt-1 text-sm text-red-500 flex items-center">
                    <AlertCircle className="w-3 h-3 mr-1" /> {errors.duration}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <Info className="inline-block w-4 h-4 mr-1 text-gray-500" /> Notas
                </label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Detalles de la actividad..."
                ></textarea>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="completed"
                  checked={completed}
                  onChange={(e) => setCompleted(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <label htmlFor="completed" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Check className="inline-block w-4 h-4 mr-1 text-green-500" /> Marcar como completada
                </label>
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                className={`w-full px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                whileTap={!isSubmitting ? { scale: 0.98 } : {}}
              >
                {isSubmitting ? 'Guardando...' : (activity ? 'Guardar Cambios' : 'Añadir Actividad')}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ActivityForm;