import React from 'react';
import { 
  User, Calendar, Heart, Activity, AlertTriangle, 
  Stethoscope, TrendingUp, Clock, Shield, Award 
} from 'lucide-react';

const PatientSummary = ({ 
  patient, 
  observationsCount = 0, 
  conditionsCount = 0, 
  allergiesCount = 0, 
  encountersCount = 0 
}) => {
  if (!patient) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="text-center py-8">
          <User className="mx-auto text-gray-300 dark:text-gray-600 mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400">Aucun patient sélectionné</p>
        </div>
      </div>
    );
  }

  // Calculer l'âge
  const calculateAge = (birthDate) => {
    if (!birthDate) return null;
    
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  // Obtenir les initiales
  const getInitials = () => {
    if (!patient.name || patient.name.length === 0) return '?';
    
    const name = patient.name[0];
    const first = name.given?.[0]?.charAt(0) || '';
    const last = name.family?.charAt(0) || '';
    
    return (first + last).toUpperCase();
  };

  const fullName = patient.name?.[0]?.given?.join(' ') + ' ' + (patient.name?.[0]?.family || '');
  const age = calculateAge(patient.birthDate);
  const gender = patient.gender === 'male' ? 'Homme' : 
                patient.gender === 'female' ? 'Femme' : 'Non spécifié';

  // Calculer le "score de santé" (exemple simplifié)
  const calculateHealthScore = () => {
    let score = 100;
    
    // Réduire le score basé sur des facteurs
    if (conditionsCount > 0) score -= conditionsCount * 5;
    if (allergiesCount > 0) score -= allergiesCount * 3;
    if (observationsCount > 50) score -= 10; // Beaucoup d'observations peut indiquer des problèmes
    
    // Ajuster basé sur l'âge
    if (age) {
      if (age > 70) score -= 15;
      else if (age > 50) score -= 10;
      else if (age > 30) score -= 5;
    }
    
    return Math.max(0, Math.min(100, score));
  };

  const healthScore = calculateHealthScore();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      {/* En-tête avec score de santé */}
      <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
        <div className="absolute top-4 right-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-white/30 flex items-center justify-center">
              <span className="text-xl font-bold">{healthScore}</span>
            </div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-white animate-spin"></div>
          </div>
          <p className="text-xs text-center mt-2 text-white/80">Score santé</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <span className="text-2xl font-bold">{getInitials()}</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold truncate max-w-[300px]">{fullName}</h2>
            <div className="flex items-center space-x-4 mt-2">
              {age && (
                <div className="flex items-center">
                  <Calendar size={14} className="mr-1" />
                  <span className="text-sm">{age} ans</span>
                </div>
              )}
              <div className="flex items-center">
                <User size={14} className="mr-1" />
                <span className="text-sm">{gender}</span>
              </div>
              <div className="flex items-center">
                <Shield size={14} className="mr-1" />
                <span className="text-sm">ID: {patient.id?.substring(0, 8)}...</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques principales */}
      <div className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
            <div className="w-12 h-12 mx-auto bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mb-2">
              <Activity className="text-blue-600 dark:text-blue-400" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{observationsCount}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Observations</p>
          </div>
          
          <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg text-center">
            <div className="w-12 h-12 mx-auto bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center mb-2">
              <AlertTriangle className="text-red-600 dark:text-red-400" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{conditionsCount}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Conditions</p>
          </div>
          
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg text-center">
            <div className="w-12 h-12 mx-auto bg-yellow-100 dark:bg-yellow-800 rounded-full flex items-center justify-center mb-2">
              <AlertTriangle className="text-yellow-600 dark:text-yellow-400" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{allergiesCount}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Allergies</p>
          </div>
          
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mb-2">
              <Stethoscope className="text-green-600 dark:text-green-400" size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{encountersCount}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Visites</p>
          </div>
        </div>

        {/* Informations rapides */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <Clock className="mr-2" size={18} />
              Dernières activités
            </h4>
            <ul className="space-y-2">
              <li className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Dernière visite</span>
                <span className="font-medium">15/01/2024</span>
              </li>
              <li className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Dernière observation</span>
                <span className="font-medium">Hier, 14:30</span>
              </li>
              <li className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Prochaine visite</span>
                <span className="font-medium text-blue-600 dark:text-blue-400">30/01/2024</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <TrendingUp className="mr-2" size={18} />
              État général
            </h4>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Stabilité</span>
                  <span className="font-medium">{healthScore > 70 ? 'Bonne' : healthScore > 40 ? 'Moyenne' : 'À surveiller'}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      healthScore > 70 ? 'bg-green-500' : 
                      healthScore > 40 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${healthScore}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Statut</span>
                <span className={`font-medium ${
                  patient.active ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {patient.active ? 'Actif' : 'Inactif'}
                </span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Assuré</span>
                <span className="font-medium">
                  {patient.extension?.find(e => e.url?.includes('insurance')) ? 'Oui' : 'Non'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Avertissements et alertes */}
        {(conditionsCount > 0 || allergiesCount > 0) && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <Award className="mr-2" size={18} />
              Points d'attention
            </h4>
            <div className="space-y-3">
              {conditionsCount > 0 && (
                <div className="flex items-center p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <AlertTriangle className="text-red-500 mr-3" size={18} />
                  <div>
                    <p className="font-medium text-red-800 dark:text-red-300">
                      {conditionsCount} condition{conditionsCount > 1 ? 's' : ''} médicale{conditionsCount > 1 ? 's' : ''} active{conditionsCount > 1 ? 's' : ''}
                    </p>
                    <p className="text-sm text-red-700 dark:text-red-400">
                      Nécessite un suivi régulier
                    </p>
                  </div>
                </div>
              )}
              
              {allergiesCount > 0 && (
                <div className="flex items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <AlertTriangle className="text-yellow-500 mr-3" size={18} />
                  <div>
                    <p className="font-medium text-yellow-800 dark:text-yellow-300">
                      {allergiesCount} allergie{allergiesCount > 1 ? 's' : ''} déclarée{allergiesCount > 1 ? 's' : ''}
                    </p>
                    <p className="text-sm text-yellow-700 dark:text-yellow-400">
                      Vérifier avant toute prescription
                    </p>
                  </div>
                </div>
              )}
              
              {encountersCount === 0 && (
                <div className="flex items-center p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <Stethoscope className="text-blue-500 mr-3" size={18} />
                  <div>
                    <p className="font-medium text-blue-800 dark:text-blue-300">
                      Aucune visite récente
                    </p>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      Considérer une consultation de suivi
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Métadonnées */}
        {patient.meta && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <div>
                <span className="font-medium">Dossier créé: </span>
                {new Date(patient.meta.lastUpdated).toLocaleDateString('fr-FR')}
              </div>
              <div>
                <span className="font-medium">Version: </span>
                {patient.meta.versionId}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientSummary;