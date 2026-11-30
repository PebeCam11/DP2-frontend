import React, { useEffect, useState } from 'react';
import { Box, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent,Typography} from '@mui/material';
import { useSelector } from 'react-redux';
import { axiosClient } from '../../../services/axiosClient';
import colorConfigs from '../../../configs/colorConfigs';
import axios, { AxiosError, AxiosResponse } from 'axios';
import { IUserData } from '../../../context/slices/userSlice';
import ManagementScheduleComponent from './components/ManagementScheduleComponent';
import { TabLayout } from '../../TabLayout';

interface Cycle {
  id_semestre:number;
  nombre:string;
  en_curso:boolean;
}

interface CursoInfo {
  id_curso: number;
  nombre: string;
  codigo: string;
  descripcion: string;
  especialidad: number;
}

interface CursoxSemestreInfo {
  id: number;
  nombre: string;
  habilitado: boolean;
  curso_info: CursoInfo;
}

interface Horario {
  id_horario: number;
  codigo: string;
  nombre: string;
  color: string;
  cursoxsemestre_info: CursoxSemestreInfo;
}

export const EnrollmentManagementSchedulesIndexPage = () => {
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const [loading,setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);

  const [listCycle, setListCycle] = useState<Cycle[]>([]);
  const [listSelectCourse, setListSelectCourse] = useState<Horario[]>([]);
  const [selectValueCycle, setSelectValueCycle] = useState<number | string >(0);
  

  const getSchedule = async() =>{
    try {
      const response = await axiosClient().get('rolusuarios/obtener_semestres/');
      if(response){
        const data: Cycle[] = response.data;
        const cyclesInCurso = data.filter(cycle => cycle.en_curso);
        const cyclesNotInCurso = data.filter(cycle => !cycle.en_curso);
        const sortedCycles = [...cyclesInCurso, ...cyclesNotInCurso];
        setListCycle(sortedCycles);
        setLoading(true);
      }
    } catch (error) {
      setLoading(true);
      console.log(error); 
    } finally {
      setLoading(false);
    }
  }

  const getCoursexSemester = async()=>{
    setLoading2(true);
    if(listCycle.length>0){
      try {
        const response = await axiosClient().get(`rolusuarios/obtener_horarios_por_semestre/?id_semestre=${selectValueCycle}`);
        if(response){
          const data = response.data;
          setListSelectCourse(data);
          setLoading2(true);
        }
      } catch (error) {
        setLoading2(true);
        console.log(error); 
      } finally {
        setLoading2(false);
      }
    }
  }
  useEffect(()=>{
    getSchedule();
  },[]);

  useEffect(()=>{
    if(listCycle.length > 0){
      setSelectValueCycle(listCycle[0].id_semestre);
    }
  },[listCycle]);

  useEffect(()=>{
    getCoursexSemester();
  },[selectValueCycle]);

  const handleSelectChangeCycle = (event: SelectChangeEvent<number | string>) => {
    const selectedValue = event.target.value;
    if (selectedValue !== undefined) {
      setSelectValueCycle(parseInt(selectedValue.toString()));
    }
  };

  return (
    
    <>
    {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
          <CircularProgress />
        </Box>
    ):(
      <>
      <div>

        <Box sx={{display:"flex", flexDirection:"row"}}>
          <FormControl variant="standard" sx={{margin:"10px 0px 20px 25px", width: "110px", height: "30px"}}>
            <Select
              value={selectValueCycle}
              onChange={handleSelectChangeCycle}
              label="Ciclo y semestre"
              sx={{ fontSize:"20px", textAlign:"center", fontWeight:"500"}}
            >
              {listCycle.map((cycle) => (
                <MenuItem value={cycle.id_semestre}>
                  {cycle.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box 
          sx={{display:"flex", flexWrap:"wrap", gap: 3, marginLeft:"25px"}}>
        <ManagementScheduleComponent
          courses={listSelectCourse} 
          loading={loading2}
        />
      </Box>
      </div>
      </>
    )}
    </>
  )
}