import { AxiosResponse } from "axios";
import ObjectService from "../services/ObjectService";

// Tipos para plantilla de listado tipo tabla

export enum FieldType {
  Text = 'text',
  Multiline = 'multiline',
  SingleChoice = 'singleChoice',
  Number = 'number',
  Checkbox = 'checkbox',
  Date = 'date'
}

export enum Role {
  Admin = 'Administrador',
  Alumno = 'Alumno',
  Supervisor = 'Supervisor',
  Coordinador = 'Coordinador',
  UsuarioFci = 'Usuario FCI',
  Empleador = 'Empleador'
}

export type IField = {
  name: string;
  id: boolean;
  show: boolean;
  headerName: string;
  minWidth: number;
  disabled?: boolean;
  form: boolean;
  label: string;
  type: FieldType;
  required: boolean;
  showPhone?: boolean;

  helperText?: string;

  validation?: (value: any) => string;
  
  optionsConfig?: {
    options?:  { label: string; value: string }[];
    getOptions: () => Promise<AxiosResponse<any, any>>;
    optionsName?: string;
    optionsText: string|string[];
    optionsId: string;
  }

  checkboxOptions?: string[];
}

export type IServices = {
  get: () => Promise<AxiosResponse<any, any>>;
  create?: (object: any) => Promise<AxiosResponse<any, any>>;
  edit?: (object: any) => Promise<AxiosResponse<any, any>>;
  delete?: (id: number) => Promise<AxiosResponse<any, any>>;
}

export type IPage = {
  name: string;
  links: IBreadLink[];
  fields: IField[];
  services: IServices;
  genre: 'F'|'M';
}

// Tipos para plantilla de listado tipo Paideia

export type IStyledField = {
  name: string;
  id: boolean;
  width: number; // Percentage
  customViewField?: (value: any) => JSX.Element;
}

export type IStyledServices = {
  get: () => Promise<AxiosResponse<any, any>>;
  filter?: (object: any) => Promise<AxiosResponse<any, any>>;
}

export type IStyledPage = {
  name: string;
  links: IBreadLink[];
  fields: IStyledField[];
  services: IStyledServices;

  // isCollapsible?: boolean;
  // collapseOptionsName?: string;
  // collapseFields?: IStyledField;

  onClickItemURL?: string;
}

// Otros

export const Active: IField = {
  show: false,
  id: false,
  name: 'Activo',
  headerName: '',
  minWidth: 150,
  form: false,
  label: '',
  type: FieldType.Number,
  required: false
}

export enum PanelType {
  edit = 'edit',
  create = 'create',
  filter = 'filter'
}

export type IBreadLink = {
  name: string;
  path?: string;
}

export type IColumn = {
  field: string;
  headerName: string;
  minWidth: number;
  showPhone?: boolean;
}