import React, { useEffect, useState } from 'react';
import { Box, Button, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import colorConfigs from '../../configs/colorConfigs';
// import { DeliverableStudentData } from './components/DeliverableStudentData';
import List from '@mui/material/List';
import { ListItemButton } from '@mui/material';
import { axiosClient } from '../../services/axiosClient';
import CircularProgress from '@mui/material/CircularProgress';
import {Paper} from '@mui/material';
import { Search } from 'react-bootstrap-icons';
import {Pagination} from '@mui/material';
import { useNavigate, useParams } from "react-router-dom";

type result = {
  id_rolusuario_horario: number,
  id_rolusuario: number,
  codigoPUCP: string,
  nombre_completo: string,
  entregas_realizadas: string,
  entregas_totales: number
}

interface IstudentsDeliverable {
  count: number,
  totalPaginas: number,
  results: result[]
}

type course = {
  id_curso: number,
  nombre: string,
  codigo: string,
  descripcion: string,
  especialidad: number
}

type semester = {
  id_semestre: number,
  nombre: string,
  en_curso: boolean
}

type semesterCourse = {
  id: number,
  nombre: string,
  curso_info: course,
  semestre_info: semester
}

interface Schedule {
  id_horario: number,
  codigo: string,
  nombre: string,
  color: string,
  cursoxsemestre_info: semesterCourse
}

export const FciSentIndexPage = () => {

  const [studentSearch, setStudentSearch] = useState("")
  const [studentsDeliverable, setStudentsDeliverable] = useState<IstudentsDeliverable>()
  const [schedule, setSchedule] = useState<Schedule>()
  const [group, setGroup] = useState("")
  const [selectedPage, setSelectedPage] = useState(1)
  const [groupList, setGroupList] = useState<[{ id_grupo: number, nombre_grupo: string, minimo_horas: number, maximo_horas: number, cursoxsemestre: number}]>()
  const { idHorario } = useParams();
  const navigate = useNavigate();

  const getStudents = async(idHorario : string, nombre : string, grupo : string, pagina : number) =>{
    setStudentsDeliverable(undefined)

    try {
      const response = await axiosClient().get(`/rolusuarioxhorarios/listar_alumnosporhorario/?id_horario=${idHorario}&nombre=${nombre}&grupo=${grupo}&porPagina=5&pagina=${pagina}`);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      setStudentsDeliverable(response.data ? response.data : [])
    } catch (error) {
      console.error(error);
    }

  }

  const getGroup = async() =>{

    try {
      const response = await axiosClient().get(`/horarios/obtener_grupos/?id_horario=${idHorario}`);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      // console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      setGroupList(response.data ? response.data : [])
    } catch (error) {
      console.error(error);
    }

  }

  const getSchedule = async()=>{
    try{
      const response = await axiosClient().get(`horarios/${idHorario}/`);
      if(response){
        const data = response.data;
        setSchedule(data);
        console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      }
    } catch(error){
      console.error(error);
    }
  }

  const handleSearchClick = () => {
    setGroup("")
    setStudentSearch("")
    getStudents(idHorario ? idHorario : "0" , "", "", 1);
  }

  useEffect(()=>{
    getSchedule()
    getStudents(idHorario ? idHorario : "0" , "", "", 1);
    getGroup()
  }, [])

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    setSelectedPage(newPage);
    getStudents(idHorario ? idHorario : "0", studentSearch, group, newPage);
  };

  return (
    <>

      <div style={{minHeight: 'calc(100vh - 99px)', paddingLeft: '2%', paddingRight: '2%', display: 'flex', flexDirection: 'column'}}>

      <Box sx={{minHeight: 'calc(100vh - 99px)', display: 'grid', flexDirection: 'column'}}>

        <Box sx={{display: 'flex', flexDirection: 'column'}}>


          <Box sx={{ backgroundColor: "white", width: '100%'}}>
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: 'left', py: '1%', width: '100%'}}>
                <Typography variant={"h6"} sx={{ fontWeight: 600, fontSize: "20px", marginLeft: '1%'}}>
                  Entregas
                </Typography>
                <Typography variant={"h6"} sx={{ fontSize: "13px", marginLeft: '1%',}}>
                  {schedule ? <>{schedule?.cursoxsemestre_info.semestre_info.nombre} - {schedule?.nombre} - {schedule?.cursoxsemestre_info.curso_info.nombre}</> : 'Cargando...'}
                </Typography>
            </Box>
            <Box sx={{ height: "2px", backgroundColor: colorConfigs.secondary, mt: 0, }} />
          </Box>
        
          <Box sx={{display:"flex", flexDirection:"row", marginTop: '2%'}}>

            <TextField sx={{width:"70%", marginTop: '1%', marginBottom: '1%'}} 
              label="Buscar estudiante" 
              size="small"
              placeholder="Buscar..."
              value={studentSearch} onChange={(e)=>{setStudentSearch(e.target.value)}}
            />

            <FormControl sx={{ width:"15%", marginTop: '1%', marginLeft: '1%' }} size="small">
              <InputLabel>Grupo</InputLabel>
              <Select
                value={group}  
                onChange={(e)=>{setGroup(e.target.value)}}
                label=""
                sx={{  textAlign:"left", fontWeight:"500"}}
              >
                {groupList ? ( groupList.map((groupItem) => {
                  return(
                    <MenuItem value={groupItem.id_grupo}>
                      {groupItem.nombre_grupo}
                    </MenuItem>
                  )
                })) : <></>} 
              </Select>
            </FormControl>

            <Button size= "small" 
                    onClick={handleSearchClick}
                    sx={{
                      textTransform: 'capitalize', 
                      fontSize: 12, 
                      fontWeight: 'bold', 
                      height: 'fit-content', 
                      textDecoration:'underline',
                      '&:hover': { textDecoration:'underline', },
                      marginTop: '1%', 
                      marginLeft: '1%'
                    }}>
              Limpiar
            </Button>

            <Button 
              variant='contained' 
              size='small' 
              onClick={()=>{getStudents(idHorario ? idHorario : "0", studentSearch, group, 1)}}
              sx={{
                height: '34px', 
                width: '10px',
                marginTop: '1%',
                marginLeft: 'auto'
              }}
            >
              <Search fontSize="15px"/>
            </Button>
          </Box>

          <Box sx={{display:"flex", flexDirection:"column", height: '100%', width: '100%',}}>
            <Box sx={{ display:"flex", flexDirection:"row", width: '100%' }}>

              <Typography sx={{display: 'flex', justifyContent: 'center', width:'8%', fontWeight: 'bold'}}>
                Código
              </Typography>

              <Typography sx={{width:'40%', fontWeight: 'bold', marginLeft: '7%'}}>
                  Nombre
              </Typography>

              <Typography sx={{width:'22.5%', justifyContent:'center', display: 'flex', fontWeight: 'bold'}}>
                  Entregas
              </Typography>
                    
            </Box>
            {studentsDeliverable !== undefined && studentsDeliverable.results !== undefined  ? (
              studentsDeliverable.results.length !== 0 ? (
                <>
                  <Box sx={{display:"flex", justifyContent: 'center', height: '100%', width: '100%'}}>

                    <List disablePadding={false} sx={{width: '100%',}}>
                      {studentsDeliverable.results.map((entregable : result)=>{
                        return(
                          <Paper sx={{ 
                            backgroundColor: 'transparent', 
                            borderRadius: '10px',
                            // height: '50%'
                        }}>
                          <ListItemButton
                            onClick={() => {navigate(`/cursos/fci/${idHorario}/entregas/${entregable.id_rolusuario}/view`)}}
                            // selected={selectedIndex === entregable.id_entregable_alumno}
                            disableGutters={false}
                            divider={false}
                            sx={{
                              width: '100%',
                              marginBottom: '8px',
                              paddingLeft: 0,
                              paddingRight: 0,
                              borderRadius: 2,
                              // height: '50%'
                          }}
                          >
                          
                            <Box
                                sx={{
                                display:"flex", 
                                flexDirection:"row",
                                width: '100%',
                                marginTop: '8px',
                                marginBottom: '8px',
                            }}>
                                <Typography sx={{display: 'flex', justifyContent: 'center', width:'8%'}}>
                                    {entregable.codigoPUCP}
                                </Typography>

                                <Typography sx={{width:'40%', marginLeft: '7%'}}>
                                    {entregable.nombre_completo}
                                </Typography>

                                <Typography sx={{width:'22.5%', justifyContent:'center', display: 'flex'}}>
                                    
                                    {entregable.entregas_realizadas}/{entregable.entregas_totales} entregas realizadas
                                </Typography>
                                    
                            </Box>
                          
                          </ListItemButton>
                        </Paper>
                        )
                      })}
                    </List>

                  </Box>  
                </>
              ) : (<div
                    style={{
                      marginTop: "20px",
                      fontSize: "20px",
                      fontWeight: "600",
                      marginLeft: "30px",
                    }}
                  >
                    No se encontraron entregas
                  </div>)
            ) : <Box sx={{width: '100%', my: '2%', display: 'flex', justifyContent: 'center'}}><CircularProgress /></Box>}
          </Box>


        </Box>

        <Box sx={{width: '100%', display: 'flex', justifyContent: 'center', alignSelf: 'end', marginBottom: '2%' }}>
          <Pagination
            count={ studentsDeliverable ?  Math.floor((studentsDeliverable.count/5)+1) : 0 }
            page={selectedPage}
            onChange={handlePageChange}
            showFirstButton
            showLastButton
          />
        </Box>

      </Box>

      </div>

    </>
  )
}