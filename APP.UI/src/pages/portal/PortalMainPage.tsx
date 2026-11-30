import React, { useEffect, useState } from 'react';
import { Box, Button, Card, CardContent, CardMedia,FormControl, CircularProgress, MenuItem, Select, Typography, useMediaQuery } from '@mui/material';
import colorConfigs from '../../configs/colorConfigs';
import { TopbarPortal } from "../../layouts/TopbarPortal"
import { axiosClient } from '../../services/axiosClient';
import { useNavigate } from 'react-router-dom';
import { SelectChangeEvent } from '@mui/material/Select';
import sacpImage from '../../assets/SACP_BLANCO.png';
import imgPUCP from '../../assets/ImagePUCP.png';
import imgPUCP1 from '../../assets/ImagePUCP1.png'
import imgPUCP2 from '../../assets/ImagePUCP2.png';
interface Profile {
  codigo: string;
  id_rol: number;
  nombre: string;
}

interface Specialty {
  nombre: string;
  id_especialidad: number;
}

interface Publication {
  id_publicacion: number;
  tema: string;
  titulo: string;
  es_sobre_el_proceso: boolean;
  imagen: {
    id_archivo: number;
    nombre: string;
    tipo_archivo: string;
    url_s3: string;
  } | null;
}
export const PortalMainPage = () => {
  const navigate = useNavigate();
  const [specialtys, setSpecialtys] = useState<Specialty[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading,setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);
  const [loading3, setLoading3] = useState<boolean>(true);
  const [isStarting, setIsStarting] = useState<boolean>(false);

  const [profileSelected, setProfileSelected] = useState('');
  const [specialtySelected, setSpecialtySelected] = useState('');
  const [specialityId, setSpecialityId] = useState<number>(0);
  const [profileId, setProfileId] = useState<number>(0);


  const handleCardClick = (idPublication: number) => {
    // Navegar a la página deseada con el ID de la publicación
    const url = `/portal/${idPublication}/view`;
    window.open(url, '_blank');
  };

  function handleChangeProfile (nombre: string, id_rol: number) {
    setProfileSelected(nombre);
    setProfileId(id_rol);
  }

  function handleChangeSpecialty(nombre: string, id_especialidad: number) {
    setSpecialtySelected(nombre);
    setSpecialityId(id_especialidad)
  }
  const getRol = async () =>{
    try{
      const response = await axiosClient().get('roles/listar_opciones/');
      if (response) {
        const data = response.data;
        setProfiles(data);
        console.log("ROLES", data);
      }
    }catch (error) {
      console.error(error); 
    } finally {
      setLoading(false);
    }
  }

  const getSpecialtys = async () =>{
    try{
      const response = await axiosClient().get('especialidades/listar_especialidades/');
      if (response) {
        const data = response.data;
        setSpecialtys(data);
        console.log("Especialidades", data);
        setLoading2(true);
      }
    }catch (error) {
      console.error(error); 
    } finally {
      setLoading2(false);
    }
  }

const getPublications = async () =>{
  setIsStarting(true);
  setLoading3(true);
  try{
    const response = await axiosClient().get(`publicaciones/listar_publicaciones_porperfil_y_especialidad/?id_perfil=${profileId}&id_especialidad=${specialityId}`);
    if (response) {
      const data = response.data;
      setPublications(data);
      console.log("Resultado publicaciones", data);
      setLoading3(true);
    }
  }catch (error) {
    console.error(error); 
  } finally {
    setLoading3(false);
  }
}

  useEffect(()=>{
    getRol();
    getSpecialtys();
  },[]);

  useEffect(() => {
    if (profiles.length > 0) {
      const firstProfile = profiles[0];
      setProfileSelected(firstProfile.codigo);
      setProfileId(firstProfile.id_rol);
    }
  }, [profiles]);

  useEffect(() => {
    if (specialtys.length > 0) {
      const firstSpecialty = specialtys[0];
      setSpecialtySelected(firstSpecialty.nombre);
      setSpecialityId(firstSpecialty.id_especialidad);
    }
  }, [specialtys]);

  useEffect(()=>{
    if(specialityId!== 0 && profileId!==0){
      getPublications();
    }
  },[specialityId,profileId]);


  const handleClick = () => {
    navigate('/Login');
  };

  return (
    <>
      {/* Barra lateral azul */}
      <Box
        position='fixed'
        sx={{
          width: '100%',
          backgroundColor: colorConfigs.primary, // Este es el color azul.
          color: colorConfigs.topbar.color,
          height: '55px', // Altura de la barra azul
          zIndex: 5000,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* Espacio vacío a la izquierda */}
        <Box sx={{ flex: 1 }}></Box>

        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', py: 1.5, px: 2 }}>
          <img src={sacpImage} alt="Imagen de SACP" style={{ width: "80px", height: "40px" }}/>
          </Box>
        </Box>
        {loading && loading2 ? (
          
          <Box sx={{
            position: 'fixed', // Posicionamiento fijo
            top: '75px', // Abajo de la barra superior azul
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center', // Centra horizontalmente
            zIndex: 5000 // Asegura que se muestre sobre otros elementos
          }}>
            {/* Icono de cargando */}
            <CircularProgress />
          </Box>
      ):(
        <>
        {/*  Barra morada */}
        <Box
          position='fixed'
          sx={{
            top: "55px",
            width: '100%',
            backgroundColor: colorConfigs.secondary, // Este es el color morado.
            color: colorConfigs.topbar.color,
            height: '50px', // Altura de la barra morada
            zIndex: 5000,
            display: 'flex',
            alignItems: 'center',
          }}
        >
<FormControl variant="filled" sx={{ minWidth: 120, m: 0}}>
  <Select
    value={profileSelected || ''}
    displayEmpty
    onChange={(event: SelectChangeEvent<string>) => {
      const selectedProfile = profiles.find(profile => profile.codigo === event.target.value);
      if (selectedProfile) {
        handleChangeProfile(selectedProfile.codigo, selectedProfile.id_rol);
      }
    }}
    renderValue={
      () => (
        <Box sx={{ fontWeight: 'bold', color: 'white' }}>
          {profileSelected}
        </Box>
      )
    }
    
    MenuProps={{
      PaperProps: {
        style: {
          backgroundColor: 'white',
          boxShadow: 'none',
        },
      },
      style: {
        zIndex: 5000,
      },
    }}
    sx={{
      backgroundColor: colorConfigs.secondary,
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: colorConfigs.secondary, // Asegúrate de que esto coincida con el fondo
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: colorConfigs.secondary, // Igual para el hover
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: colorConfigs.secondary, // Igual cuando el Select está enfocado
      },
      // Esto elimina la línea debajo del input
      "& .MuiInput-underline:after": {
        borderBottom: 'none',
      },
      // Esto elimina la línea durante el estado de error
      "& .MuiInput-underline.Mui-error:after": {
        borderBottom: 'none',
      },
      // Esto elimina la línea debajo del input cuando está en hover
      "&:hover .MuiInput-underline:before": {
        borderBottom: 'none',
      },
      // Esto elimina la línea debajo del input antes de que sea tocado
      "& .MuiInput-underline:before": {
        borderBottom: 'none',
      },
    }}
  >
    {profiles && profiles.map((profile: any) => (
      <MenuItem 
        key={profile.id_rol} 
        value={profile.codigo}
        sx={{
          fontWeight: profileSelected === profile.codigo ? 'bold' : 'normal',
          color: profileSelected === profile.codigo ? 'black' : 'inherit',
          backgroundColor: profileSelected === profile.codigo ? 'secondary.main' : 'inherit'
        }}>
        {profile.codigo}
      </MenuItem>
    ))}
  </Select>
</FormControl>

<FormControl variant="filled" sx={{ minWidth: 120, m: 0 }}>
<Select
  value={specialtySelected || ''}
  displayEmpty
  onChange={(event: SelectChangeEvent<string>) => {
    const selectedSpecialty = specialtys.find(specialty => specialty.nombre === event.target.value);
    if (selectedSpecialty) {
      handleChangeSpecialty(selectedSpecialty.nombre, selectedSpecialty.id_especialidad);
    }
  }}

  renderValue={
    () => (
      <Box sx={{ fontWeight: 'bold', color: 'white' }}>
        {specialtySelected}
      </Box>
    )
  }

  MenuProps={{
    PaperProps: {
      style: {
        backgroundColor: 'white',
        boxShadow: 'none',
      },
    },
    style: {
      zIndex: 5000,
    },
  }}
  sx={{
    backgroundColor: colorConfigs.secondary,
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: colorConfigs.secondary, // Asegúrate de que esto coincida con el fondo
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: colorConfigs.secondary, // Igual para el hover
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: colorConfigs.secondary, // Igual cuando el Select está enfocado
    },
    // Esto elimina la línea debajo del input
    "& .MuiInput-underline:after": {
      borderBottom: 'none',
    },
    // Esto elimina la línea durante el estado de error
    "& .MuiInput-underline.Mui-error:after": {
      borderBottom: 'none',
    },
    // Esto elimina la línea debajo del input cuando está en hover
    "&:hover .MuiInput-underline:before": {
      borderBottom: 'none',
    },
    // Esto elimina la línea debajo del input antes de que sea tocado
    "& .MuiInput-underline:before": {
      borderBottom: 'none',
    },
  }}
>
  
  {specialtys && specialtys.map((specialty: any) => (
    <MenuItem 
      key={specialty.id_especialidad} 
      value={specialty.nombre}
      sx={{
        fontWeight: specialtySelected === specialty.nombre ? 'bold' : 'normal',
        color: specialtySelected === specialty.nombre ? 'black' : 'inherit',
        backgroundColor: specialtySelected === specialty.nombre ? 'secondary.main' : 'inherit'
      }}>
      {specialty.nombre}
    </MenuItem>
  ))}
</Select>

</FormControl>


        {/* Contenido de la barra morada */}
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', py: 1.5, px: 2 }}>
      <Button
        sx={{
          '&:hover': {
            backgroundColor: '#1C2536', 
          },
        }}
        onClick={handleClick}
      >
        <Typography
          sx={{
            fontSize: '1.0rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            color: 'white',
            letterSpacing: '0.1em',
          }}
        >
          INTRANET
        </Typography>
      </Button>
    </Box>
      </Box>
      {isStarting && loading3?(
      <Box sx={{
        position: 'fixed', 
        top: '125px', // Posición después de las barras superior y morada
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 5000
      }}>
            <CircularProgress />
          </Box>
        ):(
          <Box sx={{
            pt: "120px", 
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 2,
            pb: 2, 
            position: 'relative', 
            zIndex: 1, 
          }}>
      {publications && publications.map((publication) => (
        <Button key={publication.id_publicacion} onClick={() => handleCardClick(publication.id_publicacion)}>
        <Card key={publication.id_publicacion} sx={{ width: publication.es_sobre_el_proceso ? 600 : 300 }}>
          <CardMedia
            component="img"
            height="140"
            image={publication.imagen ? publication.imagen.url_s3 : (publication.es_sobre_el_proceso ? imgPUCP2 : imgPUCP1)}
            alt={publication.tema}
          />

          <CardContent>
            <Typography gutterBottom variant="h5" component="div">
              {publication.tema}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {publication.titulo}
            </Typography>
          </CardContent>
        </Card>
        </Button>
      ))}
    </Box>

        )}
        </>
      )} 
    </>
  )
}