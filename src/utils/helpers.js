export const generateUniqueId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatDate = (date) => {
  if (!date) return 'No definida';
  
  try {
    return new Intl.DateTimeFormat('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(date));
  } catch (error) {
    console.error("Error formatting date:", error);
    return 'Fecha inválida';
  }
};

export const formatDateTime = (date) => {
  if (!date) return 'No definida';
  
  try {
    return new Intl.DateTimeFormat('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  } catch (error) {
    console.error("Error formatting datetime:", error);
    return 'Fecha inválida';
  }
};

export const getStatusColor = (status) => {
  const colors = {
    active: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-300 dark:border-green-700',
    prospect: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900 dark:text-blue-300 dark:border-blue-700',
    negotiation: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900 dark:text-orange-300 dark:border-orange-700',
    cold: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600',
    closed: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-300 dark:border-red-700'
  };
  return colors[status] || colors.prospect;
};

export const getStageColor = (stage) => {
  const colors = {
    prospecting: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    qualification: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    proposal: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    negotiation: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    closed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    lost: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
  };
  return colors[stage] || colors.prospecting;
};

export const calculateDealMetrics = (deals) => {
  const totalValue = deals.reduce((sum, deal) => sum + deal.value, 0);
  const avgProbability = deals.length > 0 
    ? deals.reduce((sum, deal) => sum + deal.probability, 0) / deals.length 
    : 0;
  const expectedValue = deals.reduce((sum, deal) => sum + (deal.value * deal.probability / 100), 0);
  
  return {
    totalValue,
    avgProbability,
    expectedValue,
    count: deals.length
  };
};

export const getActivityTypeIcon = (type) => {
  return {
    call: 'phone',
    email: 'mail',
    meeting: 'users',
    task: 'clock',
  }[type] || 'calendar';
};

export const getActivityTypeColor = (type) => {
  return {
    call: 'blue',
    email: 'green',
    meeting: 'purple',
    task: 'orange',
  }[type] || 'gray';
};

export const validateEmail = (email) => {
  const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
};

export const validatePhone = (phone) => {
  const re = /^\+?[0-9\s\-()]{7,20}$/;
  return re.test(String(phone));
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const getLocalStorage = (key, defaultValue) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (error) {
    console.error(`Error getting localStorage key "${key}":`, error);
    return defaultValue;
  }
};

export const setLocalStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error setting localStorage key "${key}":`, error);
  }
};