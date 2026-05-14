import axios from 'axios';
import { storage } from './storage'; // Import de l'instance centralisée

const API = axios.create({
  baseURL: 'http://192.168.4.150:3000/flash_rdv',
});

API.interceptors.request.use((config) => {
  const token = storage.getString('token'); 
  
  // DEBUG : Affiche ça dans ton terminal Metro
  console.log(`🚀 Appel API : ${config.url} | Token présent : ${!!token}`);
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;