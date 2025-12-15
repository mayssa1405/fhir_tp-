import React from 'react';
import { AlertCircle, RefreshCw, Home, X } from 'lucide-react';

const ErrorMessage = ({ 
  error, 
  onRetry, 
  onClose,
  title = 'Une erreur est survenue',
  variant = 'error' // 'error' | 'warning' | 'info'
}) => {
  if (!error) return null;

  const variantStyles = {
    error: {
      container: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
      title: 'text-red-800 dark:text-red-300',
      message: 'text-red-700 dark:text-red-400',
      icon: 'text-red-500',
      button: 'bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-800 dark:hover:bg-red-700 dark:text-red-300'
    },
    warning: {
      container: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
      title: 'text-yellow-800 dark:text-yellow-300',
      message: 'text-yellow-700 dark:text-yellow-400',
      icon: 'text-yellow-500',
      button: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700 dark:bg-yellow-800 dark:hover:bg-yellow-700 dark:text-yellow-300'
    },
    info: {
      container: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
      title: 'text-blue-800 dark:text-blue-300',
      message: 'text-blue-700 dark:text-blue-400',
      icon: 'text-blue-500',
      button: 'bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-800 dark:hover:bg-blue-700 dark:text-blue-300'
    }
  };

  const styles = variantStyles[variant] || variantStyles.error;

  const getErrorMessage = (err) => {
    if (typeof err === 'string') return err;
    if (err.message) return err.message;
    if (err.response?.data?.message) return err.response.data.message;
    if (err.response?.statusText) return `${err.response.status}: ${err.response.statusText}`;
    return 'Une erreur inattendue est survenue';
  };

  const getErrorDetails = (err) => {
    if (err.response?.data?.details) return err.response.data.details;
    if (err.response?.data?.error) return err.response.data.error;
    if (err.code) return `Code: ${err.code}`;
    return null;
  };

  const errorMessage = getErrorMessage(error);
  const errorDetails = getErrorDetails(error);
  const isNetworkError = error.message?.includes('Network Error') || error.code === 'NETWORK_ERROR';

  return (
    <div className={`rounded-xl border ${styles.container} p-6 relative`}>
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <X size={20} />
        </button>
      )}
      
      <div className="flex items-start space-x-4">
        <div className={`mt-1 ${styles.icon}`}>
          <AlertCircle size={24} />
        </div>
        
        <div className="flex-1">
          <h3 className={`text-lg font-semibold ${styles.title} mb-2`}>
            {title}
          </h3>
          
          <p className={styles.message}>
            {errorMessage}
          </p>
          
          {errorDetails && (
            <div className="mt-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Détails :</p>
              <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                {typeof errorDetails === 'object' 
                  ? JSON.stringify(errorDetails, null, 2) 
                  : errorDetails}
              </pre>
            </div>
          )}
          
          {/* Suggestions selon le type d'erreur */}
          <div className="mt-4">
            {isNetworkError ? (
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Vérifiez votre connexion internet et réessayez.
                </p>
              </div>
            ) : error.response?.status === 404 ? (
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  La ressource demandée n'a pas été trouvée.
                </p>
              </div>
            ) : error.response?.status === 401 ? (
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Vous devez être authentifié pour accéder à cette ressource.
                </p>
              </div>
            ) : null}
          </div>
          
          {/* Actions */}
          <div className="flex flex-wrap gap-3 mt-6">
            {onRetry && (
              <button
                onClick={onRetry}
                className={`inline-flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${styles.button}`}
              >
                <RefreshCw size={16} className="mr-2" />
                Réessayer
              </button>
            )}
            
            <button
              onClick={() => window.location.href = '/'}
              className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 rounded-lg font-medium transition-colors"
            >
              <Home size={16} className="mr-2" />
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Composant pour les erreurs de formulaire
export const FormError = ({ error, fieldName }) => {
  if (!error) return null;

  return (
    <div className="mt-2 flex items-start space-x-2 text-red-600 dark:text-red-400 text-sm">
      <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
      <span>
        {fieldName && <span className="font-medium">{fieldName}: </span>}
        {error}
      </span>
    </div>
  );
};

// Composant pour les erreurs de validation
export const ValidationErrors = ({ errors }) => {
  if (!errors || Object.keys(errors).length === 0) return null;

  return (
    <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div className="flex items-center mb-2">
        <AlertCircle size={18} className="text-red-500 mr-2" />
        <h4 className="font-medium text-red-800 dark:text-red-300">
          Veuillez corriger les erreurs suivantes :
        </h4>
      </div>
      <ul className="list-disc list-inside space-y-1 text-sm text-red-700 dark:text-red-400">
        {Object.entries(errors).map(([field, message]) => (
          <li key={field}>
            <span className="font-medium">{field}:</span> {message}
          </li>
        ))}
      </ul>
    </div>
  );
};

// Composant pour les états vides
export const EmptyState = ({ 
  title = 'Aucune donnée',
  message = 'Aucun élément à afficher pour le moment.',
  icon: Icon = AlertCircle,
  action,
  actionLabel = 'Créer'
}) => {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <Icon size={32} className="text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
        {title}
      </h3>
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
        {message}
      </p>
      {action && (
        <button
          onClick={action}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;