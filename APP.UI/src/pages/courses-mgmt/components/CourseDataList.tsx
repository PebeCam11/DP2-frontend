import { useState } from "react";
import { PencilSquare } from 'react-bootstrap-icons';
import { TrashFill } from 'react-bootstrap-icons';
import { courseStyle } from '../../../styles/courseStyle';
import { Box, Grid, IconButton, Typography } from '@mui/material';
import CourseModalEdit from "./CourseModalEdit";
import CourseModalDelete from "./CourseModalDelete";

  interface Curso {
    id_curso: number;
    nombre: string;
    codigo: string;
    descripcion: string;
    especialidad: number;
  }
  
  interface Props {
    courses:Array<{
        id_curso: number;
        nombre: string;
        codigo: string;
        descripcion: string;
        especialidad: number;
    }>;      // Cambiado el nombre a 'cursos' para mayor claridad
    // listCourse: string[];
  }

export default function CourseDataList({courses}:Props) {
    const [modalEditCourse, setModalEditCourse] = useState<boolean>();
    const [modalDeleteCourse, setModalDeleteCourse] = useState<boolean>();
    const [detailCourse, setDetailCourse] = useState<Curso>();
    const [idEliminateCourse, setIdEliminateCourse] = useState<Curso>();
    
    const exit = () => {
        setModalEditCourse(false);
        setModalDeleteCourse(false);
    };

    const updateDetail = (value:Curso) =>{
        setDetailCourse(value);
    }

    const handleChangeCourse = (value:Curso) =>{
        setDetailCourse(value);
        setModalEditCourse(true);
    }

    const handleEliminateCourse = (value:Curso) =>{
        setIdEliminateCourse(value);
        setModalDeleteCourse(true);
    }

    return (
        <div>
            {courses.length>0?
                (courses.map((cur) => {
                return (
                    <Box sx={{ ...courseStyle.courseListCard, display: "flex", flexDirection: "row", justifyContent:"space-between" }}>
                        <Box sx={{display:"flex", flexDirection:"row"}}>
                            <Grid item sx={{ marginRight: '5vw', marginLeft: '0.625rem' }}>
                                <Typography>{cur.codigo}</Typography>
                            </Grid>
                            <Grid item sx={{ marginRight:"5vw", maxWidth: "auto", minWidth: "auto" }}>
                                <Typography>{cur.nombre}</Typography>
                            </Grid>
                        </Box>
                        {/* <Grid item sx={{ marginRight: '43.75rem', minWidth: "7.75rem" }}>
                            <Typography>{cur.especialidad}</Typography>
                        </Grid> */}
                        <Box sx={{display:"flex", flexDirection:"row"}}>
                            <Grid item>
                                <IconButton sx={courseStyle.courseListButtonEdit} 
                                onClick={()=>{handleChangeCourse(cur)}}
                                >
                                    <PencilSquare size={24} color="black" />
                                </IconButton>
                            </Grid>
                            <Grid item>
                                <IconButton sx={courseStyle.courseListButtonEdit}
                                onClick={()=>{handleEliminateCourse(cur)}}
                                >
                                    <TrashFill size={24} color='red' />
                                </IconButton>
                            </Grid>
                        </Box>
                    </Box>
                )
            }))
        
            :

            (<div style={{marginTop:"20px", fontSize:"20px", fontWeight:"600"}}>
                No se encontró cursos
            </div>)

            }
            {modalEditCourse && detailCourse && <CourseModalEdit exit={exit} detailCourse={detailCourse} updateDetail={updateDetail}/>}
            {modalDeleteCourse && idEliminateCourse && <CourseModalDelete exit={exit} idEliminateCourse={idEliminateCourse}/>}
        </div>    
    )
}
