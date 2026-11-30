import { AxiosResponse } from "axios";
import { IStyledField, IStyledPage, IStyledServices } from ".";
import ObjectService from "../services/ObjectService";

export type IStyledPost = {
  id: number;
  title: string;
  body: string;
  reactions: number;
}

export const InitialPost: IStyledPost = {
  id: 0,
  title: '',
  body: '',
  reactions: 0 
}

const postFields: IStyledField[] = [
  {
    name: 'id',
    id: true,
    width: 0
  },
  {
    name: 'title',
    id: false,
    width: 1
  }
]

const postServices: IStyledServices = {
  get: ObjectService.getPosts
}

export const StyledPostPage: IStyledPage = {
  name: 'Posts',
  links: [
    {
      name: 'Posts'
    }
  ],
  fields: postFields,
  services: {
    get: ObjectService.getPosts
  },
  onClickItemURL: 'comentarios'
}