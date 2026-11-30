import React from 'react';
import { courseStyle } from "../../../styles/courseStyle";
import { Box,Button,CardMedia, CircularProgress, Divider, Grid, IconButton, Paper,Typography, Avatar} from "@mui/material";
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from "react";
import { ErrorPage } from '../../ErrorPage';

interface Empresa {
  id_empresa: number;
  nombre_comercial: string;
  razon_social: string;
  ruc: string;
  domicilio_fiscal: string;
}

interface Grupo {
  id_grupo: number;
  nombre_grupo: string;
  minimo_horas: number;
  maximo_horas: number;
  cursoxsemestre: number;
}

interface Empleador{
  id_usuario: number;
  correo: string;
  nombre: string;
  apellido_p: string;
  apellido_m: string;
  DNI: string;
  telefono: string | null;
}

interface Empleadores {
  JEFE_DIRECTO: Empleador;
  JEFE_ALTERNO: Empleador;
}

interface Alumno {
  nombre_alumno: string;
  foto: string;
  correo:string;
  telefono: string;
}
interface Informacion {
  alumno: Alumno;
  empresa: Empresa;
  grupo: Grupo;
  empleadores: Empleadores;
}
interface Props {
    students: Informacion;
    loading: boolean;
}

export default function SupervidedStudentPageComponent({ students, loading }: Props) {
    const navigate = useNavigate();
    const {idHorario} = useParams();
    if(!parseInt(idHorario ?? "")) return (<ErrorPage/>);

    const [avatar, setAvatar] = React.useState<string>("ruta/a/imagen.jpg");
    const handleButtonClick = (idAlumno: number) => {
        navigate(`/supervisados/horarios/${idHorario}/alumnos/${idAlumno}`);
    };
    
    return (
    <>
          {loading? (
            <Box sx={{ 
                marginTop: "20px",
                fontSize: "20px",
                fontWeight: "600",
                marginLeft: "10px", }}> 
                <CircularProgress /> 
                </Box>
            ):(
            
              <>
                    <Grid item xs={12} sm={6} md={8} lg={8} style={{ flex: 8 }}>
                      <Paper elevation={1} sx={{
                        display: "flex",
                        flexDirection: "column",
                        width: "100%",
                        border: "1px solid rgba(148, 155, 166, 0.50)",
                        p: 2.5,
                        mb: 2,
                      }}>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent: 'center', alignItems: 'center', textAlign: 'center', marginTop: "-10px" }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400 }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.35rem' }}>{students.alumno.nombre_alumno}</span>
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' ,justifyContent: 'center', alignItems: 'center', textAlign: 'center', marginTop: "0px" }}>
                        <Avatar src={students.alumno.foto ? students.alumno.foto : ' '} style={{ width: '30%', height: '30%' }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%',justifyContent: 'center', alignItems: 'center', textAlign: 'center', marginTop:"2px"}}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>TELÉFONO: </span> <span style={{  fontSize: '1.1rem', fontWeight: 500}}>{students.alumno.telefono || 'N/A'} </span>
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%',justifyContent: 'center', alignItems: 'center', textAlign: 'center', marginTop:"2px"}}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>CORREO: </span> <span style={{  fontSize: '1.1rem', fontWeight: 500}}>{students.alumno.correo || 'N/A'} </span>
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%',justifyContent: 'center', alignItems: 'center', textAlign: 'center', marginTop:"2px"}}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>GRUPO: </span> <span style={{  fontSize: '1.1rem', fontWeight: 500}}>{students.grupo.nombre_grupo || 'N/A'} </span>
                          </Typography>
                        </div>
                        <br></br>
                        <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>Datos de la empresa</span>
                          </Typography>
                        <Divider style={{ margin: '0px', borderTop: '2px solid', borderTopColor: '#6365D9' }} />

                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>Nombre: </span> <span style={{  fontSize: '1.1rem'}}>{students.empresa.razon_social || 'No hay dato del nombre de la empresa'} </span>
                          </Typography>
                        </div>
                        <br></br>

                        {students.empleadores.JEFE_DIRECTO ? (
                        <>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>JEFE DIRECTO: </span>
                          </Typography>
                        </div>
                      
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>●  Nombre: </span>
                            <span style={{ fontSize: '1.1rem', fontWeight: 500}}>
                              {(() => {
                                const nombreCompleto = `${students.empleadores.JEFE_DIRECTO.nombre || ''} ${students.empleadores.JEFE_DIRECTO.apellido_p || ''} ${students.empleadores.JEFE_DIRECTO.apellido_m || ''}`;
                                return nombreCompleto.trim() || 'N/A';
                              })()}
                            </span>
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>●  Celular: </span> <span style={{  fontSize: '1.1rem', fontWeight: 500}}>{students.empleadores.JEFE_DIRECTO.telefono || 'N/A'} </span>
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>●  Correo: </span> <span style={{  fontSize: '1.1rem', fontWeight: 500}}>{students.empleadores.JEFE_DIRECTO.correo || 'N/A'} </span>
                          </Typography>
                        </div>
                        </>
                        ) : <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                              <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                                <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>JEFE DIRECTO: </span>
                                <span style={{  fontSize: '1.1rem', fontWeight: 500}}> No tiene un Jefe Directo </span>
                              </Typography>
                            </div>
                        }

                        <br></br>
                        {students.empleadores.JEFE_ALTERNO ? (
                          <>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                              <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                                <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>JEFE ALTERNO: </span>
                              </Typography>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                              <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                                <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>●  Nombre: </span>
                                <span style={{  fontSize: '1.1rem', fontWeight: 500}}>
                                  {students.empleadores.JEFE_ALTERNO.nombre} {students.empleadores.JEFE_ALTERNO.apellido_p } {students.empleadores.JEFE_ALTERNO.apellido_m }
                                </span>
                              </Typography>
                            </div>
                            <Typography variant={"h6"} sx={{ fontWeight: 400 }}>
                              <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>●  Celular: </span>
                              <span style={{ fontSize: '1.1rem' }}>{students.empleadores.JEFE_ALTERNO.telefono || 'N/A'}</span>
                            </Typography>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                              <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                                <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>●  Correo: </span>
                                <span style={{  fontSize: '1.1rem', fontWeight: 500}}>
                                  {students.empleadores.JEFE_ALTERNO.correo || 'N/A'}
                                </span>
                              </Typography>
                            </div>
                            </>
                            ) :   <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                                    <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                                      <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>JEFE ALTERNO: </span>
                                      <span style={{  fontSize: '1.1rem', fontWeight: 500}}> No tiene un Jefe Alterno </span>
                                    </Typography>
                                  </div>
                            }
                      </Paper>
                    </Grid>
            </>
        )
    }
    </>
    );
}