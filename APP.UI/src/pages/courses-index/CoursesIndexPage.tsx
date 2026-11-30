import React, { useEffect, useState } from 'react';
import { courseStyle } from '../../styles/courseStyle';
import CourseContainer from './components/CourseContainer';
import { Box, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent } from '@mui/material';
import axios, { AxiosError, AxiosResponse } from 'axios';
import { axiosClient } from '../../services/axiosClient';
import { IUserData } from '../../context/slices/userSlice';
import { useSelector } from 'react-redux';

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
  cursoxsemestre_info: CursoxSemestreInfo;
}

export const CoursesIndexPage = () => {
  const [listCycle, setListCycle] = useState<Cycle[]>([]);
  const [listSelectCourse, setListSelectCourse] = useState<Horario[]>([]);
  const [selectValueCycle, setSelectValueCycle] = useState<number | string >(0);
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const [loadingArch, setLoadingArch] = useState<boolean>(true);
  const [loadingArch2, setLoadingArch2] = useState<boolean>(true);

  const getCycle = async() =>{
    setLoadingArch(true);
    await axiosClient().get('rolusuarios/obtener_semestres/').then((response:AxiosResponse)=>{
      const data: Cycle[] = response.data;
      const cyclesInCurso = data.filter(cycle => cycle.en_curso);
      const cyclesNotInCurso = data.filter(cycle => !cycle.en_curso);
      const sortedCycles = [...cyclesInCurso, ...cyclesNotInCurso];
      setListCycle(sortedCycles);
      console.log(listCycle);
    }).catch((error:AxiosError)=>{
      console.log(error);
    }).finally(() => {
      setLoadingArch(false);
    });
  }

  const getCourse = async() =>{
    if (listCycle.length > 0) {
      setLoadingArch2(true);
      try {
        const response = await axiosClient().get(
          `rolusuarios/obtener_horarios_por_semestre/?id_semestre=${selectValueCycle}`
        );
        const data = response.data;
        setListSelectCourse(data);
        console.log(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingArch2(false);
      }
    }
  }

  useEffect(() => {
    getCycle();
  }, []);
  useEffect(() => {
    if (listCycle.length > 0) {
      setSelectValueCycle(listCycle[0].id_semestre);
    }
  }, [listCycle]);
  useEffect(() => {
    getCourse();
  }, [selectValueCycle]);

  const handleSelectChangeCycle = (event: SelectChangeEvent<number | string>) => {
    const selectedValue = event.target.value;
    if (selectedValue !== undefined) {
      setSelectValueCycle(parseInt(selectedValue.toString()));
    }
  };

  return (
    !loadingArch?
    (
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
        <CourseContainer courses={listSelectCourse /*listCourse*/} loadingArch2={loadingArch2}/>
      </Box>
      
    </div>
    )
    :
    (
      <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}> <CircularProgress /> </Box>
    )
  )
}
