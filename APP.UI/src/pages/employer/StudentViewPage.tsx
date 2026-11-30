import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Avatar, Box, Paper, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent, Typography, Button, Grid} from '@mui/material';
import { useSelector } from 'react-redux';
import { ErrorPage } from '../ErrorPage';
import { IUserData } from '../../context/slices/userSlice';
import { useDispatch } from 'react-redux';
import colorConfigs from '../../configs/colorConfigs';
import { axiosClient } from '../../services/axiosClient';
import { TabLayout } from '../TabLayout';
import { FaFolder, FaPen, FaSortNumericDown, FaTrash} from "react-icons/fa";
import { FileText } from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";
import StudentsPageComponent from './components/StudentsPageComponent';
export const StudentViewPage = () => {
  const navigate = useNavigate();
  const {roleName} : IUserData = useSelector((state: any) => state.user);
  const {idAlumno, idSemestre, idHorario} = useParams();
  if(!parseInt(idSemestre?? "") || !parseInt(idHorario ?? "") || !parseInt(idAlumno ?? "")) return (<ErrorPage/>);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);
  const [loading3, setLoading3] = useState<boolean>(true);
  const [loading4, setLoading4] = useState<boolean>(true);
  const [semesterName, setSemesterName] = useState<any>();
  const [semester, setSemester] = useState<string>("Semestre");
  const [student, setStudent] = useState<any>();
  const [supervisor, setSupervisor] = useState<any>();
  const [deliverables, setDeliverables] = useState<any>();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 690);
  
  const getSemester = async()=>{
    try{
      const response = await axiosClient().get(`semestres/${idSemestre}`);
      if(response){
        const data = response.data;
        setSemesterName(data.nombre);
        setLoading(true);
      }
    } catch(error){
      setLoading(true);
      console.log(error);
    } finally{
      setLoading(false);
    }
  }
  const getStudentsxEmpleador = async()=>{
    try{
      const response = await axiosClient().get(`usuarios/informacion_basica`,{
        params: {
          id_perfil: idAlumno,
          id_horario: idHorario
        }
      });
      if(response){
        const data = response.data;
        console.log("INFORMACIÓN", data);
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
      const response = await axiosClient().get(`rolusuarioxhorarios/listar_entregablesporalumno/`,{
        params: {
          id_rolusuario: idAlumno,
          id_horario: idHorario
        }
      });

      if(response){
        const data = response.data;
        console.log("Entregable para revisión",data);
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
    getSemester();
    getStudentsxEmpleador();
    //getStudentsxSupervisor();
    getGradesxStudent();
    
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
        navigate(`/alumnos/index`);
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
  const handleClick = async(idEntregableAlumno: number)  => {
    navigate(`/alumnos/alumno/${idAlumno}/semestre/${idSemestre}/horario/${idHorario}/entregable/${idEntregableAlumno}/approve`);
  };
  return (
    <>
    {loading ?(
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      ):(
        <>
        <TabLayout title={'Alumnos'} subtitle={`${semester}  ${semesterName}`} buttons={arrayButtons}>
          <Box>
          <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", padding: "0px 10px 10px 10px", marginTop:"-10px" }}>
            {/* Right Column (Basic Information)*/}
            <div style={{ flex: 2, width:  "100%",display: 'flex', flexDirection: 'column', alignItems: 'flex-start',marginRight: isMobile ? '0px' : '10px'}}>
              <StudentsPageComponent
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
                      onClick={() => handleClick(deliverable.id_entregable_alumno)}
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

                    </Box>
                  ))
                ) : (
                  <>
                  <div
                style={{
                    marginTop: "20px",
                    fontSize: "18px",
                    fontWeight: "600",
                }}
                >
                No se encuentran entregables que necesitan aprobación
                </div>
</>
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
  )
}
</>
)
}