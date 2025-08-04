import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, PieChart, LineChart } from 'lucide-react';

const Reports = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reportes</h1>
      <p className="text-gray-600 dark:text-gray-300">Análisis y métricas de tu CRM.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <BarChart3 className="w-6 h-6 text-blue-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Rendimiento de Ventas</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300">Visualiza el progreso de tus ventas a lo largo del tiempo.</p>
          <div className="mt-4 text-center text-gray-400 dark:text-gray-500">
            <BarChart3 className="w-16 h-16 mx-auto" />
            <p>Gráfico de barras aquí</p>
          </div>
        </motion.div>

        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <PieChart className="w-6 h-6 text-green-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Distribución de Clientes</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300">Conoce la segmentación de tus clientes por diferentes criterios.</p>
          <div className="mt-4 text-center text-gray-400 dark:text-gray-500">
            <PieChart className="w-16 h-16 mx-auto" />
            <p>Gráfico circular aquí</p>
          </div>
        </motion.div>

        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <LineChart className="w-6 h-6 text-purple-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Actividad del Equipo</h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300">Monitorea la productividad de tu equipo comercial.</p>
          <div className="mt-4 text-center text-gray-400 dark:text-gray-500">
            <LineChart className="w-16 h-16 mx-auto" />
            <p>Gráfico de líneas aquí</p>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">¡Más reportes en camino!</h3>
        <p className="text-gray-500 dark:text-gray-400">Estamos trabajando para traerte análisis aún más profundos.</p>
      </motion.div>
    </motion.div>
  );
};

export default Reports;