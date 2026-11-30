import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../../types";
import { Box,FormControl, Select,SelectChangeEvent,MenuItem,Paper,Grid,Button, ButtonGroup, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Pagination, TextField, Typography } from "@mui/material";
import { TabLayout } from "../../TabLayout";
import { TableComponent } from "../../TableComponent";
import { PanelComponent } from "../../PanelComponent";
import { axiosClient } from "../../../services/axiosClient";
import axios, { AxiosError, AxiosResponse } from 'axios';
import {toast} from 'react-toastify';
import { changeLoading } from "../../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { ElementsByPageComponent } from "../../ElementsByPageComponent";
import { FaBrush, FaSearch } from "react-icons/fa";
import { IUserData } from '../../../context/slices/userSlice';
import { useSelector } from 'react-redux';
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";


interface Cycle {
  id_semestre:number;
  nombre:string;
  en_curso:boolean;
}

interface CursoGrupo {
  id_curso: number;
  codigo: string;
  nombre: string;
 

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



export const SchedulesManagementCoursesIndexPage = () => {

  const [listCycle, setListCycle] = useState<Cycle[]>([]);
  const [listSelectCourse, setListSelectCourse] = useState<CursoGrupo[]>([]);
  const [selectValueCycle, setSelectValueCycle] = useState<number | string >(0);
  const [selectNameCycle, setSelectNameCycle] = useState<number | string >(0);

  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const [loadingArch, setLoadingArch] = useState<boolean>(true);
  const [loadingArch2, setLoadingArch2] = useState<boolean>(true);
  const navigate = useNavigate();
  const [loadingGet, setLoadingGet] = useState<boolean>(true);
  const [loadingGetCurso, setLoadingGetCurso] = useState<boolean>(true);



  const handleSelectCourse = (idCurso: number, codigoCurso: string, nombreCurso: string) => {

  const nombreCiclo = listCycle
  .filter((cycle) => cycle.id_semestre === selectValueCycle)
  .map((cycle) => cycle.nombre)[0];
    navigate(`/conf-horarios/cursoSemestre/${idCurso}/mgmt`, {
      state: {
        codigoCurso,
        nombreCurso,
        nombreCiclo
      }
    });
  }
  useEffect(() => {
   
  }, [listSelectCourse]);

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



  const getCycle = async() =>{
    setLoadingArch(true);
    await axiosClient().get('rolusuarios/obtener_semestres/').then((response:AxiosResponse)=>{
      const data: Cycle[] = response.data;
      const cyclesInCurso = data.filter(cycle => cycle.en_curso);
      const cyclesNotInCurso = data.filter(cycle => !cycle.en_curso);
      const sortedCycles = [...cyclesInCurso, ...cyclesNotInCurso];
      setListCycle(sortedCycles);
      //console.log(listCycle);
    }).catch((error:AxiosError)=>{
      console.log(error);
    }).finally(() => {
      setLoadingGet(false);
    });
  }

  const getCourse = async() =>{
    if (listCycle.length > 0) {
      setLoadingGetCurso(true);
      try { // Servicio 146
        const response = await axiosClient().get(`cursoxsemestre/listar/?id_semestre=${selectValueCycle}`
        );
        const data = response.data;
        setListSelectCourse(data);
        setLoadingGetCurso(false);
        //console.log(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingGetCurso(false);
      }
    }
  }


  const ListaCursos = () => {

    if(listSelectCourse.length > 0){
      return (
        <>
          {listSelectCourse.map((curso: any, index: number) => (
           <CajaCurso  curso = {curso} index={index} />
          ))}
        </>
      );

      
    } else{
      return (
        <>
          <h1>No existen cursos para este semestre</h1>
        </>
      );


    }

      

    
    
    };


    const CajaCurso = (props:any) => {
      //console.log("listSelectCourse:", listSelectCourse);
      //console.log("indice:", props.index);
      const codigo = listSelectCourse[props.index]?.codigo;
      const nombre = listSelectCourse[props.index]?.nombre;
      const id_curso = listSelectCourse[props.index]?.id_curso;

      //console.log("codigo:", codigo);      
      return (
        <>
            <div onClick={() => handleSelectCourse(id_curso, codigo, nombre)}>
            <Paper elevation={3} style={{width:'95%', }}>
              <Grid
                container
                sx={{
                  border: 0,
                  marginBottom: 2,
                  paddingInlineStart: 3,
                  paddingBlockEnd: 0,
                  borderRadius: 1,
                  color: "black",
                  boxShadow: "1",
                  cursor: "pointer", // Change the cursor to a pointer to indicate it's clickable
                  height:'50px'
                }}
              >
                <Grid item xs={6} paddingTop={'10px'}>
                <Typography variant="subtitle1" align="left" color="primary" fontSize={'18px'} height={'50px'}>
                {codigo} - {nombre}
                </Typography>
                </Grid>
              </Grid>
            </Paper>
          </div>
        </>
      );
    };
 
  return (
 
    <>
    {
  !loadingGet ? (
    <div style={{paddingLeft: '25px'}}>
    <Box sx={{ display: "flex", flexDirection: "row" }}>
      <FormControl variant="standard" sx={{ margin: "10px 0px 20px 0px", width: "110px", height: "30px" }}>
        <Select
          value={selectValueCycle}
          onChange={handleSelectChangeCycle}
          label="Ciclo y semestre"
          sx={{ fontSize: "20px", textAlign: "center", fontWeight: "500" }}
        >
          {listCycle.map((cycle) => (
            <MenuItem value={cycle.id_semestre} key={cycle.id_semestre}>
              {cycle.nombre}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      </Box>
      {
      !loadingGetCurso ? (
    
    <Box>
      {<ListaCursos />}
    </Box>
    ) : (
      <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
        <CircularProgress />
      </Box>
    )
    }
   </div>

  ) : (
    <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
      <CircularProgress />
    </Box>
  )
  }
        </>

   
  )
}
