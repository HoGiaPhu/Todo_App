import axios from 'axios';

const API_URL = 'http://localhost:5000/api/todos'; 

export const todoAPI = {
  getAll: (search = '', filter = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (filter) params.append('completed', filter);
    return axios.get(`${API_URL}?${params.toString()}`);
  },

  create: (title) => {
    return axios.post(API_URL, { title });
  },

  toggle: (id, currentStatus) => {
    return axios.put(`${API_URL}/${id}`, { completed: !currentStatus });
  },

  delete: (id) => {
    return axios.delete(`${API_URL}/${id}`);
  }
};