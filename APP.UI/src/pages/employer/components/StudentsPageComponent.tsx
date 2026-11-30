import React from 'react';
import { courseStyle } from "../../../styles/courseStyle";
import { Box,Button,CardMedia, CircularProgress, Divider, Grid, IconButton, Paper,Typography, Avatar} from "@mui/material";
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from "react";
import { ErrorPage } from '../../ErrorPage';
interface Supervisor{
  correo: string;
  foto: string;
  nombre: string;
  telefono: string;
}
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
  correo: string;
  nombre_alumno: string;
  foto: string;
  telefono: string;
}
interface Informacion {
  alumno: Alumno;
  empresa: Empresa;
  grupo: Grupo;
  empleadores: Empleadores;
  supervisor: Supervisor;
}
interface Props {
    students: Informacion;
    loading: boolean;
}

export default function StudentsPageComponent({ students, loading }: Props) {
    const navigate = useNavigate();
    const {idAlumno, idSemestre, idHorario} = useParams();
    if(!parseInt(idSemestre?? "") || !parseInt(idHorario ?? "") || !parseInt(idAlumno ?? "")) return (<ErrorPage/>);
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
                        <br></br>

                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400 }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>TELÉFONO : </span>{students.alumno.telefono || 'N/A'}
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent: 'center', alignItems: 'center', textAlign: 'center', marginTop: "2px" }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400 }}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>CORREO : </span>{students.alumno.correo || 'N/A'}
                          </Typography>
                        </div>

                        <br></br>
                        <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>Datos del supervisor</span>
                          </Typography>
                        <Divider style={{ margin: '0px', borderTop: '2px solid', borderTopColor: '#6365D9' }} />
                        
                        { students.supervisor ? (
                          <>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>Nombres: </span> <span style={{  fontSize: '1.1rem'}}>{students.supervisor.nombre || 'N/A'} </span>
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>Teléfono: </span>
                            <span style={{  fontSize: '1.1rem'}}>
                              {students.supervisor.telefono ? students.supervisor.telefono : 'N/A'}
                            </span>
                          </Typography>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>Correo: </span>
                            <span style={{  fontSize: '1.1rem'}}>
                              {students.supervisor.correo ? students.supervisor.correo : 'N/A'}
                            </span>
                          </Typography>
                        </div>
                        </>
                        ):

                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{  fontSize: '1.1rem', fontWeight: 500}}> No hay datos del supervisor </span>
                          </Typography>
                        </div>
                        }
                        <br></br>


                        <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>Datos de la empresa</span>
                          </Typography>
                        <Divider style={{ margin: '0px', borderTop: '2px solid', borderTopColor: '#6365D9' }} />

                        { students.empresa ? (
                          <>
                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                            <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                              <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>RUC: </span> <span style={{  fontSize: '1.1rem'}}>{students.empresa.ruc  || 'N/A'} </span>
                            </Typography>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                            <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                              <span style={{ fontWeight: 'bold', fontSize: '1.2rem'}}>RAZÓN SOCIAL: </span> <span style={{  fontSize: '1.1rem'}}>{students.empresa.razon_social  || 'N/A'} </span>
                            </Typography>
                          </div>
                          </>
                        ) : 
                        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                          <Typography variant={"h6"} sx={{ fontWeight: 400}}>
                            <span style={{  fontSize: '1.1rem', fontWeight: 500}}> No hay datos de la empresa</span>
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