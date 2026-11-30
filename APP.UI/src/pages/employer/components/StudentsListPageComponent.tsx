import React from 'react';
import { courseStyle } from "../../../styles/courseStyle";
import { Box,Button,CardMedia, CircularProgress, Divider, Grid, IconButton, Paper,Typography, Avatar,useMediaQuery} from "@mui/material";
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from "react";
import { ErrorPage } from '../../ErrorPage';
interface Alumno {
  id_rolusuario_horario: number;
  id_rolusuario: number;
  id_horario: number;
  codigoPUCP: string;
  nombre_completo: string;
  empresa: string;
  foto: string;
  anulable: string;
}

interface Props {
    students: Array<Alumno>;
    loading: boolean;
    idSemestre: number;
}


export default function StudentsListPageComponent({ students, loading, idSemestre }: Props) {
    const navigate = useNavigate();
    const isPhoneSize = useMediaQuery('(max-width:600px)');
    const handleButtonClick = (idAlumno: number, idHorario: number) => {
      navigate(`/alumnos/${idAlumno}/semestre/${idSemestre}/horario/${idHorario}/view`);
    };
    
    return (
    <>


        {loading? (
        <Box sx={{  marginTop: "20px", fontSize: "20px", fontWeight: "600", marginLeft: "10px" }}> 
          <CircularProgress />
        </Box>
        ):(
            
            <>

            {students && students.length > 0 ? (
                <>
                <Grid container spacing={2}>
                {students.map((student, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                  <Paper elevation={1} sx={{
                    display: "flex",
                    flexDirection: "column",
                    width: isPhoneSize ? "100%" : "initial", // Establecer ancho al 100% si es un tamaño de teléfono
                    border: "1px solid rgba(148, 155, 166, 0.50)",
                    p: 3,
                    mb: isPhoneSize ? 2 : 0, // Agregar margen inferior si es un tamaño de teléfono
                    ...(isPhoneSize ? {
                      maxWidth: "100%", // Establecer ancho máximo al 100% en caso de isPhoneSize
                    } : {}),
                  }}>
                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        <div style={{ width: '150px', height: '100px', borderRadius: '50%', overflow: 'hidden' }}>
                          <Avatar src={student.foto ? student.foto : ' '} style={{ width: '100%', height: '100%' }} />
                        </div>
                        <div style={{ width: '100%', marginLeft: "15px" }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                            Alumno (a)
                          </Typography>
                          <Typography variant="h6" sx={{ fontSize: '1.2rem' }}>
                            {student.nombre_completo}
                          </Typography>
                          <Typography variant={"h6"} sx={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                            Empresa
                          </Typography>
                          <Typography variant="h6" sx={{ fontSize: '1.2rem' }}>
                            {student.empresa ? student.empresa : 'N/A'}
                          </Typography>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%', marginTop: "10px" }}>
                        <Button
                          variant="outlined"
                          color="primary"
                          fullWidth // Para que ocupe todo el ancho
                          sx={{
                            textTransform: "none",
                          }}
                          onClick={() => handleButtonClick(student.id_rolusuario, student.id_horario)}
                        >
                          Mas Información
                        </Button>
                      </div>
                    </Paper>
                  </Grid>
                ))}
                </Grid>
              </>
              
            ) : (
                <div
                style={{
                    marginTop: "20px",
                    fontSize: "20px",
                    fontWeight: "600",
                    marginLeft: "30px",
                }}
                >
                No se encontraron alumnos
                </div>
            )}
            </>
        )
    }
    </>
    );
}