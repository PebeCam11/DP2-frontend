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
import { IField, IServices, PanelType } from "../../../types";
import { toast } from "react-toastify";

interface Course {
  id_curso: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  especialidad: number;
}

interface CourseModalProps {
  exit: () => void; // Una función que se ejecutará al cerrar el modal
  idEliminateCourse: Course;
}

export default function CourseModalDelete({
  exit,
  idEliminateCourse,
}: CourseModalProps) {
  const DeleteCourse = async (dataBody: number) => {
    // await axiosClient().put(`cursos/${course.id_curso}/`, dataBody).then((response: AxiosResponse) => {
    //   const result = response.data;
    //   // console.log(result);
    //   window.alert("Se subió correctamente!!");
    //   window.location.replace('');;
    // })

      try {
        const response = await axiosClient().delete(`cursos/${dataBody}/`);
        const result = response.data;
        toast.success(`Registro eliminado exitosamente`);
      
        // Almacena el mensaje en el almacenamiento local
        localStorage.setItem('successMessage', 'Registro eliminado exitosamente');
      
        // Espera un breve retraso antes de redirigir (por ejemplo, 1 segundo)
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1000 milisegundos = 1 segundo
      
        window.location.replace('');
      } catch (err) {
        console.log(err);
        toast.error(`Sucedió un error, intente de nuevo`);
      }
    // console.log(dataBody);
    exit();
  };

  return (
    <Box sx={{ ...courseStyle.modalGround }}>
      <Paper elevation={3} sx={courseStyle.modalTextGround}>
        <Grid
          container
          direction="column"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Grid sx={{marginBottom:"20px"}}>
            <Typography
              variant="body1"
              style={{
                fontSize: "15px",
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              ¿Está seguro de eliminar el curso de {idEliminateCourse.nombre}?
            </Typography>
          </Grid>

          <Grid item style={{ ...courseStyle.modalButtonCourse }}>
            <Button
              variant="contained"
              onClick={() => {
                exit();
              }}
              sx={{
                ...courseStyle.modalCancelledCourse,
                height: "2.5rem",
                width: "9rem",
                marginRight: "1rem",
                "&:hover": { backgroundColor: "white" },
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                DeleteCourse(idEliminateCourse.id_curso);
              }}
              sx={{
                ...courseStyle.modalSavedCourse,
                height: "2.5rem",
                width: "9rem",
              }}
            >
              Aceptar
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}
