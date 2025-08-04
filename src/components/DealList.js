import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Filter, 
  Target, 
  Calendar,
  TrendingUp,
  User,
  DollarSign,
  Trash2 // Import Trash2 icon
} from 'lucide-react';
import { supabase } from '../utils/supabase';
import { formatCurrency, formatDate, getStageColor } from '../utils/helpers';
import DealForm from './DealForm';

const DealList = () => {
  const [deals, setDeals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data: dealsData, error: dealsError } = await supabase
          .from('deals')
          .select('*')
          .order('created_at', { ascending: false });
        if (dealsError) throw dealsError;
        setDeals(dealsData);

        const { data: customersData, error: customersError } = await supabase
          .from('customers')
          .select('id, name, company');
        if (customersError) throw customersError;
        setCustomers(customersData);

      } catch (err) {
        console.error("Error fetching deals data:", err);
        setError("No se pudieron cargar las oportunidades.");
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

  const filteredDeals = deals.filter(deal => {
    const customerName = getCustomerName(deal.customer_id);
    const matchesSearch = deal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = stageFilter === 'all' || deal.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  const stageOptions = [
    { value: 'all', label: 'Todas las etapas' },
    { value: 'prospecting', label: 'Prospección' },
    { value: 'qualification', label: 'Calificación' },
    { value: 'proposal', label: 'Propuesta' },
    { value: 'negotiation', label: 'Negociación' },
    { value: 'closed', label: 'Cerrada' },
    { value: 'lost', label: 'Perdida' }
  ];

  const totalValue = filteredDeals.reduce((sum, deal) => sum + deal.value, 0);
  const avgProbability = filteredDeals.length > 0 
    ? filteredDeals.reduce((sum, deal) => sum + deal.probability, 0) / filteredDeals.length 
    : 0;

  const handleAddDealClick = () => {
    setEditingDeal(null);
    setIsFormOpen(true);
  };

  const handleSaveDeal = async (dealData, id = null) => {
    setLoading(true);
    setError(null);
    try {
      if (id) {
        const { data, error } = await supabase
          .from('deals')
          .update(dealData)
          .eq('id', id)
          .select();
        
        if (error) throw error;
        setDeals(prev => prev.map(d => d.id === id ? data[0] : d));
        alert(`¡Oportunidad "${dealData.title}" actualizada con éxito!`);
      } else {
        const { data, error } = await supabase
          .from('deals')
          .insert(dealData)
          .select();
        
        if (error) throw error;
        setDeals(prev => [data[0], ...prev]);
        alert(`¡Nueva oportunidad "${dealData.title}" añadida!`);
      }
    } catch (err) {
      console.error("Error saving deal:", err);
      setError("Error al guardar la oportunidad.");
    } finally {
      setLoading(false);
      setIsFormOpen(false);
    }
  };

  const handleEditDeal = (deal) => {
    setEditingDeal(deal);
    setIsFormOpen(true);
  };

  const handleDeleteDeal = async (id, title) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar la oportunidad "${title}"? Esta acción es irreversible.`)) {
      setLoading(true);
      setError(null);
      try {
        const { error } = await supabase
          .from('deals')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        setDeals(prev => prev.filter(d => d.id !== id));
        alert(`Oportunidad "${title}" eliminada con éxito.`);
      } catch (err) {
        console.error("Error deleting deal:", err);
        setError("Error al eliminar la oportunidad.");
      } finally {
        setLoading(false);
      }
    }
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
      {/* Header */}
      <motion.div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Oportunidades</h1>
          <p className="text-gray-600 dark:text-gray-300">Gestiona tu pipeline de ventas</p>
        </div>
        
        <motion.button
          onClick={handleAddDealClick}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="w-5 h-5" />
          Nueva Oportunidad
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
              <Target className="w-6 h-6 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Total Oportunidades</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredDeals.length}</p>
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
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-xl">
              <DollarSign className="w-6 h-6 text-green-600 dark:text-green-300" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Valor Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalValue)}</p>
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
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-xl">
              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Probabilidad Promedio</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{Math.round(avgProbability)}%</p>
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
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar oportunidades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            >
              {stageOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Deals List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredDeals.map((deal, index) => (
            <motion.div
              key={deal.id}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -2 }}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 cursor-pointer" onClick={() => handleEditDeal(deal)}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {deal.title}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <User className="w-4 h-4" />
                        <span>{getCustomerName(deal.customer_id)}</span>
                      </div>
                    </div>
                    
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStageColor(deal.stage)}`}>
                      {deal.stage}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">{deal.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Cierre: {formatDate(deal.expected_close_date)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      <span>{deal.probability}% probabilidad</span>
                    </div>
                  </div>
                </div>
                
                <div className="lg:text-right flex flex-col items-end gap-2">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    {formatCurrency(deal.value)}
                  </p>
                  <div className="w-full lg:w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${deal.probability}%` }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{deal.probability}% completado</p>
                  <motion.button
                    onClick={(e) => { e.stopPropagation(); handleDeleteDeal(deal.id, deal.title); }}
                    className="p-1 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredDeals.length === 0 && (
        <motion.div
          className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="w-12 h-12 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No se encontraron oportunidades</h3>
          <p className="text-gray-500 dark:text-gray-400">Intenta añadir una nueva, ¡el éxito te espera!</p>
        </motion.div>
      )}

      <DealForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSave={handleSaveDeal}
        deal={editingDeal}
      />
    </div>
  );
};

export default DealList;