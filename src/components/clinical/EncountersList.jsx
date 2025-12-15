import React from 'react';
import { Stethoscope, Calendar, User, Building, Clock, MapPin, FileText, Users } from 'lucide-react';

const EncountersList = ({ encounters = [] }) => {
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'finished':
        return <Stethoscope className="text-green-500" size={18} />;
      case 'in-progress':
        return <Clock className="text-blue-500" size={18} />;
      case 'planned':
        return <Calendar className="text-yellow-500" size={18} />;
      case 'cancelled':
        return <Stethoscope className="text-red-500" size={18} />;
      default:
        return <Stethoscope className="text-gray-500" size={18} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'finished':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'planned':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getTypeIcon = (type) => {
    if (!type) return <Stethoscope className="text-gray-500" size={16} />;
    
    const typeLower = type.toLowerCase();
    if (typeLower.includes('emergency') || typeLower.includes('urgent')) {
      return <Stethoscope className="text-red-500" size={16} />;
    }
    if (typeLower.includes('consultation') || typeLower.includes('office')) {
      return <User className="text-blue-500" size={16} />;
    }
    if (typeLower.includes('admission') || typeLower.includes('inpatient')) {
      return <Building className="text-purple-500" size={16} />;
    }
    if (typeLower.includes('surgery') || typeLower.includes('operation')) {
      return <Stethoscope className="text-orange-500" size={16} />;
    }
    return <Stethoscope className="text-gray-500" size={16} />;
  };

  if (encounters.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
            <Stethoscope className="mr-2" size={20} />
            Visites Médicales
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            0 résultat
          </span>
        </div>
        <div className="text-center py-10">
          <Calendar className="mx-auto text-gray-300 dark:text-gray-600 mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400">
            Aucune visite médicale enregistrée
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Historique des consultations et hospitalisations
          </p>
        </div>
      </div>
    );
  }

  // Grouper par statut
  const finishedEncounters = encounters.filter(e => e.status === 'finished');
  const inProgressEncounters = encounters.filter(e => e.status === 'in-progress');
  const plannedEncounters = encounters.filter(e => e.status === 'planned');
  const cancelledEncounters = encounters.filter(e => e.status === 'cancelled');

  // Trier par date (plus récent en premier)
  const sortedEncounters = [...encounters].sort((a, b) => {
    const dateA = a.period?.start ? new Date(a.period.start) : new Date(0);
    const dateB = b.period?.start ? new Date(b.period.start) : new Date(0);
    return dateB - dateA;
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
          <Stethoscope className="mr-2" size={20} />
          Visites Médicales
        </h3>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {encounters.length} visite{encounters.length > 1 ? 's' : ''}
          </span>
          <select className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 dark:bg-gray-700 dark:text-white">
            <option>Tous les statuts</option>
            <option>Terminées</option>
            <option>En cours</option>
            <option>Planifiées</option>
          </select>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Terminées</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{finishedEncounters.length}</p>
            </div>
            <Stethoscope className="text-green-500" size={20} />
          </div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 dark:text-blue-400">En cours</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{inProgressEncounters.length}</p>
            </div>
            <Clock className="text-blue-500" size={20} />
          </div>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 dark:text-yellow-400">Planifiées</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{plannedEncounters.length}</p>
            </div>
            <Calendar className="text-yellow-500" size={20} />
          </div>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 dark:text-red-400">Annulées</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{cancelledEncounters.length}</p>
            </div>
            <Stethoscope className="text-red-500" size={20} />
          </div>
        </div>
      </div>

      {/* Visites en cours */}
      {inProgressEncounters.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center">
              <Clock className="mr-2 text-blue-500" size={18} />
              En Cours ({inProgressEncounters.length})
            </h4>
            <span className="text-sm text-blue-600 dark:text-blue-400 animate-pulse">
              ⚠️ Prise en charge active
            </span>
          </div>
          <div className="space-y-4">
            {inProgressEncounters.map((encounter, index) => (
              <EncounterCard key={index} encounter={encounter} />
            ))}
          </div>
        </div>
      )}

      {/* Visites planifiées */}
      {plannedEncounters.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Calendar className="mr-2 text-yellow-500" size={18} />
            Planifiées ({plannedEncounters.length})
          </h4>
          <div className="space-y-4">
            {plannedEncounters.map((encounter, index) => (
              <EncounterCard key={index} encounter={encounter} />
            ))}
          </div>
        </div>
      )}

      {/* Historique des visites */}
      {finishedEncounters.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Stethoscope className="mr-2 text-green-500" size={18} />
            Historique ({finishedEncounters.length})
          </h4>
          <div className="space-y-4">
            {finishedEncounters.slice(0, 5).map((encounter, index) => (
              <EncounterCard key={index} encounter={encounter} />
            ))}
          </div>
          {finishedEncounters.length > 5 && (
            <div className="text-center mt-4">
              <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                Voir les {finishedEncounters.length - 5} visites supplémentaires →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Visites annulées */}
      {cancelledEncounters.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center">
            <Stethoscope className="mr-2 text-red-500" size={18} />
            Annulées ({cancelledEncounters.length})
          </h4>
          <div className="space-y-4">
            {cancelledEncounters.map((encounter, index) => (
              <EncounterCard key={index} encounter={encounter} />
            ))}
          </div>
        </div>
      )}

      {/* Statistiques détaillées */}
      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4">
          Synthèse des Visites
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-medium text-gray-600 dark:text-gray-400 mb-2">Par type de visite</h5>
            <div className="space-y-2">
              {Array.from(new Set(encounters.map(e => e.class?.display || 'Non spécifié')))
                .map(type => {
                  const count = encounters.filter(e => e.class?.display === type).length;
                  return (
                    <div key={type} className="flex justify-between items-center">
                      <div className="flex items-center">
                        {getTypeIcon(type)}
                        <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">{type}</span>
                      </div>
                      <span className="font-medium">{count}</span>
                    </div>
                  );
                })}
            </div>
          </div>
          <div>
            <h5 className="font-medium text-gray-600 dark:text-gray-400 mb-2">Par service</h5>
            <div className="space-y-2">
              {Array.from(new Set(encounters.map(e => e.serviceProvider?.display || 'Non spécifié')))
                .map(service => {
                  const count = encounters.filter(e => e.serviceProvider?.display === service).length;
                  return (
                    <div key={service} className="flex justify-between items-center">
                      <div className="flex items-center">
                        <Building size={14} className="text-gray-400 mr-2" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">{service}</span>
                      </div>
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

// Sous-composant pour afficher une visite
const EncounterCard = ({ encounter }) => {
  const type = encounter.type?.[0]?.text || 'Consultation';
  const status = encounter.status || 'planned';
  const startDate = encounter.period?.start 
    ? new Date(encounter.period.start).toLocaleDateString('fr-FR')
    : 'Date inconnue';
  const endDate = encounter.period?.end 
    ? new Date(encounter.period.end).toLocaleDateString('fr-FR')
    : 'En cours';
  const serviceProvider = encounter.serviceProvider?.display || 'Établissement non spécifié';
  const location = encounter.location?.[0]?.location?.display || 'Lieu non spécifié';
  const participants = encounter.participant || [];
  const reason = encounter.reasonCode?.[0]?.text || 'Raison non spécifiée';
  const priority = encounter.priority?.coding?.[0]?.display || 'Routine';

  const getDuration = () => {
    if (!encounter.period?.start || !encounter.period?.end) return 'Durée inconnue';
    
    const start = new Date(encounter.period.start);
    const end = new Date(encounter.period.end);
    const durationMs = end - start;
    
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${minutes}min`;
    return `${minutes}min`;
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="mt-1">
            {getStatusIcon(status)}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                {getTypeIcon(type)}
                <h5 className="font-semibold text-gray-900 dark:text-white ml-2">
                  {type}
                </h5>
              </div>
              <div className="flex space-x-2">
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(status)}`}>
                  {status === 'finished' ? 'Terminée' : 
                   status === 'in-progress' ? 'En cours' : 
                   status === 'planned' ? 'Planifiée' : 'Annulée'}
                </span>
                {priority !== 'Routine' && (
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    priority.toLowerCase().includes('urgent') || priority.toLowerCase().includes('emergency')
                      ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}>
                    {priority}
                  </span>
                )}
              </div>
            </div>
            
            <div className="space-y-3">
              {/* Dates et durée */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Calendar size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Début</p>
                    <p>{startDate}</p>
                  </div>
                </div>
                
                {status === 'finished' && (
                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <Calendar size={14} className="mr-2" />
                    <div>
                      <p className="font-medium">Fin</p>
                      <p>{endDate}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Clock size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Durée</p>
                    <p>{getDuration()}</p>
                  </div>
                </div>
              </div>
              
              {/* Raison de la visite */}
              <div>
                <p className="font-medium text-gray-700 dark:text-gray-300">Motif:</p>
                <p className="text-gray-600 dark:text-gray-400">{reason}</p>
              </div>
              
              {/* Lieu et service */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <Building size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Établissement</p>
                    <p>{serviceProvider}</p>
                  </div>
                </div>
                
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <MapPin size={14} className="mr-2" />
                  <div>
                    <p className="font-medium">Lieu</p>
                    <p>{location}</p>
                  </div>
                </div>
              </div>
              
              {/* Participants */}
              {participants.length > 0 && (
                <div>
                  <p className="font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                    <Users size={14} className="mr-2" />
                    Professionnels impliqués:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {participants.map((participant, idx) => (
                      <span 
                        key={idx}
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 rounded"
                      >
                        {participant.individual?.display || `Participant ${idx + 1}`}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Notes */}
              {encounter.reasonCode && encounter.reasonCode.length > 0 && (
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Détails: </span>
                    {encounter.reasonCode.map((rc, idx) => rc.text).join(', ')}
                  </p>
                </div>
              )}
              
              {encounter.note && encounter.note.length > 0 && (
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start">
                    <FileText size={14} className="text-blue-500 mr-2 mt-0.5" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {encounter.note[0].text}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EncountersList;