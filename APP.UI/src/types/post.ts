import ObjectService from "../services/ObjectService";
import { Active, FieldType, IField, IPage } from "./types";

export type IPost = {
  id: number;
  title: string;
  body: string;
  reactions: number;
}

export const InitialPost: IPost = {
  id: 0,
  title: '',
  body: '',
  reactions: 0 
}

const PostFields: IField[] = [
    {
        show: false,
        id: true,
        name: 'id',
        headerName: 'Id',
        minWidth: 100,
        form: true,
        label: 'Id',
        type: FieldType.Text,
        required: false
    },
    {
        show: true,
        id: false,
        name: 'title',
        headerName: 'Titulo',
        minWidth: 200,
        form: true,
        label: 'Titulo',
        type: FieldType.Text,
        required: true,
        validation: (value: string) => {
            if (value.length > 100) return 'El titulo debe tener como máximo 100 letras';
            return '';
        }
    },
    {
        show: true,
        id: false,
        name: 'body',
        headerName: 'Cuerpo',
        minWidth: 300,
        form: true,
        label: 'Cuerpo',
        type: FieldType.Multiline,
        required: true
    },
    {
        show: true,
        id: false,
        name: 'reactions',
        headerName: 'Reacciones',
        minWidth: 100,
        form: false,
        label: 'Reacciones',
        type: FieldType.Number,
        required: false
    }
]

export const PostPage: IPage = {
    name: 'Posts',
    links: [
      {
        name: 'Posts'
      }
    ],
    fields: PostFields,
    services: {
      get: ObjectService.getPosts,
      create: ObjectService.createPost
    },
    genre: 'M'
}