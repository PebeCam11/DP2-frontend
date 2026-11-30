import axios from "axios";
import { REACT_APP_API_URL } from "../constants";
import queryString from "query-string";

export const axiosLogin = (correo: string) => {
    return axios.create({
        baseURL: REACT_APP_API_URL,
        headers: { 'content-type': 'application/json' },
        paramsSerializer: params => queryString.stringify(params),
    }).get('/rolusuarios/get_by_email/', {params: {correo}});
}