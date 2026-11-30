import React, { ChangeEvent, useEffect, useState } from 'react';
import { courseStyle } from '../../../styles/courseStyle';
import CourseDataList from './CourseDataList';
import { Box, FormControl, Grid, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import colorConfigs from '../../../configs/colorConfigs';
import { DataGrid } from '@mui/x-data-grid';
import { axiosClient } from '../../../services/axiosClient';
import { toast } from 'react-toastify';
import CoursePagination from './CoursePagination';

interface CourseDetail {
  id_curso: number;
  nombre: string;
  codigo: string;
  descripcion: string;
  especialidad: number;
}

interface DetailCourseProps {
  modalCourse: boolean | undefined;
  // Otras props que necesites
}

export default function CoursesManagementComponent({modalCourse}:DetailCourseProps) {

    const [infoCourse, setInfoCourse] = useState<CourseDetail[]>([]);
    const [page, setPage] = useState<number>(1);
    const [cant, setCant] = useState<number>();
    const [search, setSearch] = useState<string>('');

    const getCourseDetail = async() =>{
      try {
        let response;
        const containsCharacters = /[a-zA-Z]/.test(search);
        if(search=='') response = await axiosClient().get(`/cursos/filtrar?id_curso=&nombre=&pagina=${page}&porPagina=${'5'}`);
        else if(containsCharacters) response = await axiosClient().get(`/cursos/filtrar?id_curso=&nombre=${search}&pagina=${page}&porPagina=${'5'}`);
        else{
          // console.log(search);
          const searchNumber = parseInt(search, 10);
          response = await axiosClient().get(`/cursos/filtrar?id_curso=${searchNumber}&nombre=&pagina=${page}&porPagina=${'5'}`);
        }
        const responseData = response.data;
        setInfoCourse(responseData);
        setCant(infoCourse.length);
        // console.log(infoCourse);
      } catch (error) {
        setInfoCourse([]);
        console.error(error);
      }
    }

    useEffect (()=>{
      getCourseDetail();
    },[search, modalCourse]);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      setSearch(event.target.value);
    };

    const changePage = (value:number) => {
      setPage(value);
    }

    // const [infoCurso, setInfoCurso] = useState([
    //     {
    //       codigo: "PSP",
    //       nombre: "PRÁCTICAS SUPERVISADAS PREPROFESIONALES",
    //       especialidad: "Ingeniería Informática",
    //     },
    //     {
    //       codigo: "PSP",
    //       nombre: "PRÁCTICAS SUPERVISADAS PREPROFESIONALES",
    //       especialidad: "Ingeniería Informática",
    //     },
    //   ]);
  
    const successMessage = localStorage.getItem('successMessage');

if (successMessage) {
  toast.success(successMessage);

  // Elimina el mensaje del almacenamiento local para que no se muestre en futuras recargas
  localStorage.removeItem('successMessage');
}

    return (
    <div>
        <Box sx={{display:"flex", flexDirection:"row", marginBottom:"10px", marginTop:"-10px"}}>
            <TextField sx={{minWidth:"100%", marginRight:"30px"}} 
            label="Buscar cursos" 
            value={search || ''} onChange={handleChange}
            />
            {/* <FormControl fullWidth>
                <InputLabel>Filtro de búsqueda</InputLabel>
                <Select
                    label="Filtros de búsqueda"
                >
                    <MenuItem value={1}>Filtro de búsqueda</MenuItem>
                </Select>
            </FormControl> */}
        </Box>

        <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary, m: 0, mt: 0 }}></Box>

        <Grid container alignItems="center" sx={{ ...courseStyle.courseSubTitle }}>
            <Grid item sx={{ marginRight: '65px' }}>
                <Typography>Código</Typography>
            </Grid>
            <Grid item sx={{ marginRight: '280px' }}>
                <Typography>Nombre</Typography>
            </Grid>
            {/* <Grid item>
                <Typography>Especialidad</Typography>
            </Grid> */}
        </Grid>

        <div style={{ maxHeight:"360px", minHeight:"360px"}}>
          <CourseDataList courses={infoCourse /* listCourse */} />
        </div>

        <div style={{display:"flex", justifyContent:"center"}}>
            <CoursePagination cant={cant} page={page} changePage={changePage}/>
        </div>
    </div>
  )
}
