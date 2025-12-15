import React, { useState } from 'react';
import { Search, User, Hash, Calendar, Filter, X, Loader } from 'lucide-react';

const PatientSearch = ({ onSearch, onPatientSelect, loading = false }) => {
  const [searchType, setSearchType] = useState('name');
  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    gender: '',
    active: '',
    birthdateFrom: '',
    birthdateTo: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!searchValue.trim()) {
      setError('Veuillez entrer une valeur de recherche');
      return;
    }

    setError('');
    
    // Préparer les paramètres de recherche
    const searchParams = {};
    searchParams[searchType] = searchValue;
    
    // Ajouter les filtres
    if (filters.gender) searchParams.gender = filters.gender;
    if (filters.active !== '') searchParams.active = filters.active === 'true';
    if (filters.birthdateFrom) searchParams.birthdate = `ge${filters.birthdateFrom}`;
    if (filters.birthdateTo) searchParams.birthdate = searchParams.birthdate 
      ? `${searchParams.birthdate}&birthdate=le${filters.birthdateTo}`
      : `le${filters.birthdateTo}`;

    // Appeler la fonction de recherche
    await onSearch(searchParams);
    
    // Simuler des résultats (à remplacer par l'appel API réel)
    setSearchResults([
      { id: '1', name: [{ given: ['John'], family: 'Doe' }], birthDate: '1980-01-01', gender: 'male' },
      { id: '2', name: [{ given: ['Jane'], family: 'Smith' }], birthDate: '1990-02-02', gender: 'female' },
    ]);
  };

  const handleClearFilters = () => {
    setFilters({
      gender: '',
      active: '',
      birthdateFrom: '',
      birthdateTo: ''
    });
    setSearchValue('');
    setSearchResults([]);
    setError('');
  };

  const getSearchPlaceholder = () => {
    switch (searchType) {
      case 'name': return 'Ex: Dupont, Jean Dupont';
      case 'identifier': return 'Ex: 123456789';
      case 'birthdate': return 'AAAA-MM-JJ';
      case 'family': return 'Nom de famille';
      case 'given': return 'Prénom';
      default: return 'Rechercher...';
    }
  };

  const getSearchIcon = () => {
    switch (searchType) {
      case 'name': return <User size={18} />;
      case 'identifier': return <Hash size={18} />;
      case 'birthdate': return <Calendar size={18} />;
      case 'family': return <User size={18} />;
      case 'given': return <User size={18} />;
      default: return <Search size={18} />;
    }
  };

  const formatPatientName = (patient) => {
    if (!patient.name || patient.name.length === 0) return 'Nom inconnu';
    
    const name = patient.name[0];
    const given = name.given ? name.given.join(' ') : '';
    const family = name.family || '';
    
    return `${given} ${family}`.trim();
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Recherche de Patients</h2>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <Filter size={16} className="mr-2" />
          Filtres
          {Object.values(filters).some(v => v !== '') && (
            <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full"></span>
          )}
        </button>
      </div>

      {/* Formulaire de recherche */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              {getSearchIcon()}
            </div>
            {searchType === 'birthdate' ? (
              <input
                type="date"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            ) : (
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={getSearchPlaceholder()}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            )}
          </div>
          
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
          >
            <option value="name">Nom complet</option>
            <option value="family">Nom de famille</option>
            <option value="given">Prénom</option>
            <option value="identifier">Identifiant</option>
            <option value="birthdate">Date de naissance</option>
            <option value="telecom">Téléphone/Email</option>
          </select>
          
          <button
            type="submit"
            disabled={loading || !searchValue.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center min-w-[120px]"
          >
            {loading ? (
              <>
                <Loader size={18} className="animate-spin mr-2" />
                Recherche...
              </>
            ) : (
              <>
                <Search size={18} className="mr-2" />
                Rechercher
              </>
            )}
          </button>
        </div>

        {/* Filtres avancés */}
        {showFilters && (
          <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-700 dark:text-gray-300">Filtres avancés</h3>
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <X size={16} className="inline mr-1" />
                Effacer tout
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sexe
                </label>
                <select
                  value={filters.gender}
                  onChange={(e) => setFilters({...filters, gender: e.target.value})}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Tous</option>
                  <option value="male">Homme</option>
                  <option value="female">Femme</option>
                  <option value="other">Autre</option>
                  <option value="unknown">Non spécifié</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Statut
                </label>
                <select
                  value={filters.active}
                  onChange={(e) => setFilters({...filters, active: e.target.value})}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Tous</option>
                  <option value="true">Actif</option>
                  <option value="false">Inactif</option>
                </select>
              </div>
              
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date de naissance
                </label>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-500 mr-2">De</span>
                    <input
                      type="date"
                      value={filters.birthdateFrom}
                      onChange={(e) => setFilters({...filters, birthdateFrom: e.target.value})}
                      className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm text-gray-500 mr-2">À</span>
                    <input
                      type="date"
                      value={filters.birthdateTo}
                      onChange={(e) => setFilters({...filters, birthdateTo: e.target.value})}
                      className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
      </form>

      {/* Résultats de recherche */}
      {searchResults.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Résultats ({searchResults.length})
            </h3>
            <button
              onClick={handleClearFilters}
              className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              Effacer la recherche
            </button>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {searchResults.map((patient) => {
              const name = formatPatientName(patient);
              const birthDate = patient.birthDate || 'Date inconnue';
              const gender = patient.gender === 'male' ? 'Homme' : 
                            patient.gender === 'female' ? 'Femme' : 'Non spécifié';

              return (
                <div
                  key={patient.id}
                  onClick={() => onPatientSelect && onPatientSelect(patient)}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer transition-colors group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-800">
                        <User size={18} className="text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {name}
                        </h4>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Calendar size={14} className="mr-2" />
                            Naissance: {birthDate}
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className="text-sm px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">
                              {gender}
                            </span>
                            <span className="text-sm px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded">
                              ID: {patient.id}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`w-3 h-3 rounded-full mb-2 ${
                        patient.active ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                      <span className="text-xs text-gray-500">
                        {patient.active ? 'Actif' : 'Inactif'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Aide à la recherche */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Conseils de recherche</h4>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <li className="flex items-start">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 mr-2"></div>
            Utilisez * pour les recherches partielles (ex: Smi* pour Smith, Smithy, etc.)
          </li>
          <li className="flex items-start">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 mr-2"></div>
            Pour la date de naissance, utilisez le format AAAA-MM-JJ
          </li>
          <li className="flex items-start">
            <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 mr-2"></div>
            Les identifiants peuvent être des numéros de sécurité sociale, d'assurance, etc.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default PatientSearch;