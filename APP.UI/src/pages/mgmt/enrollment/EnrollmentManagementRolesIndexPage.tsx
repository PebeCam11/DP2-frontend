import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Box, Paper, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent, Typography, useMediaQuery} from '@mui/material';
import { useSelector } from 'react-redux';
import { ErrorPage } from '../../ErrorPage';
import { IUserData } from '../../../context/slices/userSlice';
import { useDispatch } from 'react-redux';
import Student from "../../../assets/Student.png";
import Supervisor from "../../../assets/Supervisor.png";
import colorConfigs from '../../../configs/colorConfigs';
import { axiosClient } from '../../../services/axiosClient';
import { TabLayout } from '../../TabLayout';
export const EnrollmentManagementRolesIndexPage = () => {

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const {roleName} : IUserData = useSelector((state: any) => state.user);
  const {idHorario} = useParams();
  if(!parseInt(idHorario ?? "")) return (<ErrorPage/>);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [idSupervisor, setIdSupervisor] = React.useState<number>(29);
  const [idStudent, setIdStudent] = React.useState<number>(31);
  const [roles, setRoles] = useState<any>();
  const [schedule, setSchedule] = useState<any>();

  const [scheduleName, setScheduleName] = useState<any>();
  const [semesterName, setSemesterName] = useState<any>();
  const [courseName, setCourseName] = useState<any>();
  const isPhoneSize = useMediaQuery('(max-width:600px)');

  useEffect(()=>{
    loadRoles();
  },[])

  const loadRoles = async()=>{
    try{
      const response = await axiosClient().get(`roles/`);
      if(response){
        const data = response.data;
        setRoles(data);
        setLoading(true);
      }
    } catch(error){
      setLoading(true);
      console.log(error);
    }
  }

  useEffect(()=>{
    getSchedule();
    if(roles){
      setIdSupervisor(parseInt(roles[1].id_rol));
      setIdStudent(parseInt(roles[2].id_rol));
    }
  },[roles]);

  const getSchedule = async()=>{
    try{
      const response = await axiosClient().get(`horarios/${idHorario}/`);
      if(response){
        const data = response.data;
        setScheduleName(data.nombre);
        setSemesterName(data.cursoxsemestre_info.semestre_info.nombre);
        setCourseName(data.cursoxsemestre_info.curso_info.descripcion);
        setLoading(true);
      }
    } catch(error){
      setLoading(true);
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  const handleStudentClick = () => {
    navigate(`/matricula/horarios/${idHorario}/roles/${idStudent}/mgmt`);
  };

  const handleSupervisorClick = () => {
    navigate(`/matricula/horarios/${idHorario}/roles/${idSupervisor}/mgmt`);
  };

  return (

      <>
      {loading ?(
          <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', marginTop:"20px" }}>
          <CircularProgress />
        </Box>
      ):(
        <>
          <TabLayout title={'Supervisados'} subtitle={`${scheduleName} - ${semesterName} - ${courseName}`}>
            <Box sx={{ display: 'flex', flexDirection: isPhoneSize ? 'column' : 'row', marginLeft:"-5px"}}>
              <Paper elevation={3} sx={{
                p: 2,
                mt: 2,
                mr: isPhoneSize ? 0 : 2, // Agregar margen derecho si no es tamaño de teléfono
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                justifyContent: 'flex-start', // Alineación a la izquierda
                ...(isPhoneSize ? {} : { // Aplicar estilos personalizados cuando no es un tamaño de teléfono
                  width: '210px', // Ancho personalizado
                  height: '130px', // Altura personalizada
                  fontSize: '1rem', // Tamaño de fuente personalizado
                }),
              }} onClick={handleStudentClick}>
                <img src={Student} alt="Student" style={{ width: "80px", marginBottom: '10px' }} />
                <Typography variant={"h6"} sx={{ fontWeight: 600 }}>ALUMNOS</Typography>
              </Paper>

              <Paper elevation={3} sx={{
                p: 2,
                mt: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                justifyContent: 'flex-start', // Alineación a la izquierda
                ...(isPhoneSize ? {} : { // Aplicar estilos personalizados cuando no es un tamaño de teléfono
                  width: '210px', // Ancho personalizado
                  height: '130px', // Altura personalizada
                  fontSize: '1rem', // Tamaño de fuente personalizado
                }),
              }} onClick={handleSupervisorClick}>
                <img src={Supervisor} alt="Supervisor" style={{ width: "80px", marginBottom: '10px' }} />
                <Typography variant={"h6"} sx={{ fontWeight: 600 }}>SUPERVISORES</Typography>
              </Paper>
            </Box>
          </TabLayout>
      </>
      )}

    </>

  )
}