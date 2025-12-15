import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fhirService } from '../services/fhirService';
import PatientSearch from '../components/patient/PatientSearch';
import PatientCard from '../components/patient/PatientCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SearchPage = () => {
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSearch = async (searchParams) => {
    setLoading(true);
    setError('');
    
    try {
      const result = await fhirService.searchPatients(searchParams);
      const patients = result.entry?.map(entry => entry.resource) || [];
      setSearchResults(patients);
      
      if (patients.length === 0) {
        setError('Aucun patient trouvé avec ces critères');
      }
    } catch (err) {
      console.error('Erreur recherche:', err);
      setError('Erreur lors de la recherche. Vérifiez votre connexion.');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientSelect = (patient) => {
    if (patient.id) {
      navigate(`/patient/${patient.id}`);
    }
  };

  return (
    <div className="space-y-6 p-4">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
        Recherche de Patients
      </h1>
      
      <PatientSearch 
        onSearch={handleSearch}
        loading={loading}
        onPatientSelect={handlePatientSelect}
      />
      
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
      
      {loading ? (
        <LoadingSpinner />
      ) : searchResults.length > 0 ? (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
              Résultats ({searchResults.length})
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {searchResults.map(patient => (
              <PatientCard 
                key={patient.id} 
                patient={patient}
                onClick={() => handlePatientSelect(patient)}
              />
            ))}
          </div>
        </>
      ) : !error && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            Entrez des critères de recherche pour trouver des patients
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchPage;