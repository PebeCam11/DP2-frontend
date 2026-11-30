import { useState, useEffect } from "react";
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Link, Radio, RadioGroup, TextField, Typography, useMediaQuery } from "@mui/material"
import { TabLayout } from "../TabLayout"
import colorConfigs from "../../configs/colorConfigs";
import { Search } from "react-bootstrap-icons";
import { axiosClient } from "../../services/axiosClient";
import { QuestionCircleFill } from "react-bootstrap-icons";
import { changeLoading } from "../../context/slices/interfaceSlice";
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify';
import { IUserData } from '../../context/slices/userSlice';
import axios from "axios";

interface Jefe {
  dni: string;
  nombres: string;
  apellido_paterno: string;
  apellido_materno: string;
  celular: string;
  correo_electronico: string;
}

interface Grupo {
  id_grupo: number;
  nombre_grupo: string;
  minimo_horas: number;
  maximo_horas: number;
  cursoxsemestre: number;
}


export const BasicInformationPage = () => {
  const dispatch = useDispatch();
  const isPhoneSize = useMediaQuery('(max-width:800px)');
  const [ collapsed, setCollapsed ] = useState<boolean>(isPhoneSize ? false : true);
  const { userName, email, roleName }: IUserData = useSelector((state: any) => state.user);
  const username = userName.toUpperCase();
  const arrayButtons = [
    () => {
      const handleClick = () => {
        if(ruc === '') toast.warning('Debe ingresar el RUC de la empresa')
        else if(razonSocial === '') toast.warning('Debe obtener la razón social de la empresa')
        else if(!editar && grupoSelected === 0) toast.warning('Debe seleccionar un grupo')
        else if(jefeDirecto.dni === '') toast.warning('Debe ingresar los datos del jefe directo')
        else if(jefeDirecto.nombres === '' || jefeDirecto.apellido_paterno === '' || jefeDirecto.apellido_materno === '' || jefeDirecto.celular === '' || jefeDirecto.correo_electronico === ''){
            toast.warning('Debe completar todos los campos del jefe directo');
        }
        else if (jefeAlterno.dni !== '' && (jefeAlterno.nombres === '' || jefeAlterno.apellido_paterno === '' || jefeAlterno.apellido_materno === '' || jefeAlterno.celular === '' || jefeAlterno.correo_electronico === '')){
          toast.warning('Debe completar todos los campos del jefe alterno');
        }
        else setOpenDialog(true);

        if(editar){
          if(jefeDirecto.dni === '') toast.warning('Debe ingresar los datos del jefe directo')
          else if(jefeDirecto.nombres === '' || jefeDirecto.apellido_paterno === '' || jefeDirecto.apellido_materno === '' || jefeDirecto.celular === '' || jefeDirecto.correo_electronico === ''){
              toast.warning('Debe completar todos los campos del jefe directo');
          }
          else if (jefeAlterno.dni !== '' && (jefeAlterno.nombres === '' || jefeAlterno.apellido_paterno === '' || jefeAlterno.apellido_materno === '' || jefeAlterno.celular === '' || jefeAlterno.correo_electronico === '')){
            toast.warning('Debe completar todos los campos del jefe alterno');
          }
          else setOpenDialog(true);
        }
      }
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Guardar
        </Button>
        
      )
    }
  ]
  const arrayButtonsEdit = [
    () => {
      const handleClick = () => {
        setEditar(false);
        getInformacionInicial();
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Cancelar
        </Button>
        
      )
    },
    () => {
      const handleClick = () => {
        if(ruc === '') toast.warning('Debe ingresar el RUC de la empresa')
        else if(razonSocial === '') toast.warning('Debe obtener la razón social de la empresa')
        else if(!editar && grupoSelected === 0) toast.warning('Debe seleccionar un grupo')
        else if(jefeDirecto.dni === '') toast.warning('Debe ingresar los datos del jefe directo')
        else if(jefeDirecto.nombres === '' || jefeDirecto.apellido_paterno === '' || jefeDirecto.apellido_materno === '' || jefeDirecto.celular === '' || jefeDirecto.correo_electronico === ''){
            toast.warning('Debe completar todos los campos del jefe directo');
        }
        else if (jefeAlterno.dni !== '' && (jefeAlterno.nombres === '' || jefeAlterno.apellido_paterno === '' || jefeAlterno.apellido_materno === '' || jefeAlterno.celular === '' || jefeAlterno.correo_electronico === '')){
          toast.warning('Debe completar todos los campos del jefe alterno');
        }
        else setOpenDialog(true);

        if(editar){
          if(jefeDirecto.dni === '') toast.warning('Debe ingresar los datos del jefe directo')
          else if(jefeDirecto.nombres === '' || jefeDirecto.apellido_paterno === '' || jefeDirecto.apellido_materno === '' || jefeDirecto.celular === '' || jefeDirecto.correo_electronico === ''){
              toast.warning('Debe completar todos los campos del jefe directo');
          }
          else if (jefeAlterno.dni !== '' && (jefeAlterno.nombres === '' || jefeAlterno.apellido_paterno === '' || jefeAlterno.apellido_materno === '' || jefeAlterno.celular === '' || jefeAlterno.correo_electronico === '')){
            toast.warning('Debe completar todos los campos del jefe alterno');
          }
          else setOpenDialog(true);
        }
      }
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Guardar
        </Button>
        
      )
    }
  ]
  const [editar, setEditar] = useState<boolean>(false);
  const arrayButtonsComp = [
    () => {
      const handleClick = () => {
        setEditar(true);
        setAbleAlterno(true);
        setAbleDirecto(true);
        setColorDirecto('#FFFFFF');
        if(jefeAlterno.dni !== '-' && jefeAlterno.dni !== '') {
          setColorAlterno('#FFFFFF');
          setAbleAlterno(true);
        }
        else {
          let jefe: Jefe = {
            dni: '',
            nombres: '',
            apellido_paterno: '',
            apellido_materno: '',
            celular: '',
            correo_electronico: '',
          }
          setJefeAlterno(jefe);
          setColorAlterno('#D9DDDC');
          setAbleAlterno(false);
        }
      }
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Editar Jefes
        </Button>
        
      )
    }
  ]
  const [razonSocial, setRazonSocial] = useState<string>('');
  const [nmbComercial, setNmbComercial] = useState<string>('');
  const [domicilio, setDomicilio] = useState<string>('');
  const [ruc, setRUC] = useState<string>('');
  const [colorDirecto, setColorDirecto] = useState<string>('#D9DDDC');
  const [colorAlterno, setColorAlterno] = useState<string>('#D9DDDC');
  const [ableDirecto, setAbleDirecto] = useState<boolean>(false);
  const [ableAlterno, setAbleAlterno] = useState<boolean>(false);
  const [grupo, setGrupo] = useState<Grupo>();
  const [completado, setCompletado] = useState<boolean>(false);
  const [matriculado, setMatriculado] = useState<boolean>(false);
  const [jefeDirecto, setJefeDirecto] = useState<Jefe>(
    {
      dni: '',
      nombres: '',
      apellido_paterno: '',
      apellido_materno: '',
      celular: '',
      correo_electronico: '',
    }
  );
  const [jefeAlterno, setJefeAlterno] = useState<Jefe>(
    {
      dni: '',
      nombres: '',
      apellido_paterno: '',
      apellido_materno: '',
      celular: '',
      correo_electronico: '',
    }
  );
  const labelStyle: React.CSSProperties = {
    fontWeight: 'bold', // Establece el texto en negrita
  };
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ grupos, setGrupos ] = useState<Grupo[]>([]);
  const [ grupoSelected, setGrupoSelected ] = useState<number>(0);
  const [ nameWidht, setNameWidth ] = useState<string>('25%');
  const [ lastWidth, setLastWidth ] = useState<string>('25%');
  const [ lastWidth2, setLastWidth2 ] = useState<string>('23%');
  const getInformacionInicial = () => {
    console.log(localStorage.getItem("token"));
    setLoading(true);
    axiosClient().get('/usuarios/bool_matriculado_en_curso/').then((response) => {
      setMatriculado(response.data);
      console.log('Matriculado:');
      console.log(response.data);
      axiosClient().get('/grupos/obtener_grupos_del_alumno/').then((response) => {
          
          console.log('Grupos:');
          console.log(response.data);
          setGrupos(response.data);
          axiosClient().get('/usuarios/informacion_basica').then((response) => {
            console.log('Información básica:');
            console.log(response.data);
            if(response.data.empresa.ruc !== ''){
              setCompletado(true);
              setRazonSocial(response.data.empresa.razon_social);
              setRUC(response.data.empresa.ruc);
              if(response.data.empresa.nombre_comercial === null) setNmbComercial('-');
              else setNmbComercial(response.data.empresa.nombre_comercial);
              setDomicilio(response.data.empresa.domicilio_fiscal);
              console.log(response.data.grupo.nombre_grupo);
              const grupo: Grupo = {
                id_grupo: 0,
                nombre_grupo: response.data.grupo.nombre_grupo,
                minimo_horas: response.data.grupo.minimo_horas,
                maximo_horas: response.data.grupo.maximo_horas,
                cursoxsemestre: response.data.grupo.cursoxsemestre,
              }
              setGrupo(grupo);
              const jefe: Jefe = {
                dni: response.data.empleadores.JEFE_DIRECTO.DNI,
                nombres: response.data.empleadores.JEFE_DIRECTO.nombre,
                apellido_paterno: response.data.empleadores.JEFE_DIRECTO.apellido_p,
                apellido_materno: response.data.empleadores.JEFE_DIRECTO.apellido_m,
                celular: response.data.empleadores.JEFE_DIRECTO.telefono,
                correo_electronico: response.data.empleadores.JEFE_DIRECTO.correo,
              }
              if(response.data.empleadores.JEFE_DIRECTO.telefono === null) jefe.celular = '-';
              setJefeDirecto(jefe);
              if(response.data.empleadores.JEFE_ALTERNO === undefined || response.data.empleadores.JEFE_ALTERNO === null){
                setJefeAlterno({
                  dni: '-',
                  nombres: '-',
                  apellido_paterno: '',
                  apellido_materno: '',
                  celular: '-',
                  correo_electronico: '-',
                });
              }
              else {
                const jefe: Jefe = {
                  dni: response.data.empleadores.JEFE_ALTERNO.DNI,
                  nombres: response.data.empleadores.JEFE_ALTERNO.nombre,
                  apellido_paterno: response.data.empleadores.JEFE_ALTERNO.apellido_p,
                  apellido_materno: response.data.empleadores.JEFE_ALTERNO.apellido_m,
                  celular: response.data.empleadores.JEFE_ALTERNO.telefono,
                  correo_electronico: response.data.empleadores.JEFE_ALTERNO.correo,
                }
                
                setJefeAlterno(jefe);
              }
            }
            setLoading(false);
          }).catch((error) => {
            console.log(error);
            setLoading(false);
          }) 
        }).catch((error) => {
          console.log(error);
          setLoading(false);
        })
     
    }).catch((error) => {
      console.log(error);
      setLoading(false);
    })
  }

  useEffect (() => {
    getInformacionInicial();
  }, []);

  const getRazonSocial = async() => {
    dispatch(changeLoading({ loading: true }));
    await axiosClient().get('/empresas/consulta_RUC?ruc='+ruc).then((response) => {
      setRazonSocial(response.data.razon_social);
      dispatch(changeLoading({ loading: false }));
      console.log(response.data);
    }).catch((error) => {
      toast.error('No se encontró ninguna empresa con el RUC proporcionado');
      console.log(error);
    })
  }

  const getJefeDirecto = async() => {
    console.log(jefeDirecto.dni);
    dispatch(changeLoading({ loading: true }));
    await axiosClient().get('/rolusuarios/info_busqueda_dni/?dniIngresado='+jefeDirecto.dni+'&tipoBusqueda=JEFE').then((response) => {
      if(response.data !== 'No se encontró ningún usuario con el DNI proporcionado'){
        setColorDirecto('#D9DDDC');
        setAbleDirecto(false);
      const jefe: Jefe = {
        dni: response.data.dni,
        nombres: response.data.nombres,
        apellido_paterno: response.data.apellido_p,
        apellido_materno: response.data.apellido_m,
        celular: response.data.celular,
        correo_electronico: response.data.correo,
      }
      setJefeDirecto(jefe);}
      else {
        setColorDirecto('#FFFFFF');
        jefeDirecto.nombres = ' ';
        jefeDirecto.apellido_paterno = ' ';
        jefeDirecto.apellido_materno = ' ';
        jefeDirecto.celular = ' ';
        jefeDirecto.correo_electronico = ' ';
        setAbleDirecto(true);
        setOpenDialogNotFound(true);
      }
      dispatch(changeLoading({ loading: false }));
      console.log(response.data);
    }).catch((error) => {
      console.log(error);
    })
  }

  const getJefeAlterno = async() => {
    dispatch(changeLoading({ loading: true }));
    await axiosClient().get('/rolusuarios/info_busqueda_dni/?dniIngresado='+jefeAlterno.dni+'&tipoBusqueda=JEFE').then((response) => {
      if(response.data !== 'No se encontró ningún usuario con el DNI proporcionado'){
        setColorAlterno('#D9DDDC');
        setAbleAlterno(false);
        const jefe: Jefe = {
          dni: response.data.dni,
          nombres: response.data.nombres,
          apellido_paterno: response.data.apellido_p,
          apellido_materno: response.data.apellido_m,
          celular: response.data.celular,
          correo_electronico: response.data.correo,
        }
        setJefeAlterno(jefe);}
        else {
          setColorAlterno('#FFFFFF');
          jefeAlterno.nombres = ' ';
          jefeAlterno.apellido_paterno = ' ';
          jefeAlterno.apellido_materno = ' ';
          jefeAlterno.celular = ' ';
          jefeAlterno.correo_electronico = ' ';
          setAbleAlterno(true);
          setOpenDialogNotFound(true);
        }
        dispatch(changeLoading({ loading: false }));
        console.log(response.data);
    }).catch((error) => {
      console.log(error);
    })
  }

  const changeRUC = (e: any) => {
    setRUC(e.target.value);
  }
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [ openDialogNotFound, setOpenDialogNotFound ] = useState<boolean>(false);
  useEffect(() => {
    if (isPhoneSize)
      setCollapsed(false);
    else
      setCollapsed(true);
  }, [isPhoneSize])
  
  const handleConfirm = async() => {
    dispatch(changeLoading({ loading: true }));
    if(jefeAlterno.dni !== ''){
      console.log('entro');
      if(!editar){
        await axiosClient().post('/rolusuarioxhorarios/informacion_inicial_alumno/', {
        RUC: ruc,
        grupo: grupoSelected,
        jefe_directo: {
          DNI: jefeDirecto.dni,
          nombre: jefeDirecto.nombres,
          apellido_p: jefeDirecto.apellido_paterno,
          apellido_m: jefeDirecto.apellido_materno,
          telefono: jefeDirecto.celular,
          correo: jefeDirecto.correo_electronico,
        },
        jefe_alterno: {
          DNI: jefeAlterno.dni,
          nombre: jefeAlterno.nombres,
          apellido_p: jefeAlterno.apellido_paterno,
          apellido_m: jefeAlterno.apellido_materno,
          telefono: jefeAlterno.celular,
          correo: jefeAlterno.correo_electronico,
        }
        }).then((response) => {
          
          setCompletado(true);
          toast.success('La información básica ha sido registrada correctamente');
          axiosClient().get('/usuarios/informacion_basica').then((response) => {
            console.log('Información básica:');
            console.log(response.data);
            if(response.data.empresa.ruc !== ''){
              setCompletado(true);
              setRazonSocial(response.data.empresa.razon_social);
              setRUC(response.data.empresa.ruc);
              if(response.data.empresa.nombre_comercial === null) setNmbComercial('-');
              else setNmbComercial(response.data.empresa.nombre_comercial);
              setDomicilio(response.data.empresa.domicilio_fiscal);
              console.log(response.data.grupo.nombre_grupo);
              const grupo: Grupo = {
                id_grupo: 0,
                nombre_grupo: response.data.grupo.nombre_grupo,
                minimo_horas: response.data.grupo.minimo_horas,
                maximo_horas: response.data.grupo.maximo_horas,
                cursoxsemestre: response.data.grupo.cursoxsemestre,
              }
              setGrupo(grupo);
              const jefe: Jefe = {
                dni: response.data.empleadores.JEFE_DIRECTO.DNI,
                nombres: response.data.empleadores.JEFE_DIRECTO.nombre,
                apellido_paterno: response.data.empleadores.JEFE_DIRECTO.apellido_p,
                apellido_materno: response.data.empleadores.JEFE_DIRECTO.apellido_m,
                celular: response.data.empleadores.JEFE_DIRECTO.telefono,
                correo_electronico: response.data.empleadores.JEFE_DIRECTO.correo,
              }
              if(response.data.empleadores.JEFE_DIRECTO.telefono === null) jefe.celular = '-';
              setJefeDirecto(jefe);
              if(response.data.empleadores.JEFE_ALTERNO === undefined || response.data.empleadores.JEFE_ALTERNO === null){
                setJefeAlterno({
                  dni: '-',
                  nombres: '-',
                  apellido_paterno: '',
                  apellido_materno: '',
                  celular: '-',
                  correo_electronico: '-',
                });
              }
              else {
                const jefe: Jefe = {
                  dni: response.data.empleadores.JEFE_ALTERNO.DNI,
                  nombres: response.data.empleadores.JEFE_ALTERNO.nombre,
                  apellido_paterno: response.data.empleadores.JEFE_ALTERNO.apellido_p,
                  apellido_materno: response.data.empleadores.JEFE_ALTERNO.apellido_m,
                  celular: response.data.empleadores.JEFE_ALTERNO.telefono,
                  correo_electronico: response.data.empleadores.JEFE_ALTERNO.correo,
                }
                
                setJefeAlterno(jefe);
              }
            }
            dispatch(changeLoading({ loading: false }));
          }).catch((error) => {
            console.log(error);
            dispatch(changeLoading({ loading: false }));
          }) 
          console.log(response.data);
        }).catch((error) => {
          dispatch(changeLoading({ loading: false }));
          console.log(error);
        })
      }
      else {
        await axiosClient().patch('/rolusuarioxhorarios/modificar_jefes/', {
          jefe_directo: {
            DNI: jefeDirecto.dni,
            nombre: jefeDirecto.nombres,
            apellido_p: jefeDirecto.apellido_paterno,
            apellido_m: jefeDirecto.apellido_materno,
            telefono: jefeDirecto.celular,
            correo: jefeDirecto.correo_electronico,
          },
          jefe_alterno: {
            DNI: jefeAlterno.dni,
            nombre: jefeAlterno.nombres,
            apellido_p: jefeAlterno.apellido_paterno,
            apellido_m: jefeAlterno.apellido_materno,
            telefono: jefeAlterno.celular,
            correo: jefeAlterno.correo_electronico,
          }
        }).then((response) => {
          
          setCompletado(true);
          toast.success('Los jefes han sido editados correctamente');
          axiosClient().get('/usuarios/informacion_basica').then((response) => {
            console.log('Información básica:');
            console.log(response.data);
            if(response.data.empresa.ruc !== ''){
              setCompletado(true);
              setRazonSocial(response.data.empresa.razon_social);
              setRUC(response.data.empresa.ruc);
              if(response.data.empresa.nombre_comercial === null) setNmbComercial('-');
              else setNmbComercial(response.data.empresa.nombre_comercial);
              setDomicilio(response.data.empresa.domicilio_fiscal);
              console.log(response.data.grupo.nombre_grupo);
              const grupo: Grupo = {
                id_grupo: 0,
                nombre_grupo: response.data.grupo.nombre_grupo,
                minimo_horas: response.data.grupo.minimo_horas,
                maximo_horas: response.data.grupo.maximo_horas,
                cursoxsemestre: response.data.grupo.cursoxsemestre,
              }
              setGrupo(grupo);
              const jefe: Jefe = {
                dni: response.data.empleadores.JEFE_DIRECTO.DNI,
                nombres: response.data.empleadores.JEFE_DIRECTO.nombre,
                apellido_paterno: response.data.empleadores.JEFE_DIRECTO.apellido_p,
                apellido_materno: response.data.empleadores.JEFE_DIRECTO.apellido_m,
                celular: response.data.empleadores.JEFE_DIRECTO.telefono,
                correo_electronico: response.data.empleadores.JEFE_DIRECTO.correo,
              }
              if(response.data.empleadores.JEFE_DIRECTO.telefono === null) jefe.celular = '-';
              setJefeDirecto(jefe);
              if(response.data.empleadores.JEFE_ALTERNO === undefined || response.data.empleadores.JEFE_ALTERNO === null){
                setJefeAlterno({
                  dni: '-',
                  nombres: '-',
                  apellido_paterno: '',
                  apellido_materno: '',
                  celular: '-',
                  correo_electronico: '-',
                });
              }
              else {
                const jefe: Jefe = {
                  dni: response.data.empleadores.JEFE_ALTERNO.DNI,
                  nombres: response.data.empleadores.JEFE_ALTERNO.nombre,
                  apellido_paterno: response.data.empleadores.JEFE_ALTERNO.apellido_p,
                  apellido_materno: response.data.empleadores.JEFE_ALTERNO.apellido_m,
                  celular: response.data.empleadores.JEFE_ALTERNO.telefono,
                  correo_electronico: response.data.empleadores.JEFE_ALTERNO.correo,
                }
                
                setJefeAlterno(jefe);
              }
            }
            dispatch(changeLoading({ loading: false }));
            setEditar(false); 
          }).catch((error) => {
            console.log(error);
            dispatch(changeLoading({ loading: false }));
          }) 
          console.log(response.data);
        }).catch((error) => {
          dispatch(changeLoading({ loading: false }));
          console.log(error);
        })
      }
    }
    else {
      console.log('no entro');
      if(!editar){
        await axiosClient().post('/rolusuarioxhorarios/informacion_inicial_alumno/', {
          RUC: ruc,
          grupo: grupoSelected,
          jefe_directo: {
            DNI: jefeDirecto.dni,
            nombre: jefeDirecto.nombres,
            apellido_p: jefeDirecto.apellido_paterno,
            apellido_m: jefeDirecto.apellido_materno,
            telefono: jefeDirecto.celular,
            correo: jefeDirecto.correo_electronico,
          }
        }).then((response) => {
          dispatch(changeLoading({ loading: false }));
          setCompletado(true);
          toast.success('La información básica ha sido editada correctamente');
          axiosClient().get('/usuarios/informacion_basica').then((response) => {
            console.log('Información básica:');
            console.log(response.data);
            if(response.data.empresa.ruc !== ''){
              setCompletado(true);
              setRazonSocial(response.data.empresa.razon_social);
              setRUC(response.data.empresa.ruc);
              if(response.data.empresa.nombre_comercial === null) setNmbComercial('-');
              else setNmbComercial(response.data.empresa.nombre_comercial);
              setDomicilio(response.data.empresa.domicilio_fiscal);
              console.log(response.data.grupo.nombre_grupo);
              const grupo: Grupo = {
                id_grupo: 0,
                nombre_grupo: response.data.grupo.nombre_grupo,
                minimo_horas: response.data.grupo.minimo_horas,
                maximo_horas: response.data.grupo.maximo_horas,
                cursoxsemestre: response.data.grupo.cursoxsemestre,
              }
              setGrupo(grupo);
              const jefe: Jefe = {
                dni: response.data.empleadores.JEFE_DIRECTO.DNI,
                nombres: response.data.empleadores.JEFE_DIRECTO.nombre,
                apellido_paterno: response.data.empleadores.JEFE_DIRECTO.apellido_p,
                apellido_materno: response.data.empleadores.JEFE_DIRECTO.apellido_m,
                celular: response.data.empleadores.JEFE_DIRECTO.telefono,
                correo_electronico: response.data.empleadores.JEFE_DIRECTO.correo,
              }
              if(response.data.empleadores.JEFE_DIRECTO.telefono === null) jefe.celular = '-';
              setJefeDirecto(jefe);
              if(response.data.empleadores.JEFE_ALTERNO === undefined || response.data.empleadores.JEFE_ALTERNO === null){
                setJefeAlterno({
                  dni: '-',
                  nombres: '-',
                  apellido_paterno: '',
                  apellido_materno: '',
                  celular: '-',
                  correo_electronico: '-',
                });
              }
              else {
                const jefe: Jefe = {
                  dni: response.data.empleadores.JEFE_ALTERNO.DNI,
                  nombres: response.data.empleadores.JEFE_ALTERNO.nombre,
                  apellido_paterno: response.data.empleadores.JEFE_ALTERNO.apellido_p,
                  apellido_materno: response.data.empleadores.JEFE_ALTERNO.apellido_m,
                  celular: response.data.empleadores.JEFE_ALTERNO.telefono,
                  correo_electronico: response.data.empleadores.JEFE_ALTERNO.correo,
                }
                
                setJefeAlterno(jefe);
              }
            }
            dispatch(changeLoading({ loading: false }));
          }).catch((error) => {
            console.log(error);
            dispatch(changeLoading({ loading: false }));
          }) 
          console.log(response.data);
        }).catch((error) => {
          dispatch(changeLoading({ loading: false }));
          console.log(error);
        })
      }
      else{
        await axiosClient().patch('/rolusuarioxhorarios/modificar_jefes/', {
          jefe_directo: {
            DNI: jefeDirecto.dni,
            nombre: jefeDirecto.nombres,
            apellido_p: jefeDirecto.apellido_paterno,
            apellido_m: jefeDirecto.apellido_materno,
            telefono: jefeDirecto.celular,
            correo: jefeDirecto.correo_electronico,
          }
        }).then((response) => {
          dispatch(changeLoading({ loading: false }));
          setEditar(false);
          setCompletado(true);
          toast.success('Los jefes han sido editados correctamente');
          axiosClient().get('/usuarios/informacion_basica').then((response) => {
            console.log('Información básica:');
            console.log(response.data);
            if(response.data.empresa.ruc !== ''){
              setCompletado(true);
              setRazonSocial(response.data.empresa.razon_social);
              setRUC(response.data.empresa.ruc);
              if(response.data.empresa.nombre_comercial === null) setNmbComercial('-');
              else setNmbComercial(response.data.empresa.nombre_comercial);
              setDomicilio(response.data.empresa.domicilio_fiscal);
              console.log(response.data.grupo.nombre_grupo);
              const grupo: Grupo = {
                id_grupo: 0,
                nombre_grupo: response.data.grupo.nombre_grupo,
                minimo_horas: response.data.grupo.minimo_horas,
                maximo_horas: response.data.grupo.maximo_horas,
                cursoxsemestre: response.data.grupo.cursoxsemestre,
              }
              setGrupo(grupo);
              const jefe: Jefe = {
                dni: response.data.empleadores.JEFE_DIRECTO.DNI,
                nombres: response.data.empleadores.JEFE_DIRECTO.nombre,
                apellido_paterno: response.data.empleadores.JEFE_DIRECTO.apellido_p,
                apellido_materno: response.data.empleadores.JEFE_DIRECTO.apellido_m,
                celular: response.data.empleadores.JEFE_DIRECTO.telefono,
                correo_electronico: response.data.empleadores.JEFE_DIRECTO.correo,
              }
              if(response.data.empleadores.JEFE_DIRECTO.telefono === null) jefe.celular = '-';
              setJefeDirecto(jefe);
              if(response.data.empleadores.JEFE_ALTERNO === undefined || response.data.empleadores.JEFE_ALTERNO === null){
                setJefeAlterno({
                  dni: '-',
                  nombres: '-',
                  apellido_paterno: '',
                  apellido_materno: '',
                  celular: '-',
                  correo_electronico: '-',
                });
              }
              else {
                const jefe: Jefe = {
                  dni: response.data.empleadores.JEFE_ALTERNO.DNI,
                  nombres: response.data.empleadores.JEFE_ALTERNO.nombre,
                  apellido_paterno: response.data.empleadores.JEFE_ALTERNO.apellido_p,
                  apellido_materno: response.data.empleadores.JEFE_ALTERNO.apellido_m,
                  celular: response.data.empleadores.JEFE_ALTERNO.telefono,
                  correo_electronico: response.data.empleadores.JEFE_ALTERNO.correo,
                }
                
                setJefeAlterno(jefe);
              }
            }
            dispatch(changeLoading({ loading: false }));
          }).catch((error) => {
            console.log(error);
            dispatch(changeLoading({ loading: false }));
          }) 
          console.log(response.data);
        }).catch((error) => {
          dispatch(changeLoading({ loading: false }));
          console.log(error);
        })
      }
    }
  }


  const setIdGrupo = (id: string) => {
    console.log('ID:');
    console.log(id);
    setGrupoSelected(parseInt(id));
    
  }

  const cleanJefeAlterno = () => {
    setJefeAlterno({
      dni: '',
      nombres: '',
      apellido_paterno: '',
      apellido_materno: '',
      celular: '',
      correo_electronico: '',
    });
    setAbleAlterno(false);
    setColorAlterno('#D9DDDC');
  }

  const cleanJefeDirecto = () => {
    setJefeDirecto({
      dni: '',
      nombres: '',
      apellido_paterno: '',
      apellido_materno: '',
      celular: '',
      correo_electronico: '',
    });
    setAbleDirecto(false);
    setColorDirecto('#D9DDDC');
  }


  return (
    <>
      {!loading && matriculado ?
      <TabLayout title="Información básica" buttons={completado && !editar ? arrayButtonsComp : (editar ? arrayButtonsEdit: arrayButtons)}>
      <Box style={{width:'100%'}}>
            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mt:3}}>Información de la empresa</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 0, mb:2 }}></Box> 
            {completado ? 
              <div>
                <Typography variant={'h6'} sx={{ fontWeight: 500}}><span style={labelStyle}>RUC:</span> {ruc}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 500}}><span style={labelStyle}>Razón social:</span> {razonSocial}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 500}}><span style={labelStyle}>Nombre comercial:</span> {nmbComercial}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 500}}><span style={labelStyle}>Domicilio fiscal:</span> {domicilio}</Typography>
              </div>
            : 
              <div style={{display:'flex', width:'100%', justifyContent: "space-between", alignItems:'center'}}>
                <div style={{display:'flex',width:'20%',
                justifyContent: "space-between", flexDirection:'column'}}>
                  <Typography variant={'h6'} sx={{ fontWeight: 500}}>RUC</Typography>
                  <TextField id="outlined-basic" size="small" variant="outlined" 
                  value={ruc}
                  onChange={(e) => {changeRUC(e)}}
                  />
                </div>
                <div style={{ display: 'flex',flex: '5%', paddingRight: '20px',justifyContent: "space-between",
                paddingTop: '25px', paddingLeft: 3,
                }}>
                    <Button
                      variant="contained"
                      color="primary"
                      sx={{
                        textTransform: 'none',
                        width: '10px',
                      }}
                      onClick={() => getRazonSocial()} 
                    >

                      <Search size={'22px'}/>
                    </Button>
                  </div>
                <div style={{display:'flex',width:'75%',
                justifyContent: "space-between", flexDirection:'column'}}>
                  <Typography variant={'h6'} sx={{ fontWeight: 500}}>Razón social</Typography>
                  <TextField id="outlined-basic" size='small' value={razonSocial} disabled variant="outlined"
                  sx={{
                    backgroundColor: '#D9DDDC', // Cambia el color de fondo a 'lightblue'
                  }}/>
                </div>
              </div>}
            
            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mt:4 }}>Grupo</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 0, mb:2 }}></Box> 
            {completado ? 
              <div>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>{grupo?.nombre_grupo} - </span> De {grupo?.minimo_horas} a {grupo?.maximo_horas} horas trabajadas</Typography>
              </div>
            : 
            <div>
              <RadioGroup onChange={
                (e) => {
                  setGrupoSelected(parseInt(e.target.value));
                }}
                value={grupoSelected}
              >
                {grupos.map((grupo) => {
                  return (
                  <FormControlLabel
                    name="id_grupo"
                    value={grupo.id_grupo}
                    control={<Radio />}
                    label={<p><span style={labelStyle}>{grupo.nombre_grupo}</span> - De {grupo.minimo_horas} a {grupo.maximo_horas} horas trabajadas</p>}
                  />
                  )})}
              </RadioGroup>
            </div>
            }
            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mt:3}}>Información del empleador</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 0, mb:2 }}></Box> 
            {completado && !editar ?
              <Box sx={{display:'flex',
                alignItems:'center', flexWrap: 'wrap'}}>
              <Box sx={{flex: "1", // Ocupar todo el espacio disponible
                  margin: "0 10px", // Espacio entre columnas
                  minWidth: "330px", marginBottom:'15px', marginTop:'11px'}}>
                <Typography sx={{ fontWeight: 700, color:'#222F40', textDecoration:'underline', marginBottom:'10px', fontSize:'16px'}}>Jefe Directo</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>DNI:</span> {jefeDirecto.dni}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>Nombres:</span> {jefeDirecto.nombres + ' ' + jefeDirecto.apellido_paterno + ' ' + jefeDirecto.apellido_materno}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>Correo electrónico:</span> {jefeDirecto.correo_electronico}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>Celular:</span> {jefeDirecto.celular}</Typography>
                </Box>
                <Box sx={{flex: "1", // Ocupar todo el espacio disponible
                      margin: "0 10px", // Espacio entre columnas
                      minWidth: "330px", }}>
                <Typography variant={'h6'} sx={{ fontWeight: 700, color:'#222F40',textDecoration:'underline', marginBottom:'10px', fontSize:'16px'}}>Jefe Alterno</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>DNI:</span> {jefeAlterno.dni}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>Nombres:</span> {jefeAlterno.nombres + ' ' + jefeAlterno.apellido_paterno + ' ' + jefeAlterno.apellido_materno}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>Correo electrónico:</span> {jefeAlterno.correo_electronico}</Typography>
                <Typography variant={'h6'} sx={{ fontWeight: 300}}><span style={labelStyle}>Celular:</span> {jefeAlterno.celular}</Typography>
                </Box>
              </Box>

            :  <div>
                <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, marginBottom: '5px'}}>Jefe Directo</Typography>
                <Link 
                    component="button"
                    variant="body2" onClick={() => {cleanJefeDirecto()}} sx={{marginBottom: '10px'}}>Limpiar datos</Link>
                { collapsed ?         
                  <div style={{display:'flex', width:'100%', alignItems:'center'}}>
                    <div style={{display:'flex',width:'20%',
                  justifyContent: "space-between", flexDirection:'column'}}>
                    <Typography variant={'h6'} sx={{ fontWeight: 500}}>DNI</Typography>
                    <TextField id="outlined-basic" size="small" variant="outlined" required
                    value={jefeDirecto.dni}
                    onChange={(e) => {setJefeDirecto({...jefeDirecto, dni: e.target.value})}}
                    />
                    </div>
                    <div style={{ display: 'flex',flex: '7%', paddingRight: '20px',justifyContent: "space-between",
                    paddingTop: '25px', paddingLeft: 3,
                    }}>
                        <Button
                          variant="contained"
                          color="primary"
                          sx={{
                            textTransform: 'none',
                            width: '10px',
                          }}
                          onClick={() => getJefeDirecto()}
                          >
                          <Search size={'22px'}/>
                        </Button>
                    </div>
                    <div style={{display:'flex',width:'25%',
                    justifyContent: "space-between", flexDirection:'column', paddingRight: '20px'}}>
                      <Typography variant={'h6'} sx={{ fontWeight: 500}}>Nombres *</Typography>
                      <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                        sx={{
                          backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                        }}
                        value={jefeDirecto.nombres}
                        onChange={(e) => {setJefeDirecto({...jefeDirecto, nombres: e.target.value})}}
                        error={jefeDirecto.nombres === '' && ableDirecto}
                        helperText={jefeDirecto.nombres === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                        onClickCapture={() => {jefeDirecto.nombres === ' ' ? setJefeDirecto({...jefeDirecto, nombres: ''}) : ''}}
                      />
                    </div>
                    <div style={{display:'flex',width:'25%',
                    justifyContent: "space-between", flexDirection:'column', paddingRight: '20px'}}>
                      <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Paterno *</Typography>

                      <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                      sx={{
                        backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                      }}
                      value={jefeDirecto.apellido_paterno}
                      onChange={(e) => {setJefeDirecto({...jefeDirecto, apellido_paterno: e.target.value})}}
                      error={jefeDirecto.apellido_paterno === '' && ableDirecto}
                      helperText={jefeDirecto.apellido_paterno === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                      onClickCapture={() => {jefeDirecto.apellido_paterno === ' ' ? setJefeDirecto({...jefeDirecto, apellido_paterno: ''}) : ''}}
                      />
                    </div>
                    <div style={{display:'flex',width:'23%',
                    justifyContent: "space-between", flexDirection:'column'}}>
                      <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Materno *</Typography>
                      
                      <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                      sx={{
                        backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                      }}
                      value={jefeDirecto.apellido_materno}
                      onChange={(e) => {setJefeDirecto({...jefeDirecto, apellido_materno: e.target.value})}}
                      error={jefeDirecto.apellido_materno === '' && ableDirecto}
                      helperText={jefeDirecto.apellido_materno === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                      onClickCapture={() => {jefeDirecto.apellido_materno === ' ' ? setJefeDirecto({...jefeDirecto, apellido_materno: ''}) : ''}}
                      />
                    </div>
                  </div>:
                  <div>
                    <div style={{display:'flex', width:'100%', alignItems:'center'}}>
                    <div style={{display:'flex',width:'20%',
                    justifyContent: "space-between", flexDirection:'column'}}>
                      <Typography variant={'h6'} sx={{ fontWeight: 500}}>DNI</Typography>
                      <TextField id="outlined-basic" size="small" variant="outlined" required
                      value={jefeDirecto.dni}
                      onChange={(e) => {setJefeDirecto({...jefeDirecto, dni: e.target.value})}}
                      />
                      </div>
                    <div style={{ display: 'flex',flex: '7%', paddingRight: '20px',justifyContent: "space-between",
                    paddingTop: '25px', paddingLeft: 3,
                    }}>
                        <Button
                          variant="contained"
                          color="primary"
                          sx={{
                            textTransform: 'none',
                            width: '10px',
                          }}
                          onClick={() => getJefeDirecto()}
                          >
                          <Search size={'22px'}/>
                        </Button>
                    </div>
                    <div style={{display:'flex',width:'73%',
                    justifyContent: "space-between", flexDirection:'column'}}>
                      <Typography variant={'h6'} sx={{ fontWeight: 500}}>Nombres *</Typography>
                      <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                        sx={{
                          backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                        }}
                        value={jefeDirecto.nombres}
                        onChange={(e) => {setJefeDirecto({...jefeDirecto, nombres: e.target.value})}}
                        error={jefeDirecto.nombres === '' && ableDirecto}
                        helperText={jefeDirecto.nombres === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                        onClickCapture={() => {jefeDirecto.nombres === ' ' ? setJefeDirecto({...jefeDirecto, nombres: ''}) : ''}}
                      />
                    </div>
                    
                    </div>
                    <div style={{display:'flex', width:'100%', alignItems:'center', marginTop:'15px'}}>
                      <div style={{display:'flex',width:'50%',
                      justifyContent: "space-between", flexDirection:'column', paddingRight: '20px'}}>
                        <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Paterno *</Typography>

                        <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                        sx={{
                          backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                        }}
                        value={jefeDirecto.apellido_paterno}
                        onChange={(e) => {setJefeDirecto({...jefeDirecto, apellido_paterno: e.target.value})}}
                        error={jefeDirecto.apellido_paterno === '' && ableDirecto}
                        helperText={jefeDirecto.apellido_paterno === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                        onClickCapture={() => {jefeDirecto.apellido_paterno === ' ' ? setJefeDirecto({...jefeDirecto, apellido_paterno: ''}) : ''}}
                        />
                      </div>
                      <div style={{display:'flex',width:'50%',
                      justifyContent: "space-between", flexDirection:'column'}}>
                        <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Materno *</Typography>
                        
                        <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                        sx={{
                          backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                        }}
                        value={jefeDirecto.apellido_materno}
                        onChange={(e) => {setJefeDirecto({...jefeDirecto, apellido_materno: e.target.value})}}
                        error={jefeDirecto.apellido_materno === '' && ableDirecto}
                        helperText={jefeDirecto.apellido_materno === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                        onClickCapture={() => {jefeDirecto.apellido_materno === ' ' ? setJefeDirecto({...jefeDirecto, apellido_materno: ''}) : ''}}
                        />
                      </div>
                    </div>
                  </div>
                }

                <div style={{display:'flex', width:'100%', alignItems: 'center',
                justifyContent: "space-between", marginTop:'15px'}}>
                <div style={{display:'flex',width:'25%',
                justifyContent: "space-between", flexDirection:'column'}}>
                  <Typography variant={'h6'} sx={{ fontWeight: 500}}>Celular *</Typography>
                  <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                  sx={{
                    backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                  }}
                  value={jefeDirecto.celular}
                  onChange={(e) => {setJefeDirecto({...jefeDirecto, celular: e.target.value})}}
                  error={jefeDirecto.celular === '' && ableDirecto}
                  helperText={jefeDirecto.celular === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                  onClickCapture={() => {jefeDirecto.celular === ' ' ? setJefeDirecto({...jefeDirecto, celular: ''}) : ''}}
                  />
                </div>
                <div style={{display:'flex',width:'75%',
                justifyContent: "space-between", flexDirection:'column', paddingLeft: '30px'}}>
                  <Typography variant={'h6'} sx={{ fontWeight: 500}}>Correo electrónico *</Typography>
                  <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableDirecto ? true : false} required
                  sx={{
                    backgroundColor: colorDirecto, // Cambia el color de fondo a 'lightblue'
                  }}
                  value={jefeDirecto.correo_electronico}
                  onChange={(e) => {setJefeDirecto({...jefeDirecto, correo_electronico: e.target.value})}}
                  error={jefeDirecto.correo_electronico === '' && ableDirecto}
                  helperText={jefeDirecto.correo_electronico === '' && ableDirecto ? 'Este campo es obligatorio' : ''}
                  onClickCapture={() => {jefeDirecto.correo_electronico === ' ' ? setJefeDirecto({...jefeDirecto, correo_electronico: ''}) : ''}}
                  />
                </div>
                
                </div>
                
                  <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, marginBotton:'5px', marginTop:'10px'}}>Jefe Alterno (opcional)</Typography>
                  <Link 
                    component="button"
                    variant="body2" onClick={() => {cleanJefeAlterno()}} sx={{marginBottom: '10px'}}>Limpiar datos</Link>
                  
                
                { collapsed ? 
                  <div style={{display:'flex', width:'100%', alignItems:'center'}}>
                  <div style={{display:'flex',width:'20%',
                  justifyContent: "space-between", flexDirection:'column'}}>
                    <Typography variant={'h6'} sx={{ fontWeight: 500}}>DNI</Typography>
                    <TextField id="outlined-basic" size="small" variant="outlined" required
                    value={jefeAlterno.dni}
                    onChange={(e) => {setJefeAlterno({...jefeAlterno, dni: e.target.value})}}
                    />
                    </div>
                  <div style={{ display: 'flex',flex: '7%', paddingRight: '20px',justifyContent: "space-between",
                  paddingTop: '25px', paddingLeft: 3,
                  }}>
                      <Button
                        variant="contained"
                        color="primary"
                        sx={{
                          textTransform: 'none',
                          width: '10px',
                        }}
                        onClick={() => getJefeAlterno()}
                        >
                        <Search size={'22px'}/>
                      </Button>
                  </div>
                  <div style={{display:'flex',width:'25%',
                  justifyContent: "space-between", flexDirection:'column', paddingRight: '20px'}}>
                    <Typography variant={'h6'} sx={{ fontWeight: 500}}>Nombres {ableAlterno ? '*' : ''}</Typography>
                    <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableAlterno ? true : false} required
                      sx={{
                        backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                      }}
                      value={jefeAlterno.nombres}
                      onChange={(e) => {setJefeAlterno({...jefeAlterno, nombres: e.target.value})}}
                      error={jefeAlterno.nombres === '' && ableAlterno}
                      helperText={jefeAlterno.nombres === '' && ableAlterno ? 'Este campo es obligatorio' : ''}
                      onClickCapture={() => {jefeAlterno.nombres === ' ' ? setJefeAlterno({...jefeAlterno, nombres: ''}) : ''}}
                    />
                  </div>
                  <div style={{display:'flex',width:'25%',
                  justifyContent: "space-between", flexDirection:'column', paddingRight: '20px'}}>
                    <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Paterno {ableAlterno ? '*' : ''}</Typography>

                    <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableAlterno ? true : false} required
                    sx={{
                      backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                    }}
                    value={jefeAlterno.apellido_paterno}
                    onChange={(e) => {setJefeAlterno({...jefeAlterno, apellido_paterno: e.target.value})}}
                    error={jefeAlterno.apellido_paterno === '' && ableAlterno}
                    helperText={jefeAlterno.apellido_paterno === '' && ableAlterno ? 'Este campo es obligatorio' : ''}
                    onClickCapture={() => {jefeAlterno.apellido_paterno === ' ' ? setJefeAlterno({...jefeAlterno, apellido_paterno: ''}) : ''} }
                    />
                  </div>
                  <div style={{display:'flex',width:'23%',
                  justifyContent: "space-between", flexDirection:'column'}}>
                    <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Materno {ableAlterno ? '*' : ''}</Typography>
                    
                    <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableAlterno ? true : false} required
                    sx={{
                      backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                    }}
                    value={jefeAlterno.apellido_materno}
                    onChange={(e) => {setJefeAlterno({...jefeAlterno, apellido_materno: e.target.value})}}
                    error={jefeAlterno.apellido_materno === '' && ableAlterno}
                    helperText={jefeAlterno.apellido_materno === '' && ableAlterno ? 'Este campo es obligatorio' : ''}
                    onClickCapture={() => {jefeAlterno.apellido_materno === ' ' ? setJefeAlterno({...jefeAlterno, apellido_materno: ''}) : ''}}
                    />
                  </div>
                  </div> :
                  <div> 
                    <div style={{display:'flex', width:'100%', alignItems:'center'}}>
                    <div style={{display:'flex',width:'20%',
                    justifyContent: "space-between", flexDirection:'column'}}>
                      <Typography variant={'h6'} sx={{ fontWeight: 500}}>DNI</Typography>
                      <TextField id="outlined-basic" size="small" variant="outlined" required
                      value={jefeAlterno.dni}
                      onChange={(e) => {setJefeAlterno({...jefeAlterno, dni: e.target.value})}}
                      />
                      </div>
                    <div style={{ display: 'flex',flex: '7%', paddingRight: '20px',justifyContent: "space-between",
                    paddingTop: '25px', paddingLeft: 3,
                    }}>
                        <Button
                          variant="contained"
                          color="primary"
                          sx={{
                            textTransform: 'none',
                            width: '10px',
                          }}
                          onClick={() => getJefeAlterno()}
                          >
                          <Search size={'22px'}/>
                        </Button>
                    </div>
                    <div style={{display:'flex',width:'73%',
                    justifyContent: "space-between", flexDirection:'column'}}>
                      <Typography variant={'h6'} sx={{ fontWeight: 500}}>Nombres {ableAlterno ? '*' : ''}</Typography>
                      <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableAlterno ? true : false} required
                        sx={{
                          backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                        }}
                        value={jefeAlterno.nombres}
                        onChange={(e) => {setJefeAlterno({...jefeAlterno, nombres: e.target.value})}}
                        error={jefeAlterno.nombres === '' && ableAlterno}
                        helperText={jefeAlterno.nombres === '' && ableAlterno ? 'Este campo es obligatorio' : ''}
                        onClickCapture={() => {jefeAlterno.nombres === ' ' ? setJefeAlterno({...jefeAlterno, nombres: ''}) : ''}}
                      />
                    </div>
                    
                    </div>
                    <div style={{display:'flex', width:'100%', alignItems:'center'}}>
                      <div style={{display:'flex',width:'50%',
                      justifyContent: "space-between", flexDirection:'column', paddingRight: '20px'}}>
                        <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Paterno {ableAlterno ? '*' : ''}</Typography>

                        <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableAlterno ? true : false} required
                        sx={{
                          backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                        }}
                        value={jefeAlterno.apellido_paterno}
                        onChange={(e) => {setJefeAlterno({...jefeAlterno, apellido_paterno: e.target.value})}}
                        onClickCapture={() => {jefeAlterno.apellido_paterno === ' ' ? setJefeAlterno({...jefeAlterno, apellido_paterno: ''}) : ''}}
                        />
                      </div>
                      <div style={{display:'flex',width:'50%',
                      justifyContent: "space-between", flexDirection:'column', marginTop:'15px'}}>
                        <Typography variant={'h6'} sx={{ fontWeight: 500}}>Apellido Materno {ableAlterno ? '*' : ''}</Typography>
                        
                        <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableAlterno ? true : false} required
                        sx={{
                          backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                        }}
                        value={jefeAlterno.apellido_materno}
                        onChange={(e) => {setJefeAlterno({...jefeAlterno, apellido_materno: e.target.value})}}
                        error={jefeAlterno.apellido_materno === '' && ableAlterno}
                        helperText={jefeAlterno.apellido_materno === '' && ableAlterno ? 'Este campo es obligatorio' : ''}
                        onClickCapture={() => {jefeAlterno.apellido_materno === ' ' ? setJefeAlterno({...jefeAlterno, apellido_materno: ''}) : ''}}
                        />
                      </div>
                    </div>
                  </div>
                }
                <div style={{display:'flex', width:'100%', alignItems: 'center',
                justifyContent: "space-between", marginTop:'15px'}}>
                <div style={{display:'flex',width:'25%',
                justifyContent: "space-between", flexDirection:'column'}}>
                  <Typography variant={'h6'} sx={{ fontWeight: 500}}>Celular {ableAlterno ? '*' : ''}</Typography>
                  <TextField id="outlined-basic" size="small" variant="outlined" disabled = {!ableAlterno ? true : false} required
                  sx={{
                    backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                  }}
                  value={jefeAlterno.celular}
                  onChange={(e) => {setJefeAlterno({...jefeAlterno, celular: e.target.value})}}
                  error={jefeAlterno.celular === '' && ableAlterno}
                  helperText={jefeAlterno.celular === '' && ableAlterno ? 'Este campo es obligatorio' : ''}
                  onClickCapture={() => {jefeAlterno.celular === ' ' ? setJefeAlterno({...jefeAlterno, celular: ''}) : ''}}
                  />
                </div>
                <div style={{display:'flex',width:'75%',
                justifyContent: "space-between", flexDirection:'column', paddingLeft: '30px'}}>
                  <Typography variant={'h6'} sx={{ fontWeight: 500}}>Correo electrónico {ableAlterno ? '*' : ''}</Typography>
                  <TextField id="outlined-basic" size="small" variant="outlined" disabled= {!ableAlterno ? true : false} required
                  sx={{
                    backgroundColor: colorAlterno, // Cambia el color de fondo a 'lightblue'
                  }}
                  value={jefeAlterno.correo_electronico}
                  onChange={(e) => {setJefeAlterno({...jefeAlterno, correo_electronico: e.target.value})}}
                  error={jefeAlterno.correo_electronico === '' && ableAlterno}
                  helperText={jefeAlterno.correo_electronico === '' && ableAlterno ? 'Este campo es obligatorio' : ''}
                  onClickCapture={() => {jefeAlterno.correo_electronico === ' ' ? setJefeAlterno({...jefeAlterno, correo_electronico: ''}) : ''}}
                  />
                </div>
                </div>
                {
                  openDialog &&
                  <Dialog
                    open={ openDialog }
                    onClose={() => setOpenDialog(false)}
                  >
                    <DialogTitle>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Confirmación
                      </Typography>
                    </DialogTitle>
                    <DialogContent>
                      <Typography align="justify">
                        Yo, {username}, otorgo mi consentimiento 
                        para confirmar la veracidad de la información proporcionada en 
                        este formulario y garantizo que dicha información 
                        será tratada de manera confidencial. Además, entiendo que en caso 
                        de no cumplir con este compromiso, podré estar sujeto a posibles acciones 
                        disciplinarias que puedan derivarse en mi contra.
                      </Typography>
                    </DialogContent>
                    <DialogActions>
                      <Button 
                        variant="outlined"
                        color="primary"
                        sx={{
                          textTransform: 'capitalize'
                        }}
                        onClick={() => setOpenDialog(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        variant="contained"
                        color="primary"
                        sx={{
                          textTransform: 'capitalize'
                        }} 
                        onClick={() => { setOpenDialog(false); handleConfirm(); }}
                      >
                        Aceptar y Continuar
                      </Button>
                    </DialogActions>
                  </Dialog>
                }
                {
                  openDialogNotFound &&
                  <Dialog
                    open={ openDialogNotFound }
                    onClose={() => setOpenDialogNotFound(false)}
                  >
                    <DialogTitle>
                          <Typography variant="h6" sx={{ fontWeight: 600}}>
                          Empleador no registrado
                          </Typography>
                        
                    </DialogTitle>
                    <DialogContent>
                      <Typography>
                      El empleador que está buscando no se encuentra registrado en nuestra 
                      base de datos. Por favor, ingrese su información personal.
                      </Typography>
                    </DialogContent>
                    <DialogActions>
                      <Button
                        variant="contained"
                        color="primary"
                        sx={{
                          textTransform: 'capitalize'
                        }} 
                        onClick={() => { setOpenDialogNotFound(false);}}
                      >
                        Continuar
                      </Button>
                    </DialogActions>
                  </Dialog>
                }
          
              </div>
            }
        </Box>
        </TabLayout>
        : !loading && !matriculado ? 
        <div style={{display:'flex', width:'100%', justifyContent:'center', alignItems:'center', marginTop:'50px'}}>
          <Typography variant={'h6'} sx={{ fontWeight: 700}}>Usted no se encuentra matriculado en ningún curso</Typography>
        </div>
        : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
      } 
      
    </>
  )
}