import React from 'react';
import { User, Calendar, Phone, MapPin, Mail, Heart, Activity, Hash, Shield } from 'lucide-react';

const PatientProfile = ({ patient }) => {
  if (!patient) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
        <div className="w-20 h-20 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
          <User size={32} className="text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">
          Aucun patient sélectionné
        </h3>
        <p className="text-gray-500 dark:text-gray-500 text-sm">
          Sélectionnez un patient pour afficher son profil
        </p>
      </div>
    );
  }

  // Extraire les informations du patient
  const getName = () => {
    if (!patient.name || patient.name.length === 0) return 'Nom inconnu';
    
    const name = patient.name[0];
    const given = name.given ? name.given.join(' ') : '';
    const family = name.family || '';
    
    return `${given} ${family}`.trim() || 'Nom inconnu';
  };

  const getAge = (birthDate) => {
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

  const getGenderDisplay = (gender) => {
    switch (gender) {
      case 'male': return 'Homme';
      case 'female': return 'Femme';
      case 'other': return 'Autre';
      case 'unknown': return 'Non spécifié';
      default: return 'Non spécifié';
    }
  };

  const getGenderIcon = (gender) => {
    switch (gender) {
      case 'male': return '👨';
      case 'female': return '👩';
      default: return '👤';
    }
  };

  const fullName = getName();
  const age = getAge(patient.birthDate);
  const genderDisplay = getGenderDisplay(patient.gender);
  const genderIcon = getGenderIcon(patient.gender);
  const address = patient.address?.[0];
  const telecom = patient.telecom || [];
  const identifiers = patient.identifier || [];

  // Trier les contacts par type
  const phones = telecom.filter(t => t.system === 'phone');
  const emails = telecom.filter(t => t.system === 'email');
  const otherContacts = telecom.filter(t => !['phone', 'email'].includes(t.system));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      {/* En-tête avec photo/avatar et nom */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <span className="text-2xl">{genderIcon}</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold">{fullName}</h2>
              <div className="flex items-center space-x-3 mt-2">
                {patient.birthDate && (
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    <Calendar size={14} className="mr-1" />
                    <span className="text-sm">{patient.birthDate}</span>
                  </div>
                )}
                {age && (
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    <span className="text-sm">{age} ans</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center px-3 py-1 bg-white/20 rounded-full">
              <Shield size={14} className="mr-1" />
              <span className="text-sm">ID: {patient.id}</span>
            </div>
            {patient.active !== undefined && (
              <div className={`mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm ${
                patient.active 
                  ? 'bg-green-500/30 text-green-100' 
                  : 'bg-red-500/30 text-red-100'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-2 ${patient.active ? 'bg-green-400' : 'bg-red-400'}`} />
                {patient.active ? 'Actif' : 'Inactif'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Corps du profil */}
      <div className="p-6">
        {/* Informations de base */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Sexe et état civil */}
          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <div className="flex items-center mb-3">
              <User size={18} className="text-blue-500 mr-2" />
              <h4 className="font-semibold text-gray-700 dark:text-gray-300">Informations Personnelles</h4>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Sexe</span>
                <span className="font-medium">{genderDisplay}</span>
              </div>
              {patient.maritalStatus && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">État civil</span>
                  <span className="font-medium">{patient.maritalStatus.text || patient.maritalStatus.coding?.[0]?.display}</span>
                </div>
              )}
              {patient.deceasedBoolean !== undefined && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Statut</span>
                  <span className={`font-medium ${patient.deceasedBoolean ? 'text-red-600' : 'text-green-600'}`}>
                    {patient.deceasedBoolean ? 'Décédé' : 'Vivant'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Contacts */}
          {(phones.length > 0 || emails.length > 0) && (
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Phone size={18} className="text-green-500 mr-2" />
                <h4 className="font-semibold text-gray-700 dark:text-gray-300">Contact</h4>
              </div>
              <div className="space-y-3">
                {phones.map((phone, index) => (
                  <div key={index} className="flex items-center">
                    <Phone size={14} className="text-gray-400 mr-2" />
                    <a 
                      href={`tel:${phone.value}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {phone.value}
                    </a>
                    {phone.use && (
                      <span className="ml-2 text-xs px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                        {phone.use}
                      </span>
                    )}
                  </div>
                ))}
                {emails.map((email, index) => (
                  <div key={index} className="flex items-center">
                    <Mail size={14} className="text-gray-400 mr-2" />
                    <a 
                      href={`mailto:${email.value}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {email.value}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Langue */}
          {patient.communication && patient.communication.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Activity size={18} className="text-purple-500 mr-2" />
                <h4 className="font-semibold text-gray-700 dark:text-gray-300">Communication</h4>
              </div>
              <div className="space-y-2">
                {patient.communication.map((comm, index) => (
                  <div key={index} className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Langue</span>
                    <span className="font-medium">
                      {comm.language?.text || comm.language?.coding?.[0]?.display || 'Non spécifié'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Adresse */}
        {address && (
          <div className="mb-8">
            <div className="flex items-center mb-4">
              <MapPin size={20} className="text-red-500 mr-2" />
              <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Adresse</h4>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {address.line && address.line.map((line, index) => (
                  <div key={index} className="text-gray-700 dark:text-gray-300">
                    {line}
                  </div>
                ))}
                <div className="space-y-1">
                  <p className="font-medium">{address.city}, {address.state}</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {address.postalCode} {address.country}
                  </p>
                </div>
                {address.use && (
                  <div className="md:col-span-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {address.use === 'home' ? 'Domicile' : 
                       address.use === 'work' ? 'Travail' : 
                       address.use === 'temp' ? 'Temporaire' : address.use}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Identifiants */}
        {identifiers.length > 0 && (
          <div>
            <div className="flex items-center mb-4">
              <Hash size={20} className="text-orange-500 mr-2" />
              <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Identifiants</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {identifiers.map((id, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {id.system?.split('/').pop() || 'Système'}
                    </span>
                    {id.type && (
                      <span className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                        {id.type.text || id.type.coding?.[0]?.display || id.type}
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-gray-900 dark:text-white text-lg">{id.value}</p>
                  {id.assigner && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Émetteur: {id.assigner.display}
                    </p>
                  )}
                  {id.period && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      Valide du {id.period.start || '?'} au {id.period.end || '?'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Autres contacts */}
        {otherContacts.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">Autres Contacts</h4>
            <div className="flex flex-wrap gap-2">
              {otherContacts.map((contact, index) => (
                <div key={index} className="flex items-center px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <span className="text-sm text-gray-600 dark:text-gray-400 mr-2">
                    {contact.system}: 
                  </span>
                  <span className="font-medium">{contact.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Informations médicales générales */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">Informations Médicales</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Heart size={24} className="text-red-500 mx-auto mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Groupe sanguin</p>
              <p className="font-bold text-gray-900 dark:text-white text-lg">
                {patient.extension?.find(e => e.url?.includes('blood-group'))?.valueString || 'Non renseigné'}
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <Activity size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Poids</p>
              <p className="font-bold text-gray-900 dark:text-white text-lg">
                {patient.extension?.find(e => e.url?.includes('body-weight'))?.valueQuantity?.value || '?'} kg
              </p>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <Activity size={24} className="text-purple-500 mx-auto mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Taille</p>
              <p className="font-bold text-gray-900 dark:text-white text-lg">
                {patient.extension?.find(e => e.url?.includes('body-height'))?.valueQuantity?.value || '?'} cm
              </p>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <Shield size={24} className="text-orange-500 mx-auto mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Assurance</p>
              <p className="font-bold text-gray-900 dark:text-white text-lg">
                {patient.extension?.find(e => e.url?.includes('insurance')) ? 'Oui' : 'Non'}
              </p>
            </div>
          </div>
        </div>

        {/* Métadonnées */}
        {patient.meta && (
          <div className="mt-6 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex justify-between">
              <span>Dernière mise à jour: {new Date(patient.meta.lastUpdated).toLocaleDateString('fr-FR')}</span>
              <span>Version: {patient.meta.versionId}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientProfile;