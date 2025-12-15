import React from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Activity, Heart, Thermometer, Droplet } from 'lucide-react';

const ClinicalCharts = ({ observations = [], conditions = [], allergies = [], encounters = [] }) => {
  // Préparer les données pour les graphiques d'observations
  const prepareObservationData = () => {
    const vitalSigns = observations.filter(obs => 
      obs.category?.[0]?.coding?.[0]?.code === 'vital-signs'
    );
    
    // Données pour la fréquence cardiaque
    const heartRateData = vitalSigns
      .filter(obs => 
        obs.code?.coding?.some(coding => 
          coding.display?.toLowerCase().includes('heart') ||
          coding.code === '8867-4'
        )
      )
      .map(obs => ({
        date: obs.effectiveDateTime ? 
          new Date(obs.effectiveDateTime).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }) 
          : 'N/A',
        value: obs.valueQuantity?.value || 0,
        type: 'Fréquence cardiaque'
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // Données pour la température
    const temperatureData = vitalSigns
      .filter(obs => 
        obs.code?.coding?.some(coding => 
          coding.display?.toLowerCase().includes('temperature') ||
          coding.code === '8310-5'
        )
      )
      .map(obs => ({
        date: obs.effectiveDateTime ? 
          new Date(obs.effectiveDateTime).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }) 
          : 'N/A',
        value: obs.valueQuantity?.value || 0,
        type: 'Température'
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return { heartRateData, temperatureData };
  };

  // Données pour le graphique des conditions
  const prepareConditionData = () => {
    const statusCount = conditions.reduce((acc, condition) => {
      const status = condition.clinicalStatus?.coding?.[0]?.code || 'unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(statusCount).map(([status, count]) => ({
      name: status === 'active' ? 'Active' : 
            status === 'resolved' ? 'Résolue' : 
            status === 'inactive' ? 'Inactive' : 'Autre',
      value: count
    }));
  };

  // Données pour le graphique des allergies
  const prepareAllergyData = () => {
    const severityCount = allergies.reduce((acc, allergy) => {
      const severity = allergy.criticality || 'unknown';
      acc[severity] = (acc[severity] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(severityCount).map(([severity, count]) => ({
      name: severity === 'high' ? 'Haute' : 
            severity === 'medium' ? 'Moyenne' : 
            severity === 'low' ? 'Basse' : 'Inconnue',
      value: count
    }));
  };

  // Données pour le graphique des visites
  const prepareEncounterData = () => {
    const monthlyData = encounters.reduce((acc, encounter) => {
      if (!encounter.period?.start) return acc;
      
      const date = new Date(encounter.period.start);
      const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
      
      if (!acc[monthYear]) {
        acc[monthYear] = { month: monthYear, count: 0 };
      }
      acc[monthYear].count++;
      return acc;
    }, {});

    return Object.values(monthlyData).sort((a, b) => {
      const [monthA, yearA] = a.month.split('/').map(Number);
      const [monthB, yearB] = b.month.split('/').map(Number);
      return yearA - yearB || monthA - monthB;
    });
  };

  const { heartRateData, temperatureData } = prepareObservationData();
  const conditionData = prepareConditionData();
  const allergyData = prepareAllergyData();
  const encounterData = prepareEncounterData();

  // Couleurs pour les graphiques
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  const SEVERITY_COLORS = {
    'Haute': '#FF6B6B',
    'Moyenne': '#FFA726',
    'Basse': '#4ECDC4',
    'Inconnue': '#95A5A6'
  };

  const STATUS_COLORS = {
    'Active': '#FF6B6B',
    'Résolue': '#4ECDC4',
    'Inactive': '#95A5A6',
    'Autre': '#FFA726'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
          <TrendingUp className="mr-3" size={24} />
          Tableaux de Bord Cliniques
        </h3>
        <div className="flex space-x-2">
          <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            7 jours
          </button>
          <button className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
            30 jours
          </button>
          <button className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
            Tout
          </button>
        </div>
      </div>

      {/* Section 1: Signes vitaux */}
      <div className="mb-12">
        <div className="flex items-center mb-6">
          <Activity className="text-blue-500 mr-3" size={24} />
          <h4 className="text-xl font-semibold text-gray-800 dark:text-white">Signes Vitaux</h4>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Graphique fréquence cardiaque */}
          {heartRateData.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl">
              <div className="flex items-center mb-6">
                <Heart className="text-red-500 mr-2" size={20} />
                <h5 className="font-medium text-gray-700 dark:text-gray-300">Fréquence Cardiaque</h5>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={heartRateData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9CA3AF"
                      tick={{ fontSize: 12 }}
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
                        borderRadius: '8px'
                      }}
                      formatter={(value) => [`${value} bpm`, 'Fréquence']}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#EF4444" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                      name="Fréquence cardiaque"
                    />
                    {/* Ligne de référence pour fréquence normale (60-100 bpm) */}
                    <Line 
                      type="monotone" 
                      dataKey={() => 60}
                      stroke="#10B981"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                      name="Min normal"
                    />
                    <Line 
                      type="monotone" 
                      dataKey={() => 100}
                      stroke="#10B981"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                      name="Max normal"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                <p>Plage normale: 60-100 bpm</p>
                <p className="mt-1">Dernière mesure: {heartRateData[heartRateData.length - 1]?.value || 'N/A'} bpm</p>
              </div>
            </div>
          )}

          {/* Graphique température */}
          {temperatureData.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl">
              <div className="flex items-center mb-6">
                <Thermometer className="text-orange-500 mr-2" size={20} />
                <h5 className="font-medium text-gray-700 dark:text-gray-300">Température Corporelle</h5>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={temperatureData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9CA3AF"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      stroke="#9CA3AF"
                      label={{ 
                        value: '°C', 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { fill: '#6B7280' }
                      }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                      formatter={(value) => [`${value} °C`, 'Température']}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#F97316" 
                      fill="#F97316"
                      fillOpacity={0.3}
                      strokeWidth={2}
                      name="Température"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                <p>Plage normale: 36.1-37.2 °C</p>
                <p className="mt-1">Dernière mesure: {temperatureData[temperatureData.length - 1]?.value || 'N/A'} °C</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Conditions et Allergies */}
      <div className="mb-12">
        <div className="flex items-center mb-6">
          <Activity className="text-purple-500 mr-3" size={24} />
          <h4 className="text-xl font-semibold text-gray-800 dark:text-white">Statut de Santé</h4>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Graphique des conditions */}
          {conditionData.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl">
              <h5 className="font-medium text-gray-700 dark:text-gray-300 mb-6">Répartition des Conditions</h5>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={conditionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {conditionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                      formatter={(value) => [value, 'Nombre']}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {conditionData.map((item, index) => (
                  <div key={index} className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full mr-2"
                      style={{ backgroundColor: STATUS_COLORS[item.name] || COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Graphique des allergies */}
          {allergyData.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl">
              <h5 className="font-medium text-gray-700 dark:text-gray-300 mb-6">Gravité des Allergies</h5>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={allergyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#9CA3AF"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      stroke="#9CA3AF"
                      label={{ 
                        value: 'Nombre', 
                        angle: -90, 
                        position: 'insideLeft',
                        style: { fill: '#6B7280' }
                      }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151',
                        borderRadius: '8px'
                      }}
                      formatter={(value) => [value, 'Allergies']}
                    />
                    <Legend />
                    <Bar 
                      dataKey="value" 
                      name="Nombre d'allergies"
                    >
                      {allergyData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={SEVERITY_COLORS[entry.name] || COLORS[index % COLORS.length]} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4">
                {allergyData.some(item => item.name === 'Haute') && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="text-sm text-red-600 dark:text-red-400">
                      ⚠️ {allergyData.find(item => item.name === 'Haute')?.value || 0} allergie(s) de haute gravité détectée(s)
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Fréquence des visites */}
      {encounterData.length > 0 && (
        <div>
          <div className="flex items-center mb-6">
            <Activity className="text-green-500 mr-3" size={24} />
            <h4 className="text-xl font-semibold text-gray-800 dark:text-white">Fréquence des Visites</h4>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={encounterData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="month" 
                    stroke="#9CA3AF"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    stroke="#9CA3AF"
                    label={{ 
                      value: 'Nombre de visites', 
                      angle: -90, 
                      position: 'insideLeft',
                      style: { fill: '#6B7280' }
                    }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                    formatter={(value) => [value, 'Visites']}
                  />
                  <Legend />
                  <Bar 
                    dataKey="count" 
                    name="Visites médicales"
                    fill="#10B981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{encounters.length}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total visites</p>
              </div>
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {encounterData.reduce((sum, item) => sum + item.count, 0) / encounterData.length || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Moyenne/mois</p>
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.max(...encounterData.map(item => item.count)) || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Max/mois</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aucune donnée */}
      {observations.length === 0 && conditions.length === 0 && allergies.length === 0 && encounters.length === 0 && (
        <div className="text-center py-12">
          <TrendingUp className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={64} />
          <p className="text-gray-500 dark:text-gray-400 text-lg mb-2">Aucune donnée disponible</p>
          <p className="text-gray-400 dark:text-gray-500">
            Les graphiques s'afficheront lorsque des données cliniques seront chargées
          </p>
        </div>
      )}
    </div>
  );
};

export default ClinicalCharts;