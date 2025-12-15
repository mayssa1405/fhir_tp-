import React from 'react';
import { AlertTriangle, Skull, Calendar, Zap, Shield, Pill, Apple } from 'lucide-react';

const AllergiesList = ({ allergies = [] }) => {
  const getSeverityIcon = (criticality) => {
    switch (criticality?.toLowerCase()) {
      case 'high':
        return <Skull className="text-red-500" size={20} />;
      case 'medium':
      case 'moderate':
        return <AlertTriangle className="text-orange-500" size={20} />;
      case 'low':
        return <AlertTriangle className="text-yellow-500" size={20} />;
      default:
        return <AlertTriangle className="text-gray-500" size={20} />;
    }
  };

  const getSubstanceIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'medication':
        return <Pill className="text-blue-500" size={18} />;
      case 'food':
        return <Apple className="text-green-500" size={18} />;
      case 'environment':
        return <Zap className="text-purple-500" size={18} />;
      case 'biologic':
        return <Shield className="text-red-500" size={18} />;
      default:
        return <AlertTriangle className="text-gray-500" size={18} />;
    }
  };

  const getSeverityColor = (criticality) => {
    switch (criticality?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'medium':
      case 'moderate':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'low':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusColor = (clinicalStatus) => {
    switch (clinicalStatus?.toLowerCase()) {
      case 'active':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'inactive':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'resolved':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  if (allergies.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
            <AlertTriangle className="mr-2" size={20} />
            Allergies
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            0 résultat
          </span>
        </div>
        <div className="text-center py-10">
          <Shield className="mx-auto text-gray-300 dark:text-gray-600 mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400">
            Aucune allergie déclarée
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Le patient ne présente aucune allergie connue
          </p>
        </div>
      </div>
    );
  }

  // Grouper par catégorie
  const medicationAllergies = allergies.filter(a => 
    a.category?.includes('medication') || a.code?.coding?.[0]?.display?.toLowerCase().includes('medication')
  );
  const foodAllergies = allergies.filter(a => 
    a.category?.includes('food') || a.code?.coding?.[0]?.display?.toLowerCase().includes('food')
  );
  const environmentAllergies = allergies.filter(a => 
    a.category?.includes('environment') || a.code?.coding?.[0]?.display?.toLowerCase().includes('environment')
  );
  const otherAllergies = allergies.filter(a => 
    !(a.category?.includes('medication') || a.code?.coding?.[0]?.display?.toLowerCase().includes('medication')) &&
    !(a.category?.includes('food') || a.code?.coding?.[0]?.display?.toLowerCase().includes('food')) &&
    !(a.category?.includes('environment') || a.code?.coding?.[0]?.display?.toLowerCase().includes('environment'))
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
          <AlertTriangle className="mr-2" size={20} />
          Allergies
        </h3>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {allergies.length} allergie{allergies.length > 1 ? 's' : ''}
          </span>
          <select className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 dark:bg-gray-700 dark:text-white">
            <option>Toutes les catégories</option>
            <option>Médicaments</option>
            <option>Aliments</option>
            <option>Environnement</option>
          </select>
        </div>
      </div>

      {/* Avertissement pour les allergies sévères */}
      {allergies.some(a => a.criticality?.toLowerCase() === 'high') && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <Skull className="text-red-500 mr-3" size={24} />
            <div>
              <p className="font-semibold text-red-800 dark:text-red-300">
                ⚠️ Allergies Sévères Détectées
              </p>
              <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                Ce patient présente {allergies.filter(a => a.criticality?.toLowerCase() === 'high').length} 
                allergie(s) de haute criticité nécessitant une attention particulière.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Statistiques rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 dark:text-red-400">Haute</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {allergies.filter(a => a.criticality?.toLowerCase() === 'high').length}
              </p>
            </div>
            <Skull className="text-red-500" size={20} />
          </div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 dark:text-orange-400">Moyenne</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {allergies.filter(a => 
                  a.criticality?.toLowerCase() === 'medium' || 
                  a.criticality?.toLowerCase() === 'moderate'
                ).length}
              </p>
            </div>
            <AlertTriangle className="text-orange-500" size={20} />
          </div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 dark:text-blue-400">Médicaments</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{medicationAllergies.length}</p>
            </div>
            <Pill className="text-blue-500" size={20} />
          </div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Aliments</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{foodAllergies.length}</p>
            </div>
            <Apple className="text-green-500" size={20} />
          </div>
        </div>
      </div>

      {/* Allergies aux médicaments */}
      {medicationAllergies.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Pill className="mr-2 text-blue-500" size={18} />
            Allergies aux Médicaments ({medicationAllergies.length})
          </h4>
          <div className="space-y-4">
            {medicationAllergies.map((allergy, index) => (
              <AllergyCard key={index} allergy={allergy} />
            ))}
          </div>
        </div>
      )}

      {/* Allergies alimentaires */}
      {foodAllergies.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Apple className="mr-2 text-green-500" size={18} />
            Allergies Alimentaires ({foodAllergies.length})
          </h4>
          <div className="space-y-4">
            {foodAllergies.map((allergy, index) => (
              <AllergyCard key={index} allergy={allergy} />
            ))}
          </div>
        </div>
      )}

      {/* Allergies environnementales */}
      {environmentAllergies.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Zap className="mr-2 text-purple-500" size={18} />
            Allergies Environnementales ({environmentAllergies.length})
          </h4>
          <div className="space-y-4">
            {environmentAllergies.map((allergy, index) => (
              <AllergyCard key={index} allergy={allergy} />
            ))}
          </div>
        </div>
      )}

      {/* Autres allergies */}
      {otherAllergies.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <AlertTriangle className="mr-2 text-gray-500" size={18} />
            Autres Allergies ({otherAllergies.length})
          </h4>
          <div className="space-y-4">
            {otherAllergies.map((allergy, index) => (
              <AllergyCard key={index} allergy={allergy} />
            ))}
          </div>
        </div>
      )}

      {/* Recommendations et avertissements */}
      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4">
          Recommandations
        </h4>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
          <ul className="space-y-2 text-sm text-yellow-800 dark:text-yellow-300">
            <li>• Vérifier systématiquement les allergies avant toute prescription médicamenteuse</li>
            <li>• Informer tous les professionnels de santé impliqués dans la prise en charge</li>
            <li>• Le patient doit porter une carte ou un bracelet d'identification des allergies</li>
            <li>• En cas d'exposition accidentelle, suivre le protocole d'urgence établi</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Sous-composant pour afficher une allergie
const AllergyCard = ({ allergy }) => {
  const substance = allergy.code?.text || 'Substance non spécifiée';
  const category = allergy.category?.[0] || 'unknown';
  const criticality = allergy.criticality || 'unknown';
  const clinicalStatus = allergy.clinicalStatus?.coding?.[0]?.code || 'unknown';
  const onsetDate = allergy.onsetDateTime 
    ? new Date(allergy.onsetDateTime).toLocaleDateString('fr-FR')
    : 'Date inconnue';
  const recordedDate = allergy.recordedDate 
    ? new Date(allergy.recordedDate).toLocaleDateString('fr-FR')
    : 'Non enregistré';
  const type = allergy.type || 'Type inconnu';

  // Récupérer les réactions
  const reactions = allergy.reaction || [];
  const manifestation = reactions[0]?.manifestation?.[0]?.text || 'Réaction non spécifiée';
  const severity = reactions[0]?.severity || 'unknown';

  return (
    <div className={`border rounded-lg p-4 transition-colors ${
      criticality === 'high' 
        ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
        : criticality === 'medium' || criticality === 'moderate'
        ? 'border-orange-300 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20'
        : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="mt-1">
            {getSeverityIcon(criticality)}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                {getSubstanceIcon(category)}
                <h5 className="font-semibold text-gray-900 dark:text-white ml-2">
                  {substance}
                </h5>
              </div>
              <div className="flex space-x-2">
                <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(criticality)}`}>
                  {criticality === 'high' ? 'Haute' : 
                   criticality === 'medium' || criticality === 'moderate' ? 'Moyenne' : 'Basse'}
                </span>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(clinicalStatus)}`}>
                  {clinicalStatus === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded">
                  {category}
                </span>
                <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 rounded">
                  {type}
                </span>
                {severity && severity !== 'unknown' && (
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    severity === 'severe' 
                      ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      : severity === 'moderate'
                      ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}>
                    Réaction: {severity === 'severe' ? 'Sévère' : 
                             severity === 'moderate' ? 'Modérée' : 'Légère'}
                  </span>
                )}
              </div>
              
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300">Réaction:</p>
                <p className="text-gray-600 dark:text-gray-400">{manifestation}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Calendar size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Première manifestation</p>
                    <p>{onsetDate}</p>
                  </div>
                </div>
                
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Calendar size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Enregistrée le</p>
                    <p>{recordedDate}</p>
                  </div>
                </div>
              </div>
              
              {reactions.length > 0 && reactions[0].exposureRoute && (
                <div className="text-sm">
                  <p className="font-medium text-gray-700 dark:text-gray-300">Voie d'exposition:</p>
                    <p className="text-gray-600 dark:text-gray-400">{reactions[0].exposureRoute.text}</p>
                </div>
              )}
              
              {allergy.note && allergy.note.length > 0 && (
                <div className="mt-2 p-3 bg-white dark:bg-gray-800 rounded border">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Notes: </span>
                    {allergy.note[0].text}
                  </p>
                </div>
              )}
              
              {reactions.length > 0 && reactions[0].description && (
                <div className="mt-2 p-3 bg-white dark:bg-gray-800 rounded border">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Description de la réaction: </span>
                    {reactions[0].description}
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

export default AllergiesList;