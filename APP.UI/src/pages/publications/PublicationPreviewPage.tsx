import React, { useEffect, useState } from 'react';
import { Avatar, Box, Paper, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent, Typography, Button, Grid, useMediaQuery, Divider, IconButton, CardMedia} from '@mui/material';
import { useSelector } from 'react-redux';
import { axiosClient } from '../../services/axiosClient';
import { axiosClientBlob } from '../../services/axiosClientBlob';
import colorConfigs from '../../configs/colorConfigs';
import axios, { AxiosError, AxiosResponse } from 'axios';
import { IUserData } from '../../context/slices/userSlice';
import { TabLayout } from '../TabLayout';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ErrorPage } from '../ErrorPage';
import {Calendar, CalendarWeekFill, FileText, Files, Folder } from "react-bootstrap-icons";
import { ImageCarousel } from './components/ImageCarousel';
export const PublicationPreviewPage = () => {
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const { idPublication } = useParams();
  if(!parseInt(idPublication ?? "")) return (<ErrorPage/>);
  const navigate = useNavigate();
  const location = useLocation();
  const [loading,setLoading] = useState<boolean>(true);
  const isPhoneSize = useMediaQuery('(max-width:600px)');
  const [publication, setPublication] = useState<any>();
  
  
  let archivosTemp: any;
  const [uploadedFileNames, setUploadedFileNames] = useState<any>([]);
  const getPublication = async () => {
    try {
      const response = await axiosClient().get(`publicaciones/${idPublication}`);
      if (response) {
        const data = response.data;
        setPublication(data);
        console.log("publicacion", data);
      }
    } catch (error) {
      console.error(error); 
    } finally {
      setLoading(false);
    }
  }
  

  useEffect(()=>{
    getPublication();
  },[]);

  const getDownloadFile = async (id_archivo:number, nombre:string, tipo:string) => {
    try {
      const response = await axiosClient().get(`archivos/${id_archivo}/`, {
        responseType: "blob", 
      });

      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nombre}${tipo}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error(error);
    }
  };

  const arrayButtons = [
    () => {
      const handleClick=()=>{
        navigate(`/conf-publicaciones/mgmt`);
      }
      return (
        <Button 
        variant="outlined" 
        color="primary" 
        sx={{ textTransform: 'capitalize', marginRight: '20px' }} 
        onClick={()=>handleClick()}>
          Regresar
        </Button>
      )
    }
  ]


  let fechaFormateada = "";

  if (publication && publication.fecha_modificacion) {
    const fechaModificacion = new Date(publication.fecha_modificacion);
    const meses = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];
    const dia = fechaModificacion.getDate();
    const mes = meses[fechaModificacion.getMonth()];
    const año = fechaModificacion.getFullYear();
    fechaFormateada = `${dia} de ${mes} de ${año}`;
  }

  return (
    <>
    <TabLayout title={'Visualización de la publicación'} buttons={arrayButtons}>
      {loading ?(
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      ):(
        <Box sx={{ marginX: 'auto', maxWidth: '900px', width: '90%', '@media (max-width:800px)': { width: '90%' } }}>
          <div>
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', width: '100%' }}>
            <Typography sx={{ fontSize: '1.0rem', fontWeight: 600, marginLeft: "10px", textTransform: 'uppercase', color: colorConfigs.secondary, letterSpacing: '0.2em' }}>
              {publication.tema}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', width: '100%' }}>
            <Typography variant="h2" sx={{ fontWeight: 600, marginLeft: "10px", textTransform: 'uppercase', color: colorConfigs.primary }}>
              {publication.titulo}
            </Typography>
          </Box>
          <br></br>

          {publication && publication.imagenes && (
              <ImageCarousel images={publication.imagenes} />
            )}
          <br></br>
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', width: '100%'}}>
            <Typography variant={"h4"} sx={{ fontWeight: 400, marginLeft: "10px", color: "#878686" }}>
              {publication.subtitulo}
            </Typography>
          </Box>
          <Box sx={{ height: "1px", backgroundColor: "rgba(148, 155, 166, 0.5)", m: 1, mt: 0 }} />
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
            <Typography variant={"h6"} sx={{ fontWeight: 400, marginLeft: "10px" }}>
              <span style={{ fontWeight: 'bold', color: 'black' }}>Autor:</span> {publication.autor.nombre} 
            </Typography>
          </Box>
          <Box sx={{ height: "1px", backgroundColor: "rgba(148, 155, 166, 0.5)", m: 1, mt: 0 }} />
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
            <Typography variant={"h6"} sx={{ fontWeight: 400, marginLeft: "10px" }}>
              {fechaFormateada}
            </Typography>
          </Box>
          <br></br>
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%' }}>
            <Typography sx={{ fontSize: '1.2rem', fontWeight: 400, marginLeft: "10px", color: "#878686" }} dangerouslySetInnerHTML={{ __html: publication.contenido }} />
          </Box>
          </Box>
          <br></br>
          {publication.archivos && publication.archivos.length > 0 && (
  <>
    <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%' }}>
      <Typography variant={"h6"} sx={{ fontWeight: 600, marginLeft: "10px" }} >
        {"Recursos"}
      </Typography>
    </Box>
    <Box sx={{ height: "2px", backgroundColor: colorConfigs.secondary, m: 1, mt: 0 }} />
    {publication.archivos.map((arch: any) => (
      <Button
        key={arch.id_archivo}
        sx={{
          display: "flex",
          flexDirection: "row",
          border: "1px solid rgba(148, 155, 166, 0.50)",
          borderRadius: "var(--borderRadius, 4px)",
          padding: "5px",
          marginLeft: "10px",
        }}
        onClick={() => { getDownloadFile(arch.id_archivo, arch.nombre, arch.tipo_archivo); }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <Files style={{ fontSize: "20px" }} />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: "10px",
            minWidth: "178px",
            maxWidth: "178px",
          }}
        >
          <Typography variant="body1" sx={{
            textAlign: "left",
            width: "70%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
            {arch.nombre}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontSize: "14px", textAlign: "left",
              width: "50%",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {arch.tipo_archivo}
          </Typography>
        </div>
      </Button>
    ))}
  </>
)}

          </div>
        </Box>

      )
      }
    </TabLayout>
    </>
  )
}