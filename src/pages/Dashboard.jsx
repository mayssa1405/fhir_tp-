import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fhirService, fhirHelpers } from '../services/fhirService';
import PatientCard from '../components/patient/PatientCard';
import PatientSearch from '../components/patient/PatientSearch';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  Users, Activity, AlertTriangle, Stethoscope, 
  Heart, Thermometer, TrendingUp, Calendar,
  Search, BarChart3, Plus, RefreshCw
} from 'lucide-react';

export default function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    male: 0,
    female: 0,
    recentObservations: 0
  });
  const [recentObservations, setRecentObservations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Charger les derniers patients
      const patientsResult = await fhirService.searchPatients({
        _count: 8,
        _sort: '-_lastUpdated'
      });
      
      const patientsList = patientsResult.entry?.map(entry => entry.resource) || [];
      setPatients(patientsList);

      // Calculer les statistiques
      const activeCount = patientsList.filter(p => p.active === true).length;
      const maleCount = patientsList.filter(p => p.gender === 'male').length;
      const femaleCount = patientsList.filter(p => p.gender === 'female').length;

      // Charger quelques observations récentes
      let observationsCount = 0;
      let recentObs = [];
      
      if (patientsList.length > 0) {
        try {
          // Prendre le premier patient pour exemple
          const obsResult = await fhirService.getObservations(patientsList[0].id, {
            _count: 3,
            _sort: '-date'
          });
          recentObs = obsResult.entry?.map(entry => entry.resource) || [];
          observationsCount = recentObs.length;
        } catch (obsError) {
          console.log("Pas d'observations disponibles");
        }
      }

      setRecentObservations(recentObs);
      setStats({
        total: patientsList.length,
        active: activeCount,
        male: maleCount,
        female: femaleCount,
        recentObservations: observationsCount
      });

    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientClick = (patient) => {
    if (patient.id) {
      navigate(`/patient/${patient.id}`);
    }
  };

  const handleSearch = async (searchParams) => {
    navigate('/search', { state: { searchParams } });
  };

  const getHealthIndicator = (patient) => {
    // Logique simplifiée pour l'indicateur de santé
    if (!patient) return 'gray';
    
    // Basé sur l'âge et le statut
    const age = fhirHelpers.calculateAge(patient.birthDate);
    if (age && age > 60) return 'yellow';
    if (patient.active === false) return 'red';
    return 'green';
  };

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto p-8">
        <LoadingSpinner message="Chargement du tableau de bord..." />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6">
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
              Tableau de Bord Médical
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Vue d'ensemble des patients et données cliniques
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => navigate('/search')}
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              <Search size={18} className="mr-2" />
              Rechercher un patient
            </button>
            <button 
              onClick={loadDashboardData}
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium"
            >
              <RefreshCw size={18} className="mr-2" />
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Patients totaux</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Users className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
              {stats.active} patients actifs
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Répartition</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                {stats.male}H / {stats.female}F
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Activity className="text-green-600 dark:text-green-400" size={24} />
            </div>
          </div>
          <div className="mt-4 flex space-x-2">
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full"
                style={{ width: `${stats.total > 0 ? (stats.male / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className="bg-pink-500 h-2 rounded-full"
                style={{ width: `${stats.total > 0 ? (stats.female / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Observations récentes</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                {stats.recentObservations}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <TrendingUp className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Dernières 24h
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Actions</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                Rapid
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <Stethoscope className="text-orange-600 dark:text-orange-400" size={24} />
            </div>
          </div>
          <div className="mt-4">
            <button 
              onClick={() => navigate('/analytics')}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Voir les analyses →
            </button>
          </div>
        </div>
      </div>

      {/* Recherche rapide */}
      <div className="mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Recherche Rapide
          </h2>
          <PatientSearch 
            onSearch={handleSearch}
            compact={true}
          />
        </div>
      </div>

      {/* Derniers patients */}
      <div className="mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                Derniers patients
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Patients récemment consultés ou mis à jour
              </p>
            </div>
            <button 
              onClick={() => navigate('/search')}
              className="mt-4 md:mt-0 inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline"
            >
              Voir tous les patients
              <Search size={16} className="ml-2" />
            </button>
          </div>

          {patients.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {patients.map(patient => {
                const healthStatus = getHealthIndicator(patient);
                const statusColor = {
                  green: 'bg-green-500',
                  yellow: 'bg-yellow-500',
                  red: 'bg-red-500',
                  gray: 'bg-gray-400'
                }[healthStatus];

                return (
                  <div 
                    key={patient.id}
                    onClick={() => handlePatientClick(patient)}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md cursor-pointer transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                            <Users size={18} className="text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${statusColor}`}></div>
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {fhirHelpers.getPatientFullName(patient)}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            {patient.birthDate && (
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {fhirHelpers.calculateAge(patient.birthDate)} ans
                              </span>
                            )}
                            {patient.gender && (
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                patient.gender === 'male' 
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                  : 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200'
                              }`}>
                                {patient.gender === 'male' ? 'H' : 'F'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        ID: {patient.id?.substring(0, 8)}...
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        patient.active 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {patient.active ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="mx-auto text-gray-300 dark:text-gray-600 mb-3" size={48} />
              <p className="text-gray-500 dark:text-gray-400">Aucun patient trouvé</p>
              <button 
                onClick={() => navigate('/search')}
                className="mt-4 text-blue-600 dark:text-blue-400 hover:underline"
              >
                Rechercher des patients
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Observations récentes (si disponibles) */}
      {recentObservations.length > 0 && (
        <div className="mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
              Observations Récentes
            </h2>
            <div className="space-y-3">
              {recentObservations.map((obs, index) => {
                const value = fhirHelpers.getObservationValue(obs);
                const date = fhirHelpers.formatFhirDate(obs.effectiveDateTime);
                
                return (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        {obs.code?.text?.toLowerCase().includes('heart') ? (
                          <Heart size={16} className="text-red-500" />
                        ) : obs.code?.text?.toLowerCase().includes('temp') ? (
                          <Thermometer size={16} className="text-orange-500" />
                        ) : (
                          <Activity size={16} className="text-blue-500" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {obs.code?.text || 'Observation'}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{value}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {obs.status || 'Statut inconnu'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-3">Analyses Médicales</h3>
          <p className="text-blue-100 mb-4">Visualisez les tendances et statistiques</p>
          <button 
            onClick={() => navigate('/analytics')}
            className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm"
          >
            <BarChart3 size={18} className="mr-2" />
            Accéder aux analyses
          </button>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-xl shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-3">Nouvelle Recherche</h3>
          <p className="text-green-100 mb-4">Trouvez un patient spécifique</p>
          <button 
            onClick={() => navigate('/search')}
            className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm"
          >
            <Search size={18} className="mr-2" />
            Rechercher un patient
          </button>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
          <h3 className="text-lg font-semibold mb-3">Documentation</h3>
          <p className="text-orange-100 mb-4">Guide d'utilisation et aide</p>
          <a 
            href="https://hapi.fhir.org"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm"
          >
            <AlertTriangle size={18} className="mr-2" />
            Serveur FHIR
          </a>
        </div>
      </div>

      {/* Pied de page dashboard */}
      <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Serveur FHIR: hapi.fhir.org | Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}</p>
      </div>
    </div>
  );
}