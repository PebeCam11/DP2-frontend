import axios from 'axios'
import { REACT_APP_API_URL } from '../constants';
import queryString from 'query-string';

const createPost = (data: any) => {
  return axios.post(`https://dummyjson.com/posts/add`, JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json'}
  })
}

const getPosts = () => {
  return axios.get(`https://dummyjson.com/posts`);
}

const getComments = () => {
  return axios.get(`https://dummyjson.com/comments`);
}

const getUsers = () => {
  return axios.create({
    baseURL: REACT_APP_API_URL,
    headers: { 'content-type': 'application/json' },
    paramsSerializer: params => queryString.stringify(params),
  }).get('/usuarios/');
}

export default {
  getPosts,
  createPost,
  getComments,
  getUsers
}