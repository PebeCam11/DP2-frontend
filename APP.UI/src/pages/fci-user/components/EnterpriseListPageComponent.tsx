import React from 'react';
import { courseStyle } from "../../../styles/courseStyle";
import { Box,Button,CardMedia, CircularProgress, Divider, Grid, IconButton, Paper,Typography, Avatar, Rating, useMediaQuery} from "@mui/material";
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from "react";
import { ErrorPage } from '../../ErrorPage';
import { Image } from 'react-bootstrap-icons';

interface Empresa {
  id_empresa: number,
  nombre_comercial: string,
  razon_social: string,
  ruc: string,
  domicilio_fiscal: string,
  valoracion_promedio: number,
  numero_valoraciones: number,
  logo: string,
}

interface Props {
    maximumEnterprises: number;
    enterprises: Array<Empresa>;
    loading: boolean;
    idSemestre: number;
    idEspecialidad: number;
}

export default function EnterpriseListPageComponent({ maximumEnterprises, enterprises, loading, idSemestre, idEspecialidad}: Props) {
    const navigate = useNavigate();
    const {idHorario} = useParams();
    const [id_semestre, setIdSemestre] = useState<number>(idSemestre);
    const [id_especialidad, setIdEspecialidad] = useState<number>(idEspecialidad);

    const handleButtonClick = (idEmpresa: number) => {
        navigate(`/valoraciones/empresa/${idEmpresa}/semestre/${id_semestre}/especialidad/${id_especialidad}/info`);
    };
    const isPhoneSize = useMediaQuery('(max-width:600px)');
    //crear una funcion que redondee la valoracion promedio a un decimal
    const valoracionPromedio = (valoracion: number) => {
      return valoracion.toFixed(1);
    }

    return (
    <>
        
        {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <CircularProgress />
      </Box>
        ):(
            
            <>
                    
            {enterprises?.length > 0 ? (
                <>
                  <Grid container spacing={2}>
                    {enterprises?.map((enterprise, index) => (
                      <Grid item xs={12} sm={6} md={5} lg={4} key={index}>
                        <Paper elevation={1} sx={{
                          display: "flex",
                          flexDirection: "column",
                          
                            border: "1px solid rgba(148, 155, 166, 0.50)",
                            p: 3,
                            mb: isPhoneSize ? 1 : 0, // Agregar margen inferior si es un tamaño de teléfono
                            ...(isPhoneSize ? {
                              width: "100%", // Establecer ancho máximo al 100% en caso de isPhoneSize
                            } : {}),
                          }}>
                          <div style={{ display: 'flex', flexDirection: 'row', width:'100%'}}>
                            <div style={{ display:'flex', width: '45%'}}>
                            <Avatar sx={{ width: '100px', height: '100px' }} src={enterprise.logo !== null ? enterprise.logo : ' '}>
                              <img src={enterprise.logo !== null ? enterprise.logo : ' '} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
                            </Avatar></div>
                            <div style={{ marginLeft: "5px", display:'flex', width:'55%', flexDirection: 'column'}}>
                              <Typography variant={"h6"} sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                              {enterprise?.nombre_comercial !== '' && enterprise?.nombre_comercial !== null ? enterprise.nombre_comercial : enterprise.razon_social}
                              </Typography>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%'}}>
                                <Typography variant="h6" sx={{ fontSize: '1.2rem', color:'#5064F7',
                                fontWeight:600, mr:1}}>
                                  {enterprise.valoracion_promedio ? valoracionPromedio(enterprise.valoracion_promedio) : 0}
                                </Typography>
                                <Rating name="read-only" value={enterprise.valoracion_promedio} readOnly 
                                sx={{color:'#5064F7'}}
                                

                                />
                                </div>
                              <Typography variant="h6" sx={{ fontSize: '0.8rem' }}>
                                {enterprise.numero_valoraciones ? enterprise.numero_valoraciones : 0} {enterprise.numero_valoraciones === 1 ? 'evaluación' : 'evaluaciones'}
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
                              onClick={() => handleButtonClick(enterprise.id_empresa)}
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
                    fontSize: "16px",
                    fontWeight: "600",
                    marginLeft: "30px",
                    alignItems: "center",
                }}
                >
                No se encontraron empresas
                  
                </div>
            )}
            </>
        )
    }
    </>
    );
}