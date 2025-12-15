import React from 'react';
import { AlertTriangle, Calendar, CheckCircle, XCircle, Clock, FileText, User } from 'lucide-react';

const ConditionsList = ({ conditions = [] }) => {
  const getStatusIcon = (status) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'active':
        return <AlertTriangle className="text-red-500" size={18} />;
      case 'recurrence':
        return <Clock className="text-orange-500" size={18} />;
      case 'relapse':
        return <AlertTriangle className="text-orange-500" size={18} />;
      case 'inactive':
      case 'remission':
        return <CheckCircle className="text-green-500" size={18} />;
      case 'resolved':
        return <CheckCircle className="text-blue-500" size={18} />;
      default:
        return <XCircle className="text-gray-500" size={18} />;
    }
  };

  const getSeverityColor = (severity) => {
    const severityLower = severity?.toLowerCase();
    switch (severityLower) {
      case 'severe':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'moderate':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'mild':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case 'active':
      case 'recurrence':
      case 'relapse':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'inactive':
      case 'remission':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'resolved':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  if (conditions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
            <AlertTriangle className="mr-2" size={20} />
            Conditions Médicales
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            0 résultat
          </span>
        </div>
        <div className="text-center py-10">
          <CheckCircle className="mx-auto text-gray-300 dark:text-gray-600 mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400">
            Aucune condition médicale enregistrée
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Le patient ne présente aucune pathologie connue
          </p>
        </div>
      </div>
    );
  }

  // Grouper par statut
  const activeConditions = conditions.filter(c => 
    ['active', 'recurrence', 'relapse'].includes(c.clinicalStatus?.coding?.[0]?.code?.toLowerCase())
  );
  const resolvedConditions = conditions.filter(c => 
    ['resolved', 'inactive', 'remission'].includes(c.clinicalStatus?.coding?.[0]?.code?.toLowerCase())
  );
  const unknownStatus = conditions.filter(c => 
    !['active', 'recurrence', 'relapse', 'resolved', 'inactive', 'remission']
      .includes(c.clinicalStatus?.coding?.[0]?.code?.toLowerCase())
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
          <AlertTriangle className="mr-2" size={20} />
          Conditions Médicales
        </h3>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {conditions.length} condition{conditions.length > 1 ? 's' : ''}
          </span>
          <select className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 dark:bg-gray-700 dark:text-white">
            <option>Tous les statuts</option>
            <option>Actives</option>
            <option>Résolues</option>
            <option>Inactives</option>
          </select>
        </div>
      </div>

      {/* Résumé des statuts */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 dark:text-red-400">Actives</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeConditions.length}</p>
            </div>
            <AlertTriangle className="text-red-500" size={24} />
          </div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Résolues</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{resolvedConditions.length}</p>
            </div>
            <CheckCircle className="text-green-500" size={24} />
          </div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Autres</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{unknownStatus.length}</p>
            </div>
            <XCircle className="text-gray-500" size={24} />
          </div>
        </div>
      </div>

      {/* Conditions actives */}
      {activeConditions.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <AlertTriangle className="mr-2 text-red-500" size={18} />
            Conditions Actives ({activeConditions.length})
          </h4>
          <div className="space-y-4">
            {activeConditions.map((condition, index) => (
              <ConditionCard key={index} condition={condition} />
            ))}
          </div>
        </div>
      )}

      {/* Conditions résolues */}
      {resolvedConditions.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <CheckCircle className="mr-2 text-green-500" size={18} />
            Conditions Résolues ({resolvedConditions.length})
          </h4>
          <div className="space-y-4">
            {resolvedConditions.map((condition, index) => (
              <ConditionCard key={index} condition={condition} />
            ))}
          </div>
        </div>
      )}

      {/* Statut inconnu */}
      {unknownStatus.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <XCircle className="mr-2 text-gray-500" size={18} />
            Statut Inconnu ({unknownStatus.length})
          </h4>
          <div className="space-y-4">
            {unknownStatus.map((condition, index) => (
              <ConditionCard key={index} condition={condition} />
            ))}
          </div>
        </div>
      )}

      {/* Statistiques détaillées */}
      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4">
          Détails des Conditions
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-medium text-gray-600 dark:text-gray-400 mb-2">Par catégorie</h5>
            <div className="space-y-2">
              {Array.from(new Set(conditions.map(c => c.category?.[0]?.coding?.[0]?.display || 'Non catégorisé')))
                .map(category => {
                  const count = conditions.filter(c => 
                    c.category?.[0]?.coding?.[0]?.display === category
                  ).length;
                  return (
                    <div key={category} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{category}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  );
                })}
            </div>
          </div>
          <div>
            <h5 className="font-medium text-gray-600 dark:text-gray-400 mb-2">Par gravité</h5>
            <div className="space-y-2">
              {['Sévère', 'Modérée', 'Légère', 'Inconnue'].map(severity => {
                const count = conditions.filter(c => {
                  const sev = c.severity?.coding?.[0]?.display || 'Inconnue';
                  return sev.toLowerCase().includes(severity.toLowerCase());
                }).length;
                return (
                  <div key={severity} className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{severity}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sous-composant pour afficher une condition
const ConditionCard = ({ condition }) => {
  const name = condition.code?.text || 'Condition non spécifiée';
  const status = condition.clinicalStatus?.coding?.[0]?.code || 'unknown';
  const statusDisplay = condition.clinicalStatus?.coding?.[0]?.display || 'Statut inconnu';
  const severity = condition.severity?.coding?.[0]?.display || 'Gravité non spécifiée';
  const onsetDate = condition.onsetDateTime 
    ? new Date(condition.onsetDateTime).toLocaleDateString('fr-FR')
    : 'Date inconnue';
  const recordedDate = condition.recordedDate 
    ? new Date(condition.recordedDate).toLocaleDateString('fr-FR')
    : 'Non enregistré';
  const category = condition.category?.[0]?.coding?.[0]?.display || 'Non catégorisé';
  const verificationStatus = condition.verificationStatus?.coding?.[0]?.display || 'Non vérifié';

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          {getStatusIcon(status)}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h5 className="font-semibold text-gray-900 dark:text-white">{name}</h5>
              <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(status)}`}>
                {statusDisplay}
              </span>
            </div>
            
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(severity)}`}>
                  {severity}
                </span>
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded">
                  {category}
                </span>
                {verificationStatus !== 'Non vérifié' && (
                  <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 rounded">
                    {verificationStatus}
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Calendar size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Début</p>
                    <p>{onsetDate}</p>
                  </div>
                </div>
                
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <FileText size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Enregistré le</p>
                    <p>{recordedDate}</p>
                  </div>
                </div>
              </div>
              
              {condition.bodySite && condition.bodySite.length > 0 && (
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <User size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Localisation</p>
                    <p>{condition.bodySite.map(site => site.text).join(', ')}</p>
                  </div>
                </div>
              )}
              
              {condition.note && condition.note.length > 0 && (
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Notes: </span>
                    {condition.note[0].text}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConditionsList;