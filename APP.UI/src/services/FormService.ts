import axios from "axios";
import { REACT_APP_API_URL } from "../constants";
import queryString from "query-string";

const getUsers = () => {
  return axios.create({
    baseURL: REACT_APP_API_URL,
    headers: { 'content-type': 'application/json' },
    paramsSerializer: params => queryString.stringify(params),
  }).get('/usuarios/');
}

export default {
  getUsers
}