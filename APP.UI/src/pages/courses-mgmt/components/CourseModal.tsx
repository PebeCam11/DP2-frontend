import {
  Box,
  Button,
  Modal,
  TextField,
  Typography,
  Paper,
  Grid,
} from "@mui/material";
import axios, { AxiosResponse } from "axios";
import { courseStyle } from "../../../styles/courseStyle";
import { useState } from "react";
import { axiosClient } from "../../../services/axiosClient";
import { toast } from 'react-toastify';

interface CourseModalProps {
  exit: () => void; // Una función que se ejecutará al cerrar el modal
}

interface Course {
  codigo:string;
  nombre:string;
  descripcion:string;
  activo:boolean;
}

const initialCourse: Course = {
  codigo: '',
  nombre: '',
  descripcion: '',
  activo: true,
};

export default function CourseModal({ exit }: CourseModalProps) {
  const [course, setCourse] = useState<Course>(initialCourse);
  
  const handleCourseNameChange = (event:React.ChangeEvent<HTMLInputElement>) => {
    setCourse((prevCourse) => ({
      ...prevCourse,
      nombre: event.target.value,
    }));
  };
  const handleInputChangeCode = (event: React.ChangeEvent<HTMLInputElement >) => {
    setCourse((prevCourse) => ({
      ...prevCourse,
      codigo: event.target.value,
    }));
  };
  const handleInputChangeDescription = (event: React.ChangeEvent<HTMLInputElement >) => {
    setCourse((prevCourse) => ({
      ...prevCourse,
      descripcion: event.target.value,
    }));
  };

  const postNewCourse = async(dataBody: Course) =>{
    // await axiosClient().post('/cursos/', dataBody).then((response: AxiosResponse) => {
    //   const result = response.data;
    //   console.log(result);
    //   window.alert("Se subió correctamente!!");
    //   window.location.replace('');;
    // })

    try {
      const response = await axiosClient().post(`/cursos/`, dataBody);
      const result = response.data;
      toast.success(`Registro creado exitosamente`);
    
      // Almacena el mensaje en el almacenamiento local
      localStorage.setItem('successMessage', 'Registro creado exitosamente');
    
      // Espera un breve retraso antes de redirigir (por ejemplo, 1 segundo)
      await new Promise(resolve => setTimeout(resolve, 1000)); // 1000 milisegundos = 1 segundo
    
      window.location.replace('');
    } catch (err) {
      console.log(err);
      toast.error(`Sucedió un error, intente de nuevo`);
    }

      // console.log(dataBody);
      exit();
  }

  
  return (
    <Box sx={{...courseStyle.modalGround}}>
      <Paper elevation={3} sx={courseStyle.modalTextGround}>
        <Grid container direction="column">
          <Grid item>
            <div style={{...courseStyle.modalTitleCourse, marginBottom:"1rem"}}>
              <Typography variant="h6" sx={{fontWeight: "700"}}>Nuevo curso</Typography>
            </div>
          </Grid>

          <Grid item style={{...courseStyle.modalTextInputCourse}}>
            <TextField
              label="Código de curso (requerido)"
              variant="outlined"
              sx={{ width: '100%', marginBottom: '2.5rem', height: '3rem' }}
              value={course.codigo}
              onChange={handleInputChangeCode}
            />
            <TextField
              label="Nombre de curso (requerido)"
              variant="outlined"
              sx={{ width: '100%', marginBottom: '2.5rem', height: '3rem' }}
              value={course.nombre}
              onChange={handleCourseNameChange}
            />
            <TextField
              label="Descripción"
              multiline
              rows={4}
              variant="outlined"
              sx={{ width: '100%', marginBottom: '1rem', height: '9rem' }}
              value={course.descripcion}
              onChange={handleInputChangeDescription}
            />
          </Grid>

          <Grid item style={{...courseStyle.modalButtonCourse}}>
            <Button
              variant="contained"
              onClick={() => {
                exit();
              }}
              sx={{
                ...courseStyle.modalCancelledCourse,
                height: '2.5rem',
                width: '9rem',
                marginRight: '1rem',
                '&:hover': { backgroundColor: 'white' },
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                postNewCourse(course);
              }}
              sx={{
                ...courseStyle.modalSavedCourse,
                height: '2.5rem',
                width: '9rem',
              }}
            >
              Guardar
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}
