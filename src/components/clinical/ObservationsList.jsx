import React from 'react';
import { Activity, Calendar, Heart, Thermometer, Droplet, TrendingUp, Eye } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ObservationsList = ({ observations = [] }) => {
  const getObservationIcon = (code) => {
    if (!code) return <Activity size={18} />;
    
    const lowerCode = code.toLowerCase();
    if (lowerCode.includes('heart') || lowerCode.includes('cardiac') || lowerCode.includes('pulse')) {
      return <Heart size={18} className="text-red-500" />;
    }
    if (lowerCode.includes('temperature') || lowerCode.includes('temp') || lowerCode.includes('fever')) {
      return <Thermometer size={18} className="text-orange-500" />;
    }
    if (lowerCode.includes('blood') && lowerCode.includes('pressure')) {
      return <TrendingUp size={18} className="text-purple-500" />;
    }
    if (lowerCode.includes('oxygen') || lowerCode.includes('spo2') || lowerCode.includes('saturation')) {
      return <Droplet size={18} className="text-blue-500" />;
    }
    if (lowerCode.includes('respiratory') || lowerCode.includes('breathing') || lowerCode.includes('resp')) {
      return <Activity size={18} className="text-green-500" />;
    }
    return <Eye size={18} className="text-gray-500" />;
  };

  const getStatusColor = (value, referenceRange) => {
    if (!referenceRange || !value) return 'gray';
    
    const { low, high } = referenceRange;
    if (value < low || value > high) return 'red';
    return 'green';
  };

  // Préparer les données pour le graphique (ex: fréquence cardiaque)
  const heartRateData = observations
    .filter(obs => 
      obs.code?.coding?.some(coding => 
        coding.display?.toLowerCase().includes('heart') ||
        coding.code === '8867-4' ||
        (obs.code.text && obs.code.text.toLowerCase().includes('heart'))
      ) &&
      obs.valueQuantity?.value
    )
    .map(obs => ({
      date: obs.effectiveDateTime ? 
        new Date(obs.effectiveDateTime).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }) 
        : 'N/A',
      value: obs.valueQuantity.value,
      unit: obs.valueQuantity.unit || 'bpm'
    }))
    .sort((a, b) => {
      if (a.date === 'N/A' || b.date === 'N/A') return 0;
      return new Date(a.date) - new Date(b.date);
    });

  if (observations.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
            <Activity className="mr-2" size={20} />
            Observations
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            0 résultat
          </span>
        </div>
        <div className="text-center py-10">
          <Activity className="mx-auto text-gray-300 dark:text-gray-600 mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400">
            Aucune observation disponible pour ce patient
          </p>
        </div>
      </div>
    );
  }

  // Grouper les observations par type
  const observationsByType = observations.reduce((acc, obs) => {
    const type = obs.code?.text || 'Autre';
    if (!acc[type]) acc[type] = [];
    acc[type].push(obs);
    return acc;
  }, {});

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
          <Activity className="mr-2" size={20} />
          Observations
        </h3>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {observations.length} résultat{observations.length > 1 ? 's' : ''}
          </span>
          <select className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 dark:bg-gray-700 dark:text-white">
            <option>Tous les types</option>
            <option>Vital signs</option>
            <option>Laboratory</option>
            <option>Imaging</option>
          </select>
        </div>
      </div>

      {/* Graphique des tendances */}
      {heartRateData.length > 1 && (
        <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Heart className="mr-2" size={18} />
            Évolution de la Fréquence Cardiaque
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={heartRateData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9CA3AF"
                  tick={{ fill: '#6B7280' }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  label={{ 
                    value: 'bpm', 
                    angle: -90, 
                    position: 'insideLeft',
                    style: { fill: '#6B7280' }
                  }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1F2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: 'white'
                  }}
                  formatter={(value) => [`${value} bpm`, 'Fréquence cardiaque']}
                  labelStyle={{ color: '#9CA3AF' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#3B82F6' }}
                  activeDot={{ r: 6, fill: '#2563EB' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Liste des observations */}
      <div className="space-y-6">
        {Object.entries(observationsByType).map(([type, typeObservations]) => (
          <div key={type} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <div className="bg-gray-50 dark:bg-gray-900 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-700 dark:text-gray-300">{type}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {typeObservations.length} observation{typeObservations.length > 1 ? 's' : ''}
              </p>
            </div>
            
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {typeObservations.map((obs, index) => {
                const displayName = obs.code?.text || 'Observation';
                const value = obs.valueQuantity 
                  ? `${obs.valueQuantity.value} ${obs.valueQuantity.unit || ''}`
                  : obs.valueString || obs.valueCodeableConcept?.text || 'Non spécifié';
                
                const date = obs.effectiveDateTime 
                  ? new Date(obs.effectiveDateTime).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                  : 'Date inconnue';
                
                const status = obs.status || 'unknown';
                const category = obs.category?.[0]?.coding?.[0]?.display || 'Non catégorisé';

                return (
                  <div key={index} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="mt-1">
                          {getObservationIcon(displayName)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h5 className="font-medium text-gray-900 dark:text-white">
                              {displayName}
                            </h5>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              status === 'final' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : status === 'preliminary'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                            }`}>
                              {status === 'final' ? 'Final' : 
                               status === 'preliminary' ? 'Préliminaire' : 'Inconnu'}
                            </span>
                          </div>
                          
                          <div className="mt-3 flex items-baseline space-x-4">
                            <div>
                              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {value}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Valeur mesurée
                              </p>
                            </div>
                            
                            {obs.referenceRange && obs.referenceRange.length > 0 && (
                              <div className="border-l border-gray-300 dark:border-gray-600 pl-4">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  Plage normale: {obs.referenceRange[0].low?.value || '?'} - {obs.referenceRange[0].high?.value || '?'} {obs.valueQuantity?.unit || ''}
                                </p>
                              </div>
                            )}
                          </div>
                          
                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                              <Calendar size={14} className="mr-1" />
                              {date}
                            </div>
                            
                            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded">
                              {category}
                            </span>
                            
                            {obs.interpretation && obs.interpretation.length > 0 && (
                              <span className={`text-xs px-2 py-1 rounded ${
                                obs.interpretation[0].coding?.[0]?.code === 'H'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                  : obs.interpretation[0].coding?.[0]?.code === 'L'
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                              }`}>
                                {obs.interpretation[0].coding?.[0]?.display || 'Interprétation'}
                              </span>
                            )}
                          </div>
                          
                          {obs.note && obs.note.length > 0 && (
                            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900 rounded">
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                <span className="font-medium">Note: </span>
                                {obs.note[0].text}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Statistiques */}
      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4">
          Statistiques des Observations
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400">Total</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{observations.length}</p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <p className="text-sm text-green-600 dark:text-green-400">Finalisées</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {observations.filter(o => o.status === 'final').length}
            </p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
            <p className="text-sm text-yellow-600 dark:text-yellow-400">Hors norme</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {observations.filter(o => o.interpretation?.[0]?.coding?.[0]?.code === 'H' || o.interpretation?.[0]?.coding?.[0]?.code === 'L').length}
            </p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
            <p className="text-sm text-purple-600 dark:text-purple-400">Dernière mise à jour</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {observations.length > 0 
                ? new Date(observations[0].meta?.lastUpdated || Date.now()).toLocaleDateString('fr-FR')
                : 'N/A'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ObservationsList;