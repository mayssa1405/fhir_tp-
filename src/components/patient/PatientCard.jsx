import React from 'react';
import { User, Calendar, Phone, MapPin, ChevronRight, Activity, Heart } from 'lucide-react';

const PatientCard = ({ patient, onClick, compact = false }) => {
  if (!patient) return null;

  // Formater le nom du patient
  const formatName = () => {
    if (!patient.name || patient.name.length === 0) return 'Nom inconnu';
    
    const name = patient.name[0];
    const given = name.given ? name.given.join(' ') : '';
    const family = name.family || '';
    
    return `${given} ${family}`.trim();
  };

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

  // Obtenir l'icône de sexe
  const getGenderIcon = (gender) => {
    switch (gender) {
      case 'male': return '👨';
      case 'female': return '👩';
      default: return '👤';
    }
  };

  const fullName = formatName();
  const age = calculateAge(patient.birthDate);
  const genderIcon = getGenderIcon(patient.gender);
  const address = patient.address?.[0];
  const phone = patient.telecom?.find(t => t.system === 'phone');

  if (compact) {
    return (
      <div
        onClick={onClick}
        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 hover:shadow-md cursor-pointer transition-all hover:border-blue-300 dark:hover:border-blue-700"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <span className="text-lg">{genderIcon}</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{fullName}</h4>
              <div className="flex items-center space-x-2 mt-1">
                {age && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {age} ans
                  </span>
                )}
                {patient.birthDate && (
                  <>
                    <span className="text-gray-300 dark:text-gray-600">•</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {patient.birthDate}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg cursor-pointer transition-all hover:border-blue-400 dark:hover:border-blue-600 group"
    >
      <div className="flex items-start justify-between">
        {/* Informations principales */}
        <div className="flex items-start space-x-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white">
            <span className="text-2xl">{genderIcon}</span>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {fullName}
                </h3>
                <div className="flex items-center space-x-3 mt-1">
                  {patient.birthDate && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Calendar size={14} className="mr-1" />
                      {patient.birthDate}
                    </div>
                  )}
                  {age && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Activity size={14} className="mr-1" />
                      {age} ans
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                  patient.active 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                    patient.active ? 'bg-green-500' : 'bg-gray-500'
                  }`} />
                  {patient.active ? 'Actif' : 'Inactif'}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">ID: {patient.id}</p>
              </div>
            </div>

            {/* Informations secondaires */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {/* Contact */}
              {phone && (
                <div className="flex items-center">
                  <Phone size={14} className="text-gray-400 mr-2" />
                  <a 
                    href={`tel:${phone.value}`}
                    className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {phone.value}
                  </a>
                </div>
              )}

              {/* Adresse */}
              {address && (
                <div className="flex items-start">
                  <MapPin size={14} className="text-gray-400 mr-2 mt-0.5" />
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <p className="truncate max-w-[200px]">
                      {address.city}, {address.state}
                    </p>
                    <p className="text-xs text-gray-500">
                      {address.postalCode} {address.country}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Tags et informations supplémentaires */}
            <div className="mt-4 flex flex-wrap gap-2">
              {/* Sexe */}
              {patient.gender && (
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full">
                  {patient.gender === 'male' ? 'Homme' : 
                   patient.gender === 'female' ? 'Femme' : 
                   patient.gender === 'other' ? 'Autre' : 'Non spécifié'}
                </span>
              )}

              {/* Langues */}
              {patient.communication && patient.communication.length > 0 && (
                <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 rounded-full">
                  {patient.communication.length} langue{patient.communication.length > 1 ? 's' : ''}
                </span>
              )}

              {/* Identifiants */}
              {patient.identifier && patient.identifier.length > 0 && (
                <span className="px-2 py-1 text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full">
                  {patient.identifier.length} ID
                </span>
              )}

              {/* Dernière mise à jour */}
              {patient.meta?.lastUpdated && (
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 rounded-full">
                  MAJ: {new Date(patient.meta.lastUpdated).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bouton d'action */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick && onClick();
          }}
          className="ml-4 p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Informations médicales (si disponibles) */}
      {(patient.extension || patient.deceasedBoolean !== undefined) && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Heart size={14} className="text-red-400 mr-1" />
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {patient.deceasedBoolean ? 'Décédé' : 'Vivant'}
              </span>
            </div>
            
            {/* Groupe sanguin */}
            {patient.extension?.find(e => e.url?.includes('blood-group')) && (
              <div className="flex items-center">
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Groupe: {patient.extension.find(e => e.url?.includes('blood-group'))?.valueString}
                </span>
              </div>
            )}
            
            {/* Poids/Taille */}
            {(patient.extension?.find(e => e.url?.includes('body-weight')) || 
              patient.extension?.find(e => e.url?.includes('body-height'))) && (
              <div className="flex items-center space-x-2">
                {patient.extension.find(e => e.url?.includes('body-weight')) && (
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {patient.extension.find(e => e.url?.includes('body-weight'))?.valueQuantity?.value} kg
                  </span>
                )}
                {patient.extension.find(e => e.url?.includes('body-height')) && (
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {patient.extension.find(e => e.url?.includes('body-height'))?.valueQuantity?.value} cm
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientCard;