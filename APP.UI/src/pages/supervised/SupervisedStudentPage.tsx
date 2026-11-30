import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Avatar, Box, Card, CardContent,Paper, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent, Typography, Button, Grid} from '@mui/material';
import { useSelector } from 'react-redux';
import { ErrorPage } from '../ErrorPage';
import { IUserData } from '../../context/slices/userSlice';
import { useDispatch } from 'react-redux';
import colorConfigs from '../../configs/colorConfigs';
import { axiosClient } from '../../services/axiosClient';
import SupervidedStudentPageComponent from './components/SupervidedStudentPageComponent';
import { TabLayout } from '../TabLayout';
import { FaFolder, FaPen, FaSortNumericDown, FaTrash} from "react-icons/fa";
import { FileText } from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";
export const SupervisedStudentPage = () => {
  
  const navigate = useNavigate();

  const {roleName} : IUserData = useSelector((state: any) => state.user);
  const {idHorario, idAlumno} = useParams();
  if(!parseInt(idHorario ?? "") || !parseInt(idAlumno ?? "")) return (<ErrorPage/>);

  const [loading, setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);
  const [loading3, setLoading3] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 690);

  const [scheduleName, setScheduleName] = useState<any>();
  const [semesterName, setSemesterName] = useState<any>();
  const [courseName, setCourseName] = useState<any>();
  const [deliverables, setDeliverables] = useState<any>();
  const [student, setStudent] = useState<any>();
  const [idCurso, setIdCurso] = useState<number>(0);

  const getSchedule = async()=>{
    try{
      const response = await axiosClient().get(`horarios/${idHorario}/`);
      if(response){
        const data = response.data;
        setScheduleName(data.nombre);
        setSemesterName(data.cursoxsemestre_info.semestre_info.nombre);
        setCourseName(data.cursoxsemestre_info.curso_info.descripcion);
        setIdCurso(data.cursoxsemestre_info.curso_info.id_curso);
        setLoading(true);
      }
    } catch(error){
      setLoading(true);
      console.log(error);
    } finally{
      setLoading(false);
    }
  }

  const getStudentsxSupervisor = async()=>{
    try{
      const response = await axiosClient().get(`usuarios/informacion_basica`,{
        params: {
          id_perfil: idAlumno,
          id_horario: idHorario
        }
      });

      if(response){
        const data = response.data;
        setStudent(data);
        setLoading2(true);
      }
    } catch(error){
      setLoading2(true);
      console.log(error);
    } finally {
      setLoading2(false);
    }
  }

  const getGradesxStudent= async()=>{
    try{
      const response = await axiosClient().get(`rolusuarioxhorarios/listar_todo_entregablesporalumno/`,{
        params: {
          id_rolusuario: idAlumno,
          id_horario: idHorario
        }
      });

      if(response){
        const data = response.data;
        setDeliverables(data);
        setLoading3(true);
      }
    } catch(error){
      setLoading3(true);
      console.log(error);
    } finally {
      setLoading3(false);
    }
  }


  useEffect(()=>{
    getSchedule();
    getStudentsxSupervisor();
    getGradesxStudent();
    /*This detects the window resize*/
    const checkIfMobile = () =>{
      setIsMobile(window.innerWidth <= 690);
    };

    window.addEventListener('resize',checkIfMobile);
    return ()=>{
      window.removeEventListener('resize',checkIfMobile);
    }
  },[]);

  const arrayButtons = [
    () => {
      const handleClick=()=>{
        navigate(`/supervisados/horarios/${idHorario}/alumnos`);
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
  const handleClick = async(idEntregable:number, idEntrega: number)  => {
    navigate(`/cursos/${idCurso}/entregable/${idEntregable}/view/entrega/${idEntrega}/view`);
  };
  return (

    <>
      {loading ?(
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      ):(
        <>
        <TabLayout title={'Supervisados'} subtitle={`${semesterName} - ${scheduleName} - ${courseName}`} buttons={arrayButtons}>
      <Box>
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", padding: "0px 10px 10px 10px", marginTop:"-10px" }}>

        {/* Right Column (Basic Information)*/}
        <div style={{ flex: 2, width:  "100%",display: 'flex', flexDirection: 'column', alignItems: 'flex-start',marginRight: isMobile ? '0px' : '10px'}}>
        <SupervidedStudentPageComponent
          students={student}
          loading={loading2}
          />
        </div>

        {!loading3? ( <div style={{ flex: 3.5, padding: "0", marginLeft: isMobile? "0px":"50px"}}>
          <div style={{ padding: isMobile? "0px 0px 0px 0px": "0px 0px 0px 0px"}}>
            <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
                <Typography variant={"h6"} sx={{ fontWeight: 600, marginLeft:"10px"}}>
                  Notas - Entregables
                </Typography>
            </Box>
            <Box sx={{height: "2px",backgroundColor: colorConfigs.secondary, m: 1,mt: 0}}/>
            <Grid item xs={12}>
              <Box
                sx={{
                  marginTop: 1,
                  width: '100%',
                  paddingLeft: 2 // Añade un pequeño padding para indentar los entregables
                }}
              >
                {deliverables && deliverables.length > 0 ? (
                  deliverables.map((deliverable: any) => (
                    <Box
                      key={deliverable.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginRight:"23px",
                        padding: '0.5rem 0',
                        borderBottom: '1px solid #ccc',
                        cursor: 'pointer',
                        transition: 'all 0.2s', // Hace que los cambios se apliquen de manera gradual
                        ':hover': {
                          backgroundColor: '#f5f5f5', // Un color de fondo más claro para el efecto hover
                          transform: 'translate(2px, 2px)', // Mueve ligeramente el contenido
                          boxShadow: 'inset 0px 0px 5px rgba(0, 0, 0, 0.2)' // Añade un sombreado interno para el efecto de presión
                        },
                      }}
                      onClick={() => handleClick(deliverable.id_entregable, deliverable.id_entregable_alumno)}
                    >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {/* Icono del entregable basado en es_formulario */}
                    <div
                      style={{
                        ...courseStyle.iconCourseInstruct,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: '1rem'
                      }}
                    >
                      {deliverable.es_formulario 
                        ? <FileText fontSize="20px" color="white" />  // Asume que FormIcon es el ícono para formularios
                        : <FaFolder fontSize="20px" color="white" />
                      }
                    </div>


                      <Typography variant="h6">{deliverable.nombre}</Typography>
                    </Box>

                    {deliverable.es_calificable? (
                    <Box>
                        <Typography variant="h6" style={{marginRight:"15px", fontWeight: 'bold', fontSize: '1.5rem' }}>
                          {deliverable.nota !== null ? deliverable.nota : "--"} / {deliverable.nota_max}
                        </Typography>
                    </Box>):(
                      <Box>
                      <Typography sx={{
                        backgroundColor: deliverable.estado === "OBSERVADO" ? "#C11D1D" :
                          deliverable.estado === "APROBADO" ? "#19AF66" :
                          deliverable.estado === "REVISADO" ? "#19AF66" :
                          deliverable.estado === "ASIGNADO" ? "#F0AE19" :
                          deliverable.estado === "ENTREGADO" ? "#0A819B" : "",
                        borderRadius: 1,
                        marginTop: "0%",
                        display: 'flex',
                        justifyContent: 'center',
                        width: '100%',
                        color: 'white', // Color de letra blanco
                        fontWeight: 'bold',
                        fontSize: 10,
                        marginRight: "20px"
                      }}>
                        {deliverable.estado}
                      </Typography>

                    </Box>
                    )}
                    </Box>
                  ))
                ) : (
                  <Typography variant="body1">No se encuentran entregables disponibles.</Typography>
                )}
              </Box>
            </Grid>
          </div>
          
        </div>):(
          <>
          <Box sx={{ 
                marginTop: "20px",
                fontSize: "20px",
                fontWeight: "600",
                marginRight: "400px", }}> 
          <CircularProgress />
        </Box>
        </>
        )}

        </div>
        </Box>
        </TabLayout>
      </>
      )}

</>
  )
}