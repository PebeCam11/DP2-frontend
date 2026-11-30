import jwtDecode from "jwt-decode";
import { useDispatch } from "react-redux";
import { ILoginToken } from "../types";
import { initializeUserData } from "../context/slices/userSlice";

export const LoadProperties = () => {
  const dispatch = useDispatch();
  
  const lsToken = localStorage.getItem('token');
  if (lsToken) {
    const decodedToken: ILoginToken = jwtDecode(lsToken);
    const { usuario, rol } = decodedToken;
    const { id_usuario, correo, nombre, apellido_m, apellido_p } = usuario;
    dispatch(initializeUserData({ userId: id_usuario, roleId: rol.id_rol, email: correo, roleName: rol.nombre, userName: nombre + ' ' + apellido_p + ' ' + apellido_m }));
  }
  return (<></>)
}