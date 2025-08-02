// frontend/src/api/api.jsx

import axios from "axios";

// Get API URL from environment variables
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8081";

// Log API URL for debugging (only in development)
if (import.meta.env.DEV) {
  // console.log("API URL:", API_URL);
}

const httpConnect = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor for debugging
if (import.meta.env.DEV) {
  httpConnect.interceptors.request.use(
    (config) => {
      // console.log("API Request:", config.method?.toUpperCase(), config.url);
      return config;
    },
    (error) => {
      console.error("API Request Error:", error);
      return Promise.reject(error);
    }
  );

  httpConnect.interceptors.response.use(
    (response) => {
      // console.log("API Response:", response.status, response.config.url);
      return response;
    },
    (error) => {
      console.error(
        "API Response Error:",
        error.response?.status,
        error.config?.url,
        error.message
      );
      return Promise.reject(error);
    }
  );
}

// API functions for all endpoints
export const api = {
  // Departments
  getDepartments: () => httpConnect.get("/api/departments"),
  createDepartment: (data) => httpConnect.post("/api/departments", data),
  updateDepartment: (uuid, data) =>
    httpConnect.put(`/api/departments/${uuid}`, data),
  deleteDepartment: (uuid) => httpConnect.delete(`/api/departments/${uuid}`),

  // Warehouses
  getWarehouses: () => httpConnect.get("/api/warehouses"),
  createWarehouse: (data) => httpConnect.post("/api/warehouses", data),
  updateWarehouse: (uuid, data) =>
    httpConnect.put(`/api/warehouses/${uuid}`, data),
  deleteWarehouse: (uuid) => httpConnect.delete(`/api/warehouses/${uuid}`),

  // Locations
  getLocations: () => httpConnect.get("/api/locations"),
  createLocation: (data) => httpConnect.post("/api/locations", data),
  updateLocation: (uuid, data) =>
    httpConnect.put(`/api/locations/${uuid}`, data),
  deleteLocation: (uuid) => httpConnect.delete(`/api/locations/${uuid}`),

  // Lots
  getLots: () => httpConnect.get("/api/lots"),
  createLot: (data) => httpConnect.post("/api/lots", data),
  updateLot: (uuid, data) => httpConnect.put(`/api/lots/${uuid}`, data),
  deleteLot: (uuid) => httpConnect.delete(`/api/lots/${uuid}`),

  // Chemicals
  getChemicals: () => httpConnect.get("/api/chemicals"),
  createChemical: (data) => httpConnect.post("/api/chemicals", data),
  updateChemical: (uuid, data) =>
    httpConnect.put(`/api/chemicals/${uuid}`, data),
  deleteChemical: (uuid) => httpConnect.delete(`/api/chemicals/${uuid}`),

  // Details Information
  getDetailsInformation: () => httpConnect.get("/api/details-information"),
  createDetailsInformation: (data) =>
    httpConnect.post("/api/details-information", data),
  updateDetailsInformation: (uuid, data) =>
    httpConnect.put(`/api/details-information/${uuid}`, data),
  deleteDetailsInformation: (uuid) =>
    httpConnect.delete(`/api/details-information/${uuid}`),

  // Chemical Lot Locations
  getChemicalLotLocations: () => httpConnect.get("/api/chemical-lot-locations"),
  createChemicalLotLocation: (data) =>
    httpConnect.post("/api/chemical-lot-locations", data),
  updateChemicalLotLocation: (uuid, data) =>
    httpConnect.put(`/api/chemical-lot-locations/${uuid}`, data),
  deleteChemicalLotLocation: (uuid) =>
    httpConnect.delete(`/api/chemical-lot-locations/${uuid}`),

  // Movement Tickets
  getMovementTickets: () => httpConnect.get("/api/movement-tickets"),
  createMovementTicket: (data) =>
    httpConnect.post("/api/movement-tickets", data),
  updateMovementTicket: (uuid, data) =>
    httpConnect.put(`/api/movement-tickets/${uuid}`, data),
  deleteMovementTicket: (uuid) =>
    httpConnect.delete(`/api/movement-tickets/${uuid}`),

  // Request Tickets
  getRequestTickets: () => httpConnect.get("/api/request-tickets"),
  createRequestTicket: (data) => httpConnect.post("/api/request-tickets", data),
  updateRequestTicket: (uuid, data) =>
    httpConnect.put(`/api/request-tickets/${uuid}`, data),
  deleteRequestTicket: (uuid) =>
    httpConnect.delete(`/api/request-tickets/${uuid}`),

  // Movement Details
  getMovementDetails: () => httpConnect.get("/api/movement-details"),
  createMovementDetail: (data) =>
    httpConnect.post("/api/movement-details", data),
  updateMovementDetail: (uuid, data) =>
    httpConnect.put(`/api/movement-details/${uuid}`, data),
  deleteMovementDetail: (uuid) =>
    httpConnect.delete(`/api/movement-details/${uuid}`),

  // Request Details
  getRequestDetails: () => httpConnect.get("/api/request-details"),
  createRequestDetail: (data) => httpConnect.post("/api/request-details", data),
  updateRequestDetail: (uuid, data) =>
    httpConnect.put(`/api/request-details/${uuid}`, data),
  deleteRequestDetail: (uuid) =>
    httpConnect.delete(`/api/request-details/${uuid}`),

  // Leftover Tickets
  getLeftoverTickets: () => httpConnect.get("/api/leftover-tickets"),
  createLeftoverTicket: (data) =>
    httpConnect.post("/api/leftover-tickets", data),
  updateLeftoverTicket: (uuid, data) =>
    httpConnect.put(`/api/leftover-tickets/${uuid}`, data),
  deleteLeftoverTicket: (uuid) =>
    httpConnect.delete(`/api/leftover-tickets/${uuid}`),

  // Leftover Details
  getLeftoverDetails: () => httpConnect.get("/api/leftover-details"),
  createLeftoverDetail: (data) =>
    httpConnect.post("/api/leftover-details", data),
  updateLeftoverDetail: (uuid, data) =>
    httpConnect.put(`/api/leftover-details/${uuid}`, data),
  deleteLeftoverDetail: (uuid) =>
    httpConnect.delete(`/api/leftover-details/${uuid}`),

  // Chemical Details Information
  getChemicalDetailsInformation: () =>
    httpConnect.get("/api/chemical-details-information"),
  createChemicalDetailsInformation: (data) =>
    httpConnect.post("/api/chemical-details-information", data),
  deleteChemicalDetailsInformation: (id_chemical, id_details_information) =>
    httpConnect.delete(
      `/api/chemical-details-information/${id_chemical}/${id_details_information}`
    ),
};

export default httpConnect;
