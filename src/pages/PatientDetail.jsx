import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { fhirService } from '../services/fhirService';
import PatientProfile from '../components/patient/PatientProfile';
import PatientSummary from '../components/patient/PatientSummary';
import ObservationsList from '../components/clinical/ObservationsList';
import ConditionsList from '../components/clinical/ConditionsList';
import AllergiesList from '../components/clinical/AllergiesList';
import EncountersList from '../components/clinical/EncountersList';
import ClinicalCharts from '../components/clinical/ClinicalCharts';
import LoadingSpinner from '../components/common/LoadingSpinner';

const PatientDetail = () => {
  const { patientId } = useParams();
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);
  const [observations, setObservations] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [allergies, setAllergies] = useState([]);
  const [encounters, setEncounters] = useState([]);

  useEffect(() => {
    if (patientId) {
      loadPatientData(patientId);
    }
  }, [patientId]);

  const loadPatientData = async (id) => {
    setLoading(true);
    try {
      const [patientData, obsData, condData, allData, encData] = await Promise.all([
        fhirService.getPatientById(id),
        fhirService.getObservations(id),
        fhirService.getConditions(id),
        fhirService.getAllergies(id),
        fhirService.getEncounters(id)
      ]);

      setPatient(patientData);
      setObservations(obsData.entry?.map(e => e.resource) || []);
      setConditions(condData.entry?.map(e => e.resource) || []);
      setAllergies(allData.entry?.map(e => e.resource) || []);
      setEncounters(encData.entry?.map(e => e.resource) || []);
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <LoadingSpinner message="Chargement du dossier patient..." />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-gray-600">Patient non trouvé</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dossier Patient</h1>
        <button 
          onClick={() => loadPatientData(patientId)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Actualiser
        </button>
      </div>

      <PatientSummary 
        patient={patient}
        observationsCount={observations.length}
        conditionsCount={conditions.length}
        allergiesCount={allergies.length}
        encountersCount={encounters.length}
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <PatientProfile patient={patient} />
        </div>
        
        <div className="lg:col-span-2 space-y-6">
          <ClinicalCharts 
            observations={observations}
            conditions={conditions}
            allergies={allergies}
            encounters={encounters}
          />
          
          <ObservationsList observations={observations} />
          <ConditionsList conditions={conditions} />
          <AllergiesList allergies={allergies} />
          <EncountersList encounters={encounters} />
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;