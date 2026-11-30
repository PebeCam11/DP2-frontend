import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Box, Paper, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent, Typography, Button } from '@mui/material';
import { useSelector } from 'react-redux';
import { ErrorPage } from '../ErrorPage';
import { IUserData } from '../../context/slices/userSlice';
import { useDispatch } from 'react-redux';
import colorConfigs from '../../configs/colorConfigs';
import { axiosClient } from '../../services/axiosClient';
import SupervidedListPageComponent from './components/SupervidedListPageComponent';
import { TabLayout } from '../TabLayout';
export const SupervisedListPage = () => {
  
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const {roleName} : IUserData = useSelector((state: any) => state.user);
  const {idHorario} = useParams();
  if(!parseInt(idHorario ?? "")) return (<ErrorPage/>);

  const [loading, setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);

  const [scheduleName, setScheduleName] = useState<any>();
  const [semesterName, setSemesterName] = useState<any>();
  const [courseName, setCourseName] = useState<any>();
  const [maximunStudets, setMaximuStudents] = useState<any>();
  const [students, setStudents] = useState<any>();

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
    } finally{
      setLoading(false);
    }
  }

  const getStudentsxSupervisor = async()=>{
    try{
      const response = await axiosClient().get(`disponibilidades/listar_alumnos/`,{
        params: {
          id_horario: idHorario
        }
      });
      if(response){
        const data = response.data;
        setMaximuStudents(data.max_num_sup);
        setStudents(data.alumnos);
        setLoading2(true);
      }else{
        setStudents(null);
      }
      
    } catch(error){
      setLoading2(true);
      console.log(error);
    } finally {
      setLoading2(false);
    }
  }

  useEffect(()=>{
    getSchedule();
    getStudentsxSupervisor();
  },[]);

  const arrayButtons = [
    () => {
      const handleClick=()=>{
        navigate(`/supervisados/horarios/index`);
      }
      return (
        <Button 
        variant="outlined" 
        color="primary" 
        sx={{ textTransform: 'capitalize', marginRight: '20px' }} 
        onClick={()=>handleClick()}>
          Regresar
        </Button>
      )
    }
  ]

  return (
<>
      {loading ?(
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      ):(
        <>
        <TabLayout title={'Supervisados'} subtitle={`${semesterName} - ${scheduleName} - ${courseName}`} buttons={arrayButtons}>
        <Box>
        <Box 
          sx={{display:"flex", flexWrap:"wrap", gap: 3}}>
            <SupervidedListPageComponent
              maximumStudents={maximunStudets}
              students={students}
              loading={loading2}
            />
        </Box>
      </Box>
      </TabLayout>
      </>
      )}
</>
  
  )
}