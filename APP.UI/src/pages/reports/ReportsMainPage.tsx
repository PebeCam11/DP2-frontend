import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../types";
import { Box,FormControl, Select,SelectChangeEvent,MenuItem,Paper,Grid,Button, ButtonGroup, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Pagination, TextField, Typography } from "@mui/material";
import { TabLayout } from "../TabLayout";
import { TableComponent } from "../TableComponent";
import { PanelComponent } from "../PanelComponent";
import { axiosClient } from "../../services/axiosClient";
import axios, { AxiosError, AxiosResponse } from 'axios';
import {toast} from 'react-toastify';
import { changeLoading } from "../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { ElementsByPageComponent } from "../ElementsByPageComponent";
import { FaBrush, FaSearch } from "react-icons/fa";
import { IUserData } from '../../context/slices/userSlice';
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


export const ReportsMainPage = () => {
  const [listCycle, setListCycle] = useState<Cycle[]>([]);
  const [listSelectCourse, setListSelectCourse] = useState<CursoGrupo[]>([]);
  const [selectValueCycle, setSelectValueCycle] = useState<number | string >(0);
  const [selectValueCourse, setSelectValueCourse] = useState<number | string >(0);
  const [selectNameCycle, setSelectNameCycle] = useState<string>("");
  const [selectNameCourse, setSelectNameCourse] = useState<string>("");
  const [loadingGet, setLoadingGet] = useState<boolean>(true);
  const [loadingGetCurso, setLoadingGetCurso] = useState<boolean>(true);
  const [reportesSemestre, setReportesSemestre] = useState<any[]>([]);
  const [reportesCurSem, setReportesCurSem] = useState<any[]>([]);
  
  useEffect(() => {
    getCycle();
  }, []);

  useEffect(() => {
    if (listCycle.length > 0) {
      setSelectValueCycle(listCycle[0].id_semestre);
      setSelectNameCycle(listCycle[0].nombre);
    }
  }, [listCycle]);

  useEffect(() => {
    getCourse();
  }, [selectValueCycle]);

  useEffect(() => {
    if (listSelectCourse.length > 0) {
      setSelectValueCourse(listSelectCourse[0].id_curso);
      setSelectNameCourse(listSelectCourse[0].nombre);
    }
  }, [listSelectCourse]);

  const handleSelectChangeCycle = (event: SelectChangeEvent<number | string>) => {
    const selectedValue = event.target.value;
    if (selectedValue !== undefined) {
      setSelectValueCycle(parseInt(selectedValue.toString()));
      listCycle.forEach(cycle => {
        if (cycle.id_semestre === parseInt(selectedValue.toString())) {
          setSelectNameCycle(cycle.nombre);
        }
      });
    }
  };

  const handleSelectChangeEsp = (event: SelectChangeEvent<number | string>) => {
    const selectedValue = event.target.value;
    if (selectedValue !== undefined) {
      setSelectValueCourse(parseInt(selectedValue.toString()));
      listSelectCourse.forEach(curso => {
        if (curso.id_curso === parseInt(selectedValue.toString())) {
          setSelectNameCourse(curso.nombre);
        }
      });
    }
  }
  const dispatch = useDispatch();
  const getCycle = async() =>{
    setLoadingGet(true);
    await axiosClient().get('rolusuarios/obtener_semestres/').then((response:AxiosResponse)=>{
      const data: Cycle[] = response.data;
      const cyclesInCurso = data.filter(cycle => cycle.en_curso);
      const cyclesNotInCurso = data.filter(cycle => !cycle.en_curso);
      const sortedCycles = [...cyclesInCurso, ...cyclesNotInCurso];
      setListCycle(sortedCycles);
      console.log(response.data);
      axiosClient().get(`reportes/obtener_tipos_reporte/`).then((response:AxiosResponse)=>{
        const data = response.data;
        setReportesSemestre(data.semestre);
        setReportesCurSem(data.cursoxsemestre);
        console.log(response.data);
      }).catch((error:AxiosError)=>{
        console.log(error);
      }).finally(() => {
      });
    }).catch((error:AxiosError)=>{
      console.log(error);
    }).finally(() => {
    });
  }

  const getCourse = async() =>{
    if (listCycle.length > 0) {
      setLoadingGetCurso(true);
      try { // Servicio 146
        const response = await axiosClient().get(`/cursos/listar_cursos_select/`
        );
        const data = response.data;
        setListSelectCourse(data);
        setLoadingGetCurso(false);
        console.log(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingGetCurso(false);
        setLoadingGet(false);
      }
    }
  }

  const downloadReport = async (id: string, nombre:string) => {
    dispatch(changeLoading({loading:true}));
    try {
      const response = await axiosClient().get(`/reportes/obtener_reporte_excel/`, {
        params: {
          curso: selectValueCourse,
          semestre: selectValueCycle,
          subtipo: id
        },
        responseType: 'blob', // Asegúrate de que la respuesta se maneje como un Blob
      });
  
      // Crea un URL para el Blob
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', nombre + '.xlsx'); // o "reporte.xls" si es Excel 97-2003
      // Agregar el link al DOM es innecesario para iniciar la descarga en la mayoría de navegadores modernos
      link.click();
      dispatch(changeLoading({loading:false}));
      // Limpieza: revoca el URL creado
      window.URL.revokeObjectURL(url);
  
      // Si decidiste agregar el link al DOM, asegúrate de que exista parentNode antes de removerlo
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
  
    } catch (error) {
      toast.warning("No se encuentra disponible el reporte");
      dispatch(changeLoading({loading:false}));
      console.error(error);
    }
  };

  return (
    <>
    <TabLayout title={"Reportes"}>
      { !loadingGet ? 
        <div>
        <Box sx={{display:"flex", flexDirection:"row", marginTop: "10px"}}>
          <FormControl variant="standard" sx={{margin:"10px 0px 20px 0px", width: "110px", height: "30px"}}>
            <Select
              value={selectValueCycle}
              onChange={handleSelectChangeCycle}
              label="Ciclo y semestre"
              sx={{ fontSize:"15px", textAlign:"center", fontWeight:"530"}}
            >
              {listCycle.map((cycle) => (
                <MenuItem value={cycle.id_semestre}>
                  {cycle.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          { !loadingGetCurso ? 
          <FormControl variant="standard" sx={{margin:"10px 0px 20px 25px", width: "200px", height: "30px"}}>
            <Select
              value={selectValueCourse}
              onChange={handleSelectChangeEsp}
              label="Especialidad"
              sx={{ fontSize:"15px", textAlign:"center", fontWeight:"530"}}
            >
              {listSelectCourse.map((curso) => (
                <MenuItem value={curso.id_curso}>
                  {curso.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl> 
          : 
            <Box sx={{ display: 'flex', justifyContent: 'center', marginLeft: '50px'}}>
              <CircularProgress />
            </Box>}
        </Box> 
        <Box sx={{display:"flex", flexDirection:"row", marginTop: "10px", flexWrap:'wrap'}}>
          <Paper elevation={3} sx={{width:'300px',margin:"10px 0px 20px 0px", padding:3, minWidth:'200px'}}>
            <Box sx={{display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", height:"100%"}}>
              <Typography variant="h6" sx={{fontWeight:"600", marginBottom:"15px", textAlign:'center'}}>REPORTES PARA EL SEMESTRE {selectNameCycle}</Typography>
              {reportesSemestre.map((reporte) => (
                <Button variant="outlined" sx={{width:"300px", marginBottom:"15px",textTransform: 'none'}}
                onClick={()=>{downloadReport(reporte[0], reporte[1])}}
                >{reporte[1]}</Button>
              ))}
              
            </Box>
          </Paper>
          <Paper elevation={3} sx={{width:'300px',margin:"10px 0px 20px 25px", padding:3,minWidth:'200px'}}>
            <Box sx={{display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center", height:"100%"}}>
            <Typography variant="h6" sx={{fontWeight:"600", marginBottom:"15px", textAlign:'center'}}>
              REPORTES PARA EL SEMESTRE {selectNameCycle} Y EL CURSO DE {selectNameCourse}</Typography>
              {reportesCurSem?.map((reporte) => (
                <Button variant="outlined" sx={{width:"300px", marginBottom:"15px",textTransform: 'none'}}
                onClick={()=>{downloadReport(reporte[0], reporte[1])}}>{reporte[1]}</Button>
              ))}
            </Box>
          </Paper>     


        </Box>
        </div> 
        :
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>}
      </TabLayout>

    </>
  )
}