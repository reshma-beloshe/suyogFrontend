import axios from 'axios';

export const httpClient = axios.create({
  // baseURL: 'http://192.168.0.232:9696',
  // baseURL: 'http://192.168.0.141:9696',
  baseURL: 'http://localhost:9696',
  // baseURL: 'https://localhost:3306/',
});
export default httpClient;  