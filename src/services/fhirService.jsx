import axios from "axios";

// Public HAPI FHIR server base URL
const FHIR_BASE_URL = "https://hapi.fhir.org/baseR4";

// Instance Axios configurée
const api = axios.create({
  baseURL: FHIR_BASE_URL,
  timeout: 10000,
  headers: {
    'Accept': 'application/fhir+json',
    'Content-Type': 'application/fhir+json'
  }
});

export const fhirService = {
  /**
   * Rechercher des patients avec filtres
   * @param {Object} params - Paramètres de recherche
   * @param {string} params.name - Nom du patient
   * @param {string} params.identifier - Identifiant
   * @param {string} params.birthdate - Date de naissance
   * @param {string} params.gender - Sexe
   * @param {boolean} params.active - Statut actif
   * @param {number} params.page - Page (pagination)
   * @param {number} params.count - Nombre par page
   * @returns {Promise<Object>} Données FHIR
   */
  searchPatients: async (params = {}) => {
    try {
      const { page = 1, count = 10, ...searchParams } = params;
      
      const queryParams = {
        _getpagesoffset: (page - 1) * count,
        _count: count,
        ...searchParams
      };

      // Nettoyer les paramètres vides
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] === '' || queryParams[key] === undefined) {
          delete queryParams[key];
        }
      });

      const response = await api.get('/Patient', { params: queryParams });
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la recherche de patients:", error);
      throw error;
    }
  },

  /**
   * Obtenir un patient par ID
   * @param {string} patientId - ID du patient
   * @returns {Promise<Object>} Ressource Patient FHIR
   */
  getPatientById: async (patientId) => {
    try {
      if (!patientId) {
        throw new Error('ID patient requis');
      }
      const response = await api.get(`/Patient/${patientId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du patient ${patientId}:`, error);
      throw error;
    }
  },

  /**
   * Obtenir les observations d'un patient
   * @param {string} patientId - ID du patient
   * @param {Object} params - Paramètres supplémentaires
   * @returns {Promise<Object>} Bundle d'observations
   */
  getObservations: async (patientId, params = {}) => {
    try {
      if (!patientId) {
        throw new Error('ID patient requis');
      }
      
      const queryParams = {
        subject: `Patient/${patientId}`,
        _count: params._count || 50,
        _sort: '-date',
        ...params
      };

      const response = await api.get('/Observation', { params: queryParams });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des observations pour ${patientId}:`, error);
      throw error;
    }
  },

  /**
   * Obtenir les conditions médicales d'un patient
   * @param {string} patientId - ID du patient
   * @param {Object} params - Paramètres supplémentaires
   * @returns {Promise<Object>} Bundle de conditions
   */
  getConditions: async (patientId, params = {}) => {
    try {
      if (!patientId) {
        throw new Error('ID patient requis');
      }
      
      const queryParams = {
        subject: `Patient/${patientId}`,
        _count: params._count || 50,
        ...params
      };

      const response = await api.get('/Condition', { params: queryParams });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des conditions pour ${patientId}:`, error);
      throw error;
    }
  },

  /**
   * Obtenir les allergies d'un patient
   * @param {string} patientId - ID du patient
   * @param {Object} params - Paramètres supplémentaires
   * @returns {Promise<Object>} Bundle d'allergies
   */
  getAllergies: async (patientId, params = {}) => {
    try {
      if (!patientId) {
        throw new Error('ID patient requis');
      }
      
      const queryParams = {
        patient: patientId,
        _count: params._count || 50,
        ...params
      };

      const response = await api.get('/AllergyIntolerance', { params: queryParams });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des allergies pour ${patientId}:`, error);
      throw error;
    }
  },

  /**
   * Obtenir les visites médicales d'un patient
   * @param {string} patientId - ID du patient
   * @param {Object} params - Paramètres supplémentaires
   * @returns {Promise<Object>} Bundle d'encounters
   */
  getEncounters: async (patientId, params = {}) => {
    try {
      if (!patientId) {
        throw new Error('ID patient requis');
      }
      
      const queryParams = {
        subject: `Patient/${patientId}`,
        _count: params._count || 50,
        _sort: '-date',
        ...params
      };

      const response = await api.get('/Encounter', { params: queryParams });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des encounters pour ${patientId}:`, error);
      throw error;
    }
  },

  /**
   * Obtenir les médicaments d'un patient
   * @param {string} patientId - ID du patient
   * @returns {Promise<Object>} Bundle de médicaments
   */
  getMedications: async (patientId) => {
    try {
      if (!patientId) {
        throw new Error('ID patient requis');
      }
      
      const response = await api.get('/MedicationRequest', {
        params: {
          subject: `Patient/${patientId}`,
          _count: 50
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des médicaments pour ${patientId}:`, error);
      throw error;
    }
  },

  /**
   * Obtenir les procédures d'un patient
   * @param {string} patientId - ID du patient
   * @returns {Promise<Object>} Bundle de procédures
   */
  getProcedures: async (patientId) => {
    try {
      if (!patientId) {
        throw new Error('ID patient requis');
      }
      
      const response = await api.get('/Procedure', {
        params: {
          subject: `Patient/${patientId}`,
          _count: 50
        }
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des procédures pour ${patientId}:`, error);
      throw error;
    }
  },

  /**
   * Recherche générique FHIR
   * @param {string} resourceType - Type de ressource (Patient, Observation, etc.)
   * @param {Object} params - Paramètres de recherche
   * @returns {Promise<Object>} Bundle FHIR
   */
  searchResource: async (resourceType, params = {}) => {
    try {
      const response = await api.get(`/${resourceType}`, { params });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la recherche ${resourceType}:`, error);
      throw error;
    }
  },

  /**
   * Obtenir une ressource par son URL complète
   * @param {string} url - URL complète de la ressource
   * @returns {Promise<Object>} Ressource FHIR
   */
  getResourceByUrl: async (url) => {
    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de ${url}:`, error);
      throw error;
    }
  }
};

// Fonctions utilitaires pour extraire des données FHIR
export const fhirHelpers = {
  /**
   * Extraire le nom complet d'un patient
   * @param {Object} patient - Ressource Patient FHIR
   * @returns {string} Nom complet
   */
  getPatientFullName: (patient) => {
    if (!patient || !patient.name || patient.name.length === 0) {
      return 'Nom inconnu';
    }
    
    const name = patient.name[0];
    const given = name.given ? name.given.join(' ') : '';
    const family = name.family || '';
    
    return `${given} ${family}`.trim();
  },

  /**
   * Calculer l'âge à partir de la date de naissance
   * @param {string} birthDate - Date de naissance au format YYYY-MM-DD
   * @returns {number|null} Âge en années
   */
  calculateAge: (birthDate) => {
    if (!birthDate) return null;
    
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  },

  /**
   * Formater une date FHIR
   * @param {string} dateString - Date au format FHIR
   * @returns {string} Date formatée
   */
  formatFhirDate: (dateString) => {
    if (!dateString) return 'Date inconnue';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  },

  /**
   * Extraire la valeur d'une observation
   * @param {Object} observation - Ressource Observation FHIR
   * @returns {string} Valeur formatée
   */
  getObservationValue: (observation) => {
    if (observation.valueQuantity) {
      return `${observation.valueQuantity.value} ${observation.valueQuantity.unit || ''}`;
    }
    if (observation.valueString) {
      return observation.valueString;
    }
    if (observation.valueCodeableConcept) {
      return observation.valueCodeableConcept.text || 
             observation.valueCodeableConcept.coding?.[0]?.display || 
             'Valeur inconnue';
    }
    return 'Valeur non spécifiée';
  },

  /**
   * Extraire les identifiants d'un patient
   * @param {Object} patient - Ressource Patient FHIR
   * @returns {Array} Liste d'identifiants formatés
   */
  getPatientIdentifiers: (patient) => {
    if (!patient.identifier || patient.identifier.length === 0) {
      return [];
    }
    
    return patient.identifier.map(id => ({
      system: id.system,
      value: id.value,
      type: id.type?.text || id.type?.coding?.[0]?.display
    }));
  }
};

// Fonction originale maintenue pour compatibilité
export async function getPatients(name = "", page = 1, count = 10, id = "", birthDate = "") {
  try {
    if (id) {
      const response = await axios.get(`${FHIR_BASE_URL}/Patient/${id}`);
      return response.data;
    }
    
    const params = {
      _getpagesoffset: (page - 1) * count,
      _count: count,
    };
    
    if (name) params.name = name;
    if (birthDate) params.birthdate = birthDate;

    const response = await axios.get(`${FHIR_BASE_URL}/Patient`, { params });
    console.log(response);
    return response.data;
  } catch (error) {
    console.error("Error fetching patients:", error);
    throw error;
  }
}

export default fhirService;