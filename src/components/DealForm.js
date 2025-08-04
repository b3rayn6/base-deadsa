import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Target, DollarSign, Info, Calendar, TrendingUp, User, History } from 'lucide-react';
import { supabase } from '../utils/supabase'; // Import supabase client

const DealForm = ({ isOpen, onClose, onSave, deal = null }) => {
  const [title, setTitle] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState('prospecting');
  const [probability, setProbability] = useState(50);
  const [expectedCloseDate, setExpectedCloseDate] = useState('');
  const [description, setDescription] = useState('');
  const [changeLog, setChangeLog] = useState('');
  const [customers, setCustomers] = useState([]); // State to store customers for dropdown

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCustomers = async () => {
      const { data, error } = await supabase.from('customers').select('id, name, company');
      if (error) {
        console.error("Error fetching customers for deal form:", error);
      } else {
        setCustomers(data);
      }
    };
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (deal) {
      setTitle(deal.title || '');
      setCustomerId(deal.customer_id || ''); // Use customer_id from DB
      setValue(deal.value ? deal.value.toString() : '');
      setStage(deal.stage || 'prospecting');
      setProbability(deal.probability || 50);
      setExpectedCloseDate(deal.expected_close_date ? new Date(deal.expected_close_date).toISOString().split('T')[0] : ''); // Use expected_close_date
      setDescription(deal.description || '');
      setChangeLog(deal.change_log || ''); // Use change_log
    } else {
      setTitle('');
      setCustomerId('');
      setValue('');
      setStage('prospecting');
      setProbability(50);
      setExpectedCloseDate('');
      setDescription('');
      setChangeLog('');
    }
    setErrors({});
    setIsSubmitting(false);
  }, [deal, isOpen]);

  const validateForm = () => {
    const newErrors = {};
    if (!title.trim()) newErrors.title = 'El título es obligatorio';
    if (!customerId) newErrors.customerId = 'Selecciona un cliente';
    if (!value || isNaN(parseFloat(value)) || parseFloat(value) <= 0) {
      newErrors.value = 'El valor debe ser un número positivo';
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
    
    const dealData = {
      title,
      customer_id: customerId, // Use customer_id for DB
      value: parseFloat(value),
      stage,
      probability: parseInt(probability),
      expected_close_date: expectedCloseDate ? `${expectedCloseDate}T00:00:00Z` : null, // Format for Supabase
      description,
      change_log: changeLog, // Use change_log
    };
    onSave(dealData, deal ? deal.id : null); // Pass ID if editing
    onClose();
  };

  const stageOptions = [
    { value: 'prospecting', label: 'Prospección' },
    { value: 'qualification', label: 'Calificación' },
    { value: 'proposal', label: 'Propuesta' },
    { value: 'negotiation', label: 'Negociación' },
    { value: 'closed', label: 'Cerrada' },
    { value: 'lost', label: 'Perdida' },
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
                {deal ? 'Editar Oportunidad' : 'Nueva Oportunidad'}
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
                  <Target className="inline-block w-4 h-4 mr-1 text-blue-500" /> Título
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-4 py-2 border ${errors.title ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                  placeholder="Ej: Proyecto X para Cliente Y"
                  required
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-500 flex items-center">
                    <AlertCircle className="w-3 h-3 mr-1" /> {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="customerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <User className="inline-block w-4 h-4 mr-1 text-purple-500" /> Cliente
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="value" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <DollarSign className="inline-block w-4 h-4 mr-1 text-green-500" /> Valor
                  </label>
                  <input
                    type="number"
                    id="value"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className={`w-full px-4 py-2 border ${errors.value ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                    placeholder="Ej: 10000"
                    required
                  />
                  {errors.value && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" /> {errors.value}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="stage" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <Info className="inline-block w-4 h-4 mr-1 text-cyan-500" /> Etapa
                  </label>
                  <select
                    id="stage"
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    {stageOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="probability" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <TrendingUp className="inline-block w-4 h-4 mr-1 text-orange-500" /> Probabilidad (%)
                  </label>
                  <input
                    type="range"
                    id="probability"
                    min="0"
                    max="100"
                    step="5"
                    value={probability}
                    onChange={(e) => setProbability(e.target.value)}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-300">{probability}%</span>
                </div>
                <div>
                  <label htmlFor="expectedCloseDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    <Calendar className="inline-block w-4 h-4 mr-1 text-red-500" /> Fecha de Cierre Esperada
                  </label>
                  <input
                    type="date"
                    id="expectedCloseDate"
                    value={expectedCloseDate}
                    onChange={(e) => setExpectedCloseDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <Info className="inline-block w-4 h-4 mr-1 text-gray-500" /> Descripción
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Detalles de la oportunidad..."
                ></textarea>
              </div>

              <div>
                <label htmlFor="changeLog" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <History className="inline-block w-4 h-4 mr-1 text-gray-500" /> Historial de Cambios
                </label>
                <textarea
                  id="changeLog"
                  value={changeLog}
                  onChange={(e) => setChangeLog(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Registra aquí los cambios importantes (ej: '2024-01-20: Etapa cambiada a Propuesta')..."
                ></textarea>
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                className={`w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                whileTap={!isSubmitting ? { scale: 0.98 } : {}}
              >
                {isSubmitting ? 'Guardando...' : (deal ? 'Guardar Cambios' : 'Añadir Oportunidad')}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DealForm;