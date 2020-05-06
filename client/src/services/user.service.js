import axios from 'axios';
import authHeader from './auth-header';

//const API_URL = 'http://localhost:8080/api/test/';
const API_URL = 'https://localhost:8989/api/test/';

class UserService {
  getPublicContent() {
    return axios.get(API_URL + 'all');
  }

  getUserBoard() {
    return axios.get(API_URL + 'user', { headers: authHeader() });
  }

  getModeratorBoard() {
    return axios.get(API_URL + 'mod', { headers: authHeader() });
  }

  getAdminBoard() {
    return axios.get('https://localhost:8989/api/channels', { headers: authHeader() });
    //return axios.get(API_URL + 'admin', { headers: authHeader() });
  }

  // getChannels() {
  //   return axios.get('https://localhost:8989/api/channels', { headers: authHeader() });
  // }
}

export default new UserService();
