import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Target, 
  TrendingUp, 
  Calendar,
  DollarSign,
  Phone,
  Mail,
  Clock
} from 'lucide-react';
import { supabase } from '../utils/supabase';
import { formatCurrency, calculateDealMetrics, getStatusColor } from '../utils/helpers';

const Dashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [deals, setDeals] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data: customersData, error: customersError } = await supabase
          .from('customers')
          .select('*');
        if (customersError) throw customersError;
        setCustomers(customersData);

        const { data: dealsData, error: dealsError } = await supabase
          .from('deals')
          .select('*');
        if (dealsError) throw dealsError;
        setDeals(dealsData);

        const { data: activitiesData, error: activitiesError } = await supabase
          .from('activities')
          .select('*');
        if (activitiesError) throw activitiesError;
        setActivities(activitiesData);

      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("No se pudieron cargar los datos del dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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

  const dealMetrics = calculateDealMetrics(deals);
  const activeCustomers = customers.filter(c => c.status === 'active').length;
  const todayActivities = activities.filter(a => {
    const today = new Date();
    const activityDate = new Date(a.activity_date); // Use activity_date from DB
    return activityDate.toDateString() === today.toDateString();
  });

  const stats = [
    {
      name: 'Clientes Activos',
      value: activeCustomers,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      change: '+12%' // Placeholder
    },
    {
      name: 'Oportunidades',
      value: deals.length,
      icon: Target,
      color: 'from-green-500 to-green-600',
      change: '+8%' // Placeholder
    },
    {
      name: 'Valor Pipeline',
      value: formatCurrency(dealMetrics.totalValue),
      icon: DollarSign,
      color: 'from-purple-500 to-purple-600',
      change: '+23%' // Placeholder
    },
    {
      name: 'Actividades Hoy',
      value: todayActivities.length,
      icon: Calendar,
      color: 'from-orange-500 to-orange-600',
      change: '+5%' // Placeholder
    }
  ];

  const recentDeals = deals.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
  const upcomingActivities = activities
    .filter(a => !a.completed && new Date(a.activity_date) >= new Date())
    .sort((a, b) => new Date(a.activity_date) - new Date(b.activity_date))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-300">Resumen de tu actividad comercial</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -5, shadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                <p className="text-sm text-green-600 dark:text-green-300 font-medium mt-1">{stat.change}</p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color}`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Deals */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <Target className="w-5 h-5 text-purple-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Oportunidades Recientes</h2>
          </div>
          
          <div className="space-y-4">
            {recentDeals.map((deal, index) => (
              <motion.div
                key={deal.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 dark:text-white">{deal.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{formatCurrency(deal.value)}</p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(deal.stage)}`}>
                    {deal.stage}
                  </span>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{deal.probability}%</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Upcoming Activities */}
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-6">
            <Clock className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Próximas Actividades</h2>
          </div>
          
          <div className="space-y-4">
            {upcomingActivities.map((activity, index) => {
              const IconComponent = activity.type === 'call' ? Phone : 
                                   activity.type === 'email' ? Mail : Calendar;
              
              return (
                <motion.div
                  key={activity.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <IconComponent className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">{activity.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(activity.activity_date).toLocaleDateString('es-ES', { // Use activity_date
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;