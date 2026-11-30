export interface ILoginToken {
  especialidad?: ISpecialty;
  descripcion?: string;
  grupo: any[];
  psp: any[];
  id_perfil: number;
  perfil: string;
  rol: IRole;
  usuario: IUser;
}

interface ISpecialty {
  facultad: number;
  id_especialidad: number;
  nombre: string;
}

interface IRole {
  codigo: string;
  descripcion: string;
  entregable: any[];
  id_rol: number;
  nombre: string;
}

interface IUser {
  apellido_m: string;
  apellido_p: string;
  contrasenha: string;
  correo: string;
  id_usuario: number;
  nombre: string;
}