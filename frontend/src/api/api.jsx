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

// Add authorization header to all requests if token exists
httpConnect.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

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
  // ================== AUTHENTICATION ==================
  login: async (data) => {
    const response = await httpConnect.post("/auth/login", data);
    return response.data;
  },
  getUserProfile: async () => {
    const token = localStorage.getItem("token");
    const response = await httpConnect.get("/auth/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  },
  // ================== DEPARTMENTS ==================
  getDepartments: async () => {
    const response = await httpConnect.get("/departments");
    return response.data;
  },
  getDepartment: async (uuid) => {
    const response = await httpConnect.get(`/departments/${uuid}`);
    return response.data;
  },
  createDepartment: async (data) => {
    const response = await httpConnect.post("/departments", data);
    return response.data;
  },
  updateDepartment: async (uuid, data) => {
    const response = await httpConnect.put(`/departments/${uuid}`, data);
    return response.data;
  },
  deleteDepartment: async (uuid) => {
    const response = await httpConnect.delete(`/departments/${uuid}`);
    return response.data;
  },

  // ================== WAREHOUSES ==================
  getWarehouses: async () => {
    const response = await httpConnect.get("/warehouses");
    return response.data;
  },
  getWarehouse: async (uuid) => {
    const response = await httpConnect.get(`/warehouses/${uuid}`);
    return response.data;
  },
  createWarehouse: async (data) => {
    const response = await httpConnect.post("/warehouses", data);
    return response.data;
  },
  updateWarehouse: async (uuid, data) => {
    const response = await httpConnect.put(`/warehouses/${uuid}`, data);
    return response.data;
  },
  deleteWarehouse: async (uuid) => {
    const response = await httpConnect.delete(`/warehouses/${uuid}`);
    return response.data;
  },

  // ================== LOCATIONS ==================
  getLocations: async () => {
    const response = await httpConnect.get("/locations");
    return response.data;
  },
  getLocation: async (uuid) => {
    const response = await httpConnect.get(`/locations/${uuid}`);
    return response.data;
  },
  createLocation: async (data) => {
    const response = await httpConnect.post("/locations", data);
    return response.data;
  },
  updateLocation: async (uuid, data) => {
    const response = await httpConnect.put(`/locations/${uuid}`, data);
    return response.data;
  },
  deleteLocation: async (uuid) => {
    const response = await httpConnect.delete(`/locations/${uuid}`);
    return response.data;
  },

  // ================== CHEMICALS ==================
  getChemicals: async () => {
    const response = await httpConnect.get("/chemicals");
    return response.data;
  },
  getChemical: async (uuid) => {
    const response = await httpConnect.get(`/chemicals/${uuid}`);
    return response.data;
  },
  createChemical: async (data) => {
    const response = await httpConnect.post("/chemicals", data);
    return response.data;
  },
  updateChemical: async (uuid, data) => {
    const response = await httpConnect.put(`/chemicals/${uuid}`, data);
    return response.data;
  },
  deleteChemical: async (uuid) => {
    const response = await httpConnect.delete(`/chemicals/${uuid}`);
    return response.data;
  },

  // ================== EXIM TICKETS ==================
  getEximTickets: async () => {
    const response = await httpConnect.get("/exim-tickets");
    return response.data;
  },
  getEximTicket: async (uuid) => {
    const response = await httpConnect.get(`/exim-tickets/${uuid}`);
    return response.data;
  },
  createEximTicket: async (data) => {
    const response = await httpConnect.post("/exim-tickets", data);
    return response.data;
  },
  updateEximTicket: async (uuid, data) => {
    const response = await httpConnect.put(`/exim-tickets/${uuid}`, data);
    return response.data;
  },
  deleteEximTicket: async (uuid) => {
    const response = await httpConnect.delete(`/exim-tickets/${uuid}`);
    return response.data;
  },

  // ================== EXIM DETAILS ==================
  getEximDetails: async () => {
    const response = await httpConnect.get("/exim-details");
    return response.data;
  },
  getEximDetail: async (uuid) => {
    const response = await httpConnect.get(`/exim-details/${uuid}`);
    return response.data;
  },
  createEximDetail: async (data) => {
    const response = await httpConnect.post("/exim-details", data);
    return response.data;
  },
  updateEximDetail: async (uuid, data) => {
    const response = await httpConnect.put(`/exim-details/${uuid}`, data);
    return response.data;
  },
  deleteEximDetail: async (uuid) => {
    const response = await httpConnect.delete(`/exim-details/${uuid}`);
    return response.data;
  },

  // ================== CHEMICAL LOCATIONS ==================
  getChemicalLocations: async () => {
    const response = await httpConnect.get("/chemical-locations");
    return response.data;
  },
  getChemicalLocation: async (uuid) => {
    const response = await httpConnect.get(`/chemical-locations/${uuid}`);
    return response.data;
  },
  createChemicalLocation: async (data) => {
    const response = await httpConnect.post("/chemical-locations", data);
    return response.data;
  },
  updateChemicalLocation: async (uuid, data) => {
    const response = await httpConnect.put(`/chemical-locations/${uuid}`, data);
    return response.data;
  },
  deleteChemicalLocation: async (uuid) => {
    const response = await httpConnect.delete(`/chemical-locations/${uuid}`);
    return response.data;
  },
};

export default httpConnect;
