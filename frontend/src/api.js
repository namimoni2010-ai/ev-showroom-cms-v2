import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);

// Customers
export const addCustomer = (data) => API.post('/customers', data);
export const getCustomers = () => API.get('/customers');
export const searchCustomers = (q) => API.get(`/customers/search?q=${q}`);
export const getCustomerById = (id) => API.get(`/customers/${id}`);

// Sales
export const addSale = (data) => API.post('/sales', data);
export const getSales = () => API.get('/sales');
export const getSalesByCustomer = (id) => API.get(`/sales/customer/${id}`);
export const updateSalePayment = (id, data) => API.put(`/sales/${id}/payment`, data);

// Services
export const addService = (data) => API.post('/services', data);
export const getServices = () => API.get('/services');
export const getServicesByCustomer = (id) => API.get(`/services/customer/${id}`);
export const updateServicePayment = (id, data) => API.put(`/services/${id}/payment`, data);

// Dashboard
export const getDashboardStats = () => API.get('/dashboard-stats');

// Vehicles
export const addVehicle = (data) => API.post('/vehicles', data);
export const getVehicles = () => API.get('/vehicles');
export const updateVehicle = (id, data) => API.put(`/vehicles/${id}`, data);
export const deleteVehicle = (id) => API.delete(`/vehicles/${id}`);

// Spares
export const addSpare = (data) => API.post('/spares', data);
export const getSpares = () => API.get('/spares');
export const updateSpare = (id, data) => API.put(`/spares/${id}`, data);
export const deleteSpare = (id) => API.delete(`/spares/${id}`);

export default API;
