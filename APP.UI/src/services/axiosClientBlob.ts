import axios from 'axios'
import queryString from 'query-string'
import { REACT_APP_API_URL } from '../constants'


export const axiosClientBlob = () => {
    const token = localStorage.getItem("token"); // Obtener el token del localStorage
    return axios.create({
      baseURL: REACT_APP_API_URL,
      responseType: 'blob',
      headers: {
        //'Content-Type': 'blob',
        'Token-Access': token, // Usar el token obtenido del localStorage
      },
      /*
      onDownloadProgress: (progressEvent) => {
       // const total = parseFloat(progressEvent.currentTarget.responseHeaders['Content-Length'])
        let percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total); 
    },*/
      paramsSerializer: params => queryString.stringify(params),
    });
  };