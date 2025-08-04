import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, User, Mail, Lock, Eye, EyeOff, AlertCircle, Trash2, Edit } from 'lucide-react';
import { supabase } from '../utils/supabase'; // Import supabase client
import { validateEmail } from '../utils/helpers'; // Import email validation

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError('');
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error("Error fetching users:", error);
        setError("No se pudieron cargar los usuarios.");
      } else {
        setUsers(data);
      }
      setLoading(false);
    };

    fetchUsers();
  }, []);

  const validateForm = async () => {
    setError('');
    if (!username.trim()) {
      setError('El nombre de usuario es obligatorio.');
      return false;
    }
    if (!email.trim() || !validateEmail(email)) { // Use validateEmail helper
      setError('El email es inválido.');
      return false;
    }
    if (!password.trim() && !editingUser) {
      setError('La contraseña es obligatoria.');
      return false;
    }
    if (username.trim().length < 3) {
      setError('El nombre de usuario debe tener al menos 3 caracteres.');
      return false;
    }
    if (password.trim().length < 6 && !editingUser) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return false;
    }
    
    // Check for duplicate username/email in DB
    const { data: existingUsername, error: usernameError } = await supabase
      .from('users')
      .select('id')
      .eq('username', username.trim())
      .neq('id', editingUser ? editingUser.id : null);
    if (existingUsername && existingUsername.length > 0) {
      setError('Este nombre de usuario ya existe.');
      return false;
    }

    const { data: existingEmail, error: emailError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.trim())
      .neq('id', editingUser ? editingUser.id : null);
    if (existingEmail && existingEmail.length > 0) {
      setError('Este email ya está registrado.');
      return false;
    }

    return true;
  };

  const handleAddOrUpdateUser = async (e) => {
    e.preventDefault();
    if (!await validateForm()) { // Await validation
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      if (editingUser) {
        // Update existing user
        const updateData = {
          username: username.trim(),
          email: email.trim(),
        };
        if (password.trim()) {
          updateData.password_hash = password.trim(); // In a real app, hash this!
        }

        const { data, error } = await supabase
          .from('users')
          .update(updateData)
          .eq('id', editingUser.id)
          .select();
        
        if (error) throw error;
        setUsers(prevUsers => prevUsers.map(u => u.id === editingUser.id ? data[0] : u));
        alert(`Usuario "${username}" actualizado con éxito.`);
      } else {
        // Add new user
        // First, create user in Supabase Auth (if you want them to login via Supabase Auth)
        // For this demo, we're just adding to our 'users' table directly.
        // In a real app, you'd use supabase.auth.signUp or supabase.auth.admin.createUser
        // and then store relevant user_metadata in your 'users' table.
        
        const { data, error } = await supabase
          .from('users')
          .insert({
            username: username.trim(),
            email: email.trim(),
            password_hash: password.trim(), // NOT SECURE FOR PRODUCTION! Use hashing.
          })
          .select();
        
        if (error) throw error;
        setUsers(prevUsers => [...prevUsers, data[0]]);
        alert(`Usuario "${username}" creado con éxito.`);
      }
      resetForm();
    } catch (err) {
      console.error("Error saving user:", err);
      setError(`Error al guardar el usuario: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    setUsername(user.username);
    setEmail(user.email);
    setPassword('');
    setError('');
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario? Esta acción es irreversible.')) {
      setLoading(true);
      setError('');
      try {
        const { error } = await supabase
          .from('users')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        setUsers(prevUsers => prevUsers.filter(user => user.id !== id));
        alert('Usuario eliminado con éxito.');
        if (editingUser && editingUser.id === id) {
          resetForm();
        }
      } catch (err) {
        console.error("Error deleting user:", err);
        setError(`Error al eliminar el usuario: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const resetForm = () => {
    setEditingUser(null);
    setUsername('');
    setEmail('');
    setPassword('');
    setError('');
    setShowPassword(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Gestión de Usuarios</h1>
      <p className="text-gray-600 dark:text-gray-300">Crea y administra los usuarios que pueden acceder al CRM.</p>

      {/* User Form */}
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          {editingUser ? 'Editar Usuario' : 'Añadir Nuevo Usuario'}
        </h2>
        <form onSubmit={handleAddOrUpdateUser} className="space-y-4">
          <AnimatePresence>
            {error && (
              <motion.div 
                className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl flex items-center"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <User className="inline-block w-4 h-4 mr-1 text-blue-500" /> Nombre de Usuario
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Nombre de usuario único"
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <Mail className="inline-block w-4 h-4 mr-1 text-green-500" /> Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="email@ejemplo.com"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <Lock className="inline-block w-4 h-4 mr-1 text-purple-500" /> Contraseña {editingUser && "(dejar en blanco para no cambiar)"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder={editingUser ? "" : "Contraseña (mín. 6 caracteres)"}
                required={!editingUser}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          <div className="flex gap-4">
            <motion.button
              type="submit"
              disabled={isSubmitting}
              className={`flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              whileHover={!isSubmitting ? { scale: 1.02 } : {}}
              whileTap={!isSubmitting ? { scale: 0.98 } : {}}
            >
              {isSubmitting ? 'Guardando...' : (editingUser ? 'Guardar Cambios' : 'Añadir Usuario')}
            </motion.button>
            {editingUser && (
              <motion.button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancelar
              </motion.button>
            )}
          </div>
        </form>
      </motion.div>

      {/* User List */}
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Usuarios Existentes</h2>
        {users.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No hay usuarios registrados.</p>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {users.map(user => (
                <motion.div
                  key={user.id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl shadow-sm"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{user.username}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{user.email}</p>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      onClick={() => handleEditClick(user)}
                      className="p-2 rounded-full text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Edit className="w-5 h-5" />
                    </motion.button>
                    <motion.button
                      onClick={() => handleDeleteUser(user.id)}
                      className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Trash2 className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default UserManagement;