import ObjectService from "../services/ObjectService";
import { FieldType, IField, IPage } from ".";
import axios from "axios";

export type IComment = {
    id: number;
    body: string;
    postId: number;
}

export const InitialComment: IComment = {
    id: 0,
    body: '',
    postId: 0
}

const CommentFields: IField[] = [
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
        name: 'body',
        headerName: 'Body',
        minWidth: 300,
        form: true,
        label: 'Body',
        type: FieldType.Multiline,
        required: true
    },
    {
        show: true,
        id: false,
        name: 'postId',
        headerName: 'Post Id',
        minWidth: 100,
        form: true,
        label: 'Post',
        type: FieldType.SingleChoice,
        required: true,
        optionsConfig : {
            getOptions: () => {
                return axios.get(`https://dummyjson.com/posts`)
            },
            optionsName: 'posts',
            optionsText: 'title'
        }
    }
] 

export const CommentPage: IPage = {
    name: 'Comments',
    links: [
      {
        name: 'Comments'
      }
    ],
    fields: CommentFields,
    services: {
      get: ObjectService.getComments
    },
    genre: 'M'
}