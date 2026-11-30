import axios from 'axios'
import queryString from 'query-string'
import { REACT_APP_API_URL } from '../constants'

export const axiosClient = () => {
  const expire_time = localStorage.getItem("expire_time")
  let token

  if(parseInt(expire_time ? expire_time : "0") >= Date.now()){
    localStorage.setItem("expire_time", `${Date.now() + 3600000}`)
    token = localStorage.getItem("token"); // Obtener el token del localStorage
  } else {
    token = ""
    //Modal de extender o cerrar sesión
    localStorage.removeItem('token');
    window.location.href = '/Login';
  }

  return axios.create({
    baseURL: REACT_APP_API_URL,
    headers: {
      'Content-Type': 'application/json',
      'Token-Access': token, // Usar el token obtenido del localStorage
    },
    paramsSerializer: params => queryString.stringify(params),
  });
};