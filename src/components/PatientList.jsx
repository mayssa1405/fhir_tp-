import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fhirService, fhirHelpers } from "../services/fhirService";
import PatientCard from "./patient/PatientCard";
import LoadingSpinner from "./common/LoadingSpinner";
import SearchBar from "./common/SearchBar";
import ErrorMessage from "./common/ErrorMessage";
import { 
  Users, Filter, ChevronLeft, ChevronRight, 
  Calendar, User, Hash, Download, RefreshCw 
} from "lucide-react";

export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [filters, setFilters] = useState({
    gender: "",
    active: "",
    birthdateFrom: "",
    birthdateTo: ""
  });
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();
  const itemsPerPage = 9;

  useEffect(() => {
    fetchPatients();
  }, [page, filters]);

  useEffect(() => {
    // Filtrer les patients localement si recherche côté client
    if (searchTerm) {
      const filtered = patients.filter(patient => {
        const fullName = fhirHelpers.getPatientFullName(patient).toLowerCase();
        const patientId = patient.id?.toLowerCase() || "";
        return fullName.includes(searchTerm.toLowerCase()) || 
               patientId.includes(searchTerm.toLowerCase());
      });
      setFilteredPatients(filtered);
    } else {
      setFilteredPatients(patients);
    }
  }, [searchTerm, patients]);

  async function fetchPatients() {
    setLoading(true);
    setError(null);
    
    try {
      // Construire les paramètres de recherche
      const searchParams = {
        _count: itemsPerPage,
        _getpagesoffset: (page - 1) * itemsPerPage
      };

      // Ajouter les filtres
      if (filters.gender) searchParams.gender = filters.gender;
      if (filters.active !== '') searchParams.active = filters.active === 'true';
      
      // Gérer la date de naissance
      if (filters.birthdateFrom && filters.birthdateTo) {
        searchParams.birthdate = `ge${filters.birthdateFrom}&birthdate=le${filters.birthdateTo}`;
      } else if (filters.birthdateFrom) {
        searchParams.birthdate = `ge${filters.birthdateFrom}`;
      } else if (filters.birthdateTo) {
        searchParams.birthdate = `le${filters.birthdateTo}`;
      }

      const data = await fhirService.searchPatients(searchParams);
      
      // Extraire les patients du Bundle
      const entries = data.entry || [];
      const patientList = entries.map(entry => entry.resource);
      
      setPatients(patientList);
      setFilteredPatients(patientList);
      
      // Calculer la pagination
      const total = data.total || patientList.length;
      setTotalResults(total);
      setTotalPages(Math.ceil(total / itemsPerPage));

      console.log("Patients chargés:", patientList.length, "Total:", total);
    } catch (err) {
      console.error("Erreur lors du chargement des patients:", err);
      setError(err);
      setPatients([]);
      setFilteredPatients([]);
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (searchData) => {
    if (searchData.filter === 'id' && searchData.query) {
      // Recherche directe par ID
      navigate(`/patient/${searchData.query}`);
    } else {
      // Recherche normale
      setSearchTerm(searchData.query);
      setPage(1);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      gender: "",
      active: "",
      birthdateFrom: "",
      birthdateTo: ""
    });
    setSearchTerm("");
    setPage(1);
  };

  const handlePatientClick = (patient) => {
    if (patient.id) {
      navigate(`/patient/${patient.id}`);
    }
  };

  const exportPatients = () => {
    const csvContent = [
      ['ID', 'Nom', 'Prénom', 'Date de naissance', 'Sexe', 'Statut'],
      ...filteredPatients.map(p => [
        p.id,
        p.name?.[0]?.family || '',
        p.name?.[0]?.given?.join(' ') || '',
        p.birthDate || '',
        p.gender || '',
        p.active ? 'Actif' : 'Inactif'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patients_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Statistiques
  const stats = {
    total: patients.length,
    active: patients.filter(p => p.active === true).length,
    male: patients.filter(p => p.gender === 'male').length,
    female: patients.filter(p => p.gender === 'female').length
  };

  return (
    <div className="p-4 md:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* En-tête */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
              Liste des Patients
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {totalResults} patient{totalResults !== 1 ? 's' : ''} trouvé{totalResults !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={exportPatients}
              disabled={filteredPatients.length === 0}
              className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
            >
              <Download size={18} className="mr-2" />
              Exporter
            </button>
            <button 
              onClick={fetchPatients}
              className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              <RefreshCw size={18} className="mr-2" />
              Actualiser
            </button>
          </div>
        </div>

        {/* Barre de recherche */}
        <div className="mb-6">
          <SearchBar
            placeholder="Rechercher par nom, ID..."
            onSearch={handleSearch}
            onClear={clearFilters}
            loading={loading}
            filters={[
              { value: 'name', label: 'Nom' },
              { value: 'id', label: 'ID' },
              { value: 'birthdate', label: 'Date de naissance' }
            ]}
            onFilterChange={(filter) => console.log('Filtre:', filter)}
          />
        </div>
      </div>

      {/* Filtres avancés */}
      <div className="mb-6">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <Filter size={18} className="mr-2" />
          {showFilters ? 'Masquer les filtres' : 'Filtres avancés'}
        </button>

        {showFilters && (
          <div className="mt-4 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <User size={16} className="inline mr-2" />
                  Sexe
                </label>
                <select
                  value={filters.gender}
                  onChange={(e) => handleFilterChange('gender', e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Tous</option>
                  <option value="male">Homme</option>
                  <option value="female">Femme</option>
                  <option value="other">Autre</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Statut
                </label>
                <select
                  value={filters.active}
                  onChange={(e) => handleFilterChange('active', e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Tous</option>
                  <option value="true">Actif</option>
                  <option value="false">Inactif</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Calendar size={16} className="inline mr-2" />
                  Date de naissance
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={filters.birthdateFrom}
                    onChange={(e) => handleFilterChange('birthdateFrom', e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                    placeholder="De"
                  />
                  <input
                    type="date"
                    value={filters.birthdateTo}
                    onChange={(e) => handleFilterChange('birthdateTo', e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
                    placeholder="À"
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex justify-end">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300"
              >
                Effacer les filtres
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Users className="text-blue-500 mr-2" size={20} />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
              <p className="text-xl font-bold text-gray-800 dark:text-white">{stats.total}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Actifs</p>
              <p className="text-xl font-bold text-gray-800 dark:text-white">{stats.active}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Hommes</p>
              <p className="text-xl font-bold text-gray-800 dark:text-white">{stats.male}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-pink-500 rounded-full mr-2"></div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Femmes</p>
              <p className="text-xl font-bold text-gray-800 dark:text-white">{stats.female}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Message d'erreur */}
      {error && (
        <ErrorMessage 
          error={error}
          onRetry={fetchPatients}
          variant="error"
          className="mb-6"
        />
      )}

      {/* Liste des patients */}
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner message="Chargement des patients..." />
        </div>
      ) : filteredPatients.length > 0 ? (
        <>
          {/* Vue cartes */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredPatients.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onClick={() => handlePatientClick(patient)}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Affichage de {((page - 1) * itemsPerPage) + 1} à {Math.min(page * itemsPerPage, totalResults)} sur {totalResults} patients
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
              >
                <ChevronLeft size={18} className="mr-1" />
                Précédent
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-10 h-10 rounded-lg ${
                        page === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                {totalPages > 5 && (
                  <span className="px-2 text-gray-500">...</span>
                )}
              </div>
              
              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
              >
                Suivant
                <ChevronRight size={18} className="ml-1" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <Users className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Aucun patient trouvé
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {searchTerm || Object.values(filters).some(v => v) 
              ? 'Aucun résultat pour vos critères de recherche' 
              : 'Aucun patient disponible dans la base de données'}
          </p>
          <button
            onClick={clearFilters}
            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            <RefreshCw size={18} className="mr-2" />
            Réinitialiser la recherche
          </button>
        </div>
      )}

      {/* Tableau alternative (optionnel) */}
      {filteredPatients.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer text-blue-600 dark:text-blue-400 hover:underline">
            Vue tableau (alternative)
          </summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse bg-white dark:bg-gray-800 rounded-lg shadow">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700">
                  <th className="py-3 px-4 text-left">ID</th>
                  <th className="py-3 px-4 text-left">Nom</th>
                  <th className="py-3 px-4 text-left">Date de naissance</th>
                  <th className="py-3 px-4 text-left">Sexe</th>
                  <th className="py-3 px-4 text-left">Statut</th>
                  <th className="py-3 px-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient, idx) => (
                  <tr key={patient.id} className={idx % 2 === 0 ? 'bg-gray-50 dark:bg-gray-900' : ''}>
                    <td className="py-3 px-4 font-mono text-sm">{patient.id}</td>
                    <td className="py-3 px-4 font-medium">{fhirHelpers.getPatientFullName(patient)}</td>
                    <td className="py-3 px-4">{patient.birthDate || '-'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        patient.gender === 'male' 
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : patient.gender === 'female'
                          ? 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {patient.gender || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        patient.active 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {patient.active ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handlePatientClick(patient)}
                        className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                      >
                        Voir dossier →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}