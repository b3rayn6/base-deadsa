import React from 'react';
import { motion } from 'framer-motion';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Target, 
  Calendar, 
  BarChart3, 
  Settings,
  LogOut,
  UserPlus // Added for User Management link
} from 'lucide-react';

const Layout = ({ onLogout }) => {
  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Clientes', href: '/customers', icon: Users },
    { name: 'Oportunidades', href: '/deals', icon: Target },
    { name: 'Actividades', href: '/activities', icon: Calendar },
    { name: 'Reportes', href: '/reports', icon: BarChart3 },
    { name: 'Gestión Usuarios', href: '/users', icon: UserPlus }, // New link for User Management
    { name: 'Configuración', href: '/settings', icon: Settings }
  ];

  const handleLogoutClick = () => {
    if (window.confirm('¿Estás seguro de que quieres cerrar sesión? ¡Tu productividad te extrañará!')) {
      onLogout();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="flex">
        {/* Sidebar */}
        <motion.div 
          className="w-64 bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700 transition-colors duration-300 flex flex-col"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="p-6">
            <motion.div 
              className="flex items-center gap-3"
              whileHover={{ scale: 1.05 }}
            >
              <div className="p-2 rounded-xl">
                <img src="https://4tsix0yujj.ufs.sh/f/2vMRHqOYUHc09yLcbrT8xb3WM2EovYqBk0PZh6iezOHjnwfQ" alt="CRM Logo" className="w-10 h-10" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">CRM</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Gestión Profesional</p>
              </div>
            </motion.div>
          </div>

          <nav className="px-4 pb-6 flex-1">
            <ul className="space-y-2">
              {navigation.map((item, index) => (
                <motion.li 
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg dark:from-blue-700 dark:to-purple-800'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white'
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </nav>

          {/* Logout Button */}
          <div className="px-4 pb-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <motion.button
              onClick={handleLogoutClick}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium text-gray-600 hover:bg-red-100 hover:text-red-700 dark:text-gray-300 dark:hover:bg-red-900 dark:hover:text-red-300 transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <LogOut className="w-5 h-5" />
              Cerrar Sesión
            </motion.button>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex-1">
          <motion.main 
            className="p-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Outlet />
          </motion.main>
        </div>
      </div>
    </div>
  );
};

export default Layout;