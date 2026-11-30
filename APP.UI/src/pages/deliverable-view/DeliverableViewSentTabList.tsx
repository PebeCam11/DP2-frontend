import React, { useEffect, useState } from 'react';
import { Box, Button, FormControl, Grid, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import colorConfigs from '../../configs/colorConfigs';
import { DeliverableStudentData } from './components/DeliverableStudentData';
import List from '@mui/material/List';
import { ListItemButton } from '@mui/material';
import { axiosClient } from '../../services/axiosClient';
import CircularProgress from '@mui/material/CircularProgress';
import {Paper} from '@mui/material';
import { courseStyle } from '../../styles/courseStyle';
import { FileText, Search } from 'react-bootstrap-icons';
import {Pagination} from '@mui/material';
import { panelStyles } from '../../styles/panelStyles';
import { useNavigate, useParams } from "react-router-dom";
import {IconButton} from '@mui/material';
import { FaTimes } from 'react-icons/fa';
import { Files } from 'react-bootstrap-icons';
import { Folder2 } from 'react-bootstrap-icons';

type result = {
      id_entregable_alumno: number,
      cod_PUCP: number,
      nombre: string,
      apellido_p: string,
      apellido_m: string,
      nota_final: number,
      puntaje_max: number,
      estado: string,
      estado_rev_sup: string,
      grupo: string
}

type deliverable = {
  es_calificable: boolean,
  es_form: boolean,
  necesita_aprobacion: boolean,
  titulo: string
}

interface IstudentsDeliverable {
  count: number,
  totalPaginas: number,
  entregable: deliverable,
  results: result[]
}

type studentArchive = {
  id_archivo: number,
  nombre: string,
  tipo_archivo: string
}

interface IselectedDeliverable {
  titulo: string,
  nota_final: number
  archivos_alumno: studentArchive[]
}

export const DeliverableViewSentTabList = () => {
  const [studentSearch, setStudentSearch] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [selectedName, setSelectedName] = useState("")
  const [selectedPName, setSelectedPName] = useState("")
  const [selectedMName, setSelectedMName] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("")
  const [selectedGrade, setSelectedGrade] = useState(-1)
  const [selectedMaxGrade, setSelectedMaxGrade] = useState(-1)
  const [selectedIsForm, setSelectedIsForm] = useState(false)
  const [selectedCalificable, setSelectedCalificable] = useState(false)
  const [selectedStatusRevSup, setSelectedStatusRevSup] = useState('')
  const [selectedDeliverables, setSelectedDeliverables] = useState<IselectedDeliverable>()
  const [studentsDeliverable, setStudentsDeliverable] = useState<IstudentsDeliverable>()
  const [status, setStatus] = useState("")
  const [group, setGroup] = useState("")
  const [colorStatus, setColorStatus] = useState("")
  const [selectedPage, setSelectedPage] = useState(1)
  const [openPanel, setOpenPanel] = useState(false);
  const [statusList, setStatusList] = useState<[]>()
  const [groupList, setGroupList] = useState<[{ id_grupo: number, nombre_grupo: string, minimo_horas: number, maximo_horas: number, cursoxsemestre: number}]>()
  const navigate = useNavigate();
  const { idEntregable, idCurso } = useParams();
                                        
  const getStudents = async(page: number, studentName: string, deliverableStatus: string, groupId: string) =>{
    setStudentsDeliverable(undefined)
    const requestBody = {
      nombre_alumno: studentName,
      estado_entregable: deliverableStatus,
      id_grupo: groupId
    };

    try {
      const response = await axiosClient().post(`/entregable_alumnos/listar/?id_entregable=${idEntregable}&porPagina=5&pagina=${page}`, requestBody);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      setStudentsDeliverable(response.data ? response.data : [])
    } catch (error) {
      console.error(error);
    }

  }

  const getStudentDeliverables = async(deliverableStudentIndex: number) =>{

    try {
      const response = await axiosClient().get(`entregable_alumnos/obtener_datos_simples/?id_entregable_alumno=${deliverableStudentIndex}`,);
      // const response = await axiosClient().get(`entregable_alumnos/obtener_datos_simples/?id_entregable_alumno=1`,);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      // console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data.archivos_alumno);
      setSelectedDeliverables(response.data)
    } catch (error) {
      console.error(error);
    }
    
  }

  const getStatus = async() =>{

    try {
      const response = await axiosClient().get('/entregable_alumnos/obtener_estados/');
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      // console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      setStatusList(response.data ? response.data : [])
    } catch (error) {
      console.error(error);
    }

  }

  const getGroup = async() =>{

    try {
      const response = await axiosClient().get(`/horarios/obtener_grupos/?id_horario=${idCurso}`);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      // console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      setGroupList(response.data ? response.data : [])
    } catch (error) {
      console.error(error);
    }

  }

  const getDownloadArch = async (
    id_archivo: number,
    nombre: string,
    tipo: string
  ) => {
    try {
      const response = await axiosClient().get(`archivos/${id_archivo}/`, {
        responseType: "blob", // Especifica el tipo de respuesta como un blob
      });

      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nombre}${tipo}`; // Especifica el nombre de descarga deseado
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(()=>{
    getStudents(1, "", "", "");
    getStatus()
    getGroup()
  }, [])

  const handleListItemClick = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    index: number,
    name: string,
    p_name: string,
    m_name: string,
    estado: string,
    grade: number,
    maxGrade: number,
    isForm: boolean,
    calificable: boolean,
    statusRevSup: string
  ) => {
    selectedIndex!==index ? setSelectedIndex(index) : setSelectedIndex(-1);
    setSelectedDeliverables(undefined)
    setSelectedName(name)
    setSelectedPName(p_name)
    setSelectedMName(m_name)
    setSelectedStatus(estado)
    setSelectedGrade(grade)
    setSelectedMaxGrade(maxGrade)
    setSelectedIsForm(isForm)
    setSelectedCalificable(calificable)
    setSelectedStatusRevSup(statusRevSup)
    if(index !== selectedIndex && openPanel === false || index === selectedIndex && openPanel === true) setOpenPanel(!openPanel)
    getStudentDeliverables(index)
    switch (estado) {
      case "OBSERVADO":
          setColorStatus("#C11D1D")
          break;
      case "ASIGNADO":
          setColorStatus("#F0AE19")
          break;
      case "ENTREGADO":
          setColorStatus("#0A819B")
          break;
      case "PLAZO VENCIDO":
          setColorStatus("#949BA6")
          break;
      case "APROBADO":
          setColorStatus("#0A819B")
          break;
      case "REVISADO":
          setColorStatus("#19AF66")
          break;
      default:
          break;
    }
  };

  const handleClosePanel = () => {
    setSelectedIndex(-1);
    setOpenPanel(false)
  }

  const handleSearchClick = () => {
    setGroup("")
    setStatus("")
    setStudentSearch("")
    getStudents(1, "", "", "");
  }

  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    setSelectedPage(newPage);
    getStudents(newPage, studentSearch, status, group);
  };


  return (
    <>
      <div style={{minHeight: 'calc(100vh - 99px)', paddingLeft: '2%', paddingRight: '2%', display: 'flex', flexDirection: 'column'}}>

      <Box sx={{minHeight: 'calc(100vh - 99px)', display: 'grid', flexDirection: 'column'}}>

        <Box sx={{display: 'flex', flexDirection: 'column'}}>


          <Box sx={{ backgroundColor: "white", width: '100%'}}>
            <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
                <div
                  style={{
                    ...courseStyle.iconCourseInstruct,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginLeft: '1%'
                  }}
                >
                  {studentsDeliverable?.entregable.es_form ? <FileText fontSize="20px" color="white" /> : <Folder2 fontSize="20px" color="white"/>}

                </div>
                <Typography variant={"h6"} sx={{ fontWeight: 600, fontSize: "20px", marginLeft: '1%',}}>
                  {studentsDeliverable ? studentsDeliverable.entregable.titulo : 'Cargando...'}
                </Typography>
                <Button
                  variant="outlined"
                  color="primary"
                  sx={{
                    textTransform: "none",
                    alignContent: 'center',
                    justifyContent: 'center',
                    marginLeft: 'auto',
                  }}
                  onClick={()=>{navigate(`/cursos/${idCurso}/view/entregables`);}}
                >
                  Volver a entregables
                </Button>
            </Box>
            <Box sx={{ height: "2px", backgroundColor: colorConfigs.secondary, mt: 0, }} />
          </Box>
        
          <Box sx={{display:"flex", flexDirection:"row", marginTop: '2%'}}>

            <TextField sx={{width:"50%", marginTop: '1%', marginBottom: '1%'}} 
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

            <FormControl sx={{ width:"15%", marginTop: '1%', marginLeft: '1%' }} size="small">
              <InputLabel>Estado</InputLabel>
              <Select
                value={status}  
                onChange={(e)=>{setStatus(e.target.value)}}
                label=""
                sx={{  textAlign:"left", fontWeight:"500"}}
              >
                {statusList ? ( statusList.map((statusItem: string) => {
                  return(
                    <MenuItem value={statusItem.toUpperCase()}>
                      {statusItem}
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
              onClick={()=>{getStudents(1, studentSearch, status, group)}}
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
                  Calificación
              </Typography>

              <Typography sx={{width:'12%', justifyContent:'center', display: 'flex', fontWeight: 'bold', marginLeft: '10.5%'}}>
                  Estado
              </Typography>
                    
            </Box>
            {studentsDeliverable !== undefined && studentsDeliverable.results !== undefined  ? (
              studentsDeliverable.results.length !== 0 ? (
                <>
                  <Box sx={{display:"flex", justifyContent: 'center', height: '100%', width: '100%'}}>

                    <List disablePadding={false} sx={{width: '100%',}}>
                      {studentsDeliverable.results.map((entregable)=>{
                        return(
                          <Paper sx={{ 
                            backgroundColor: 'transparent', 
                            borderRadius: '10px',
                            // height: '50%'
                        }}>
                          <ListItemButton
                            onClick={(event) => handleListItemClick(event, entregable.id_entregable_alumno, entregable.nombre, entregable.apellido_p, entregable.apellido_m, entregable.estado, entregable.nota_final, entregable.puntaje_max, studentsDeliverable.entregable.es_form, studentsDeliverable.entregable.es_calificable, entregable.estado_rev_sup)}
                            selected={selectedIndex === entregable.id_entregable_alumno}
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
                            <DeliverableStudentData code={`${entregable.cod_PUCP}`} name={entregable.nombre} p_name={entregable.apellido_p} m_name={entregable.apellido_m} grade={`${entregable.nota_final}`} maxGrade={`${entregable.puntaje_max}`} status={entregable.estado} calificable={`${studentsDeliverable.entregable.es_calificable}`} revStatus={entregable.estado_rev_sup}/>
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

      <Box
        sx={{ ...panelStyles.panel, ...(openPanel && panelStyles.panelOpen),}}
        display="flex"
        flexDirection="column"
      >
        <Box sx={{ width: '10%', mt: -0.5, mr: -0.5 }}>
          <IconButton onClick={handleClosePanel}>
            <FaTimes />
          </IconButton>
        </Box>
        <Box sx={{px: '5%', height: '100%', display: 'grid'}}>
          <Box sx={{width: '100%',display: 'flex', flexDirection:'column', }}>
            {selectedIndex !== -1 ? (
              <>
                <Box sx={{width: '100%', display: 'flex', flexDirection:'row'}}>
                    <Typography component="h1" variant="h5" sx={{width: '50%', display: 'flex', justifyContent:'left', paddingLeft:'0%', paddingTop: '3%'}}>
                    {selectedName} {selectedPName} {selectedMName}
                  </Typography>
                </Box>

                <Box sx={{width: '100%', display: 'flex', flexDirection:'row', marginTop: '2%', alignContent: 'center'}}>
                  <Typography sx={{
                          border: 2, 
                          borderRadius: 1, 
                          display: 'flex', 
                          justifyContent: 'center', 
                          alignContent: 'center',
                          width: '35%',
                          color: colorStatus,
                          fontWeight: 'bold',
                          fontSize: 13
                      }}>
                          {selectedStatus}
                  </Typography>                    
                  <Typography  component="h1" variant="h5" sx={{display: 'flex', justifyContent:'right', marginLeft: 'auto'}}>
                    {selectedCalificable ? <>{selectedGrade? selectedGrade : "-"}/{selectedMaxGrade}</> : selectedStatusRevSup}
                  </Typography>
                </Box>
                
                <Grid container 
                      direction="column"
                      justifyContent="space-around"
                      // alignItems="center"
                      sx={{width: '100%', marginTop: '4%', flexWrap: 'wrap', display: 'flex'}}>

                  {selectedIsForm ? (

                      <Button
                        sx={{
                          border: "1px solid rgba(148, 155, 166, 0.50)",
                          width: "100%",
                          display: "flex",
                          justifyContent: "space-between",
                          backgroundColor: selectedStatus === "REVISADO"
                          ? "rgba(148, 155, 166, 0.30)"
                          : "var(--tu-color-activo, valor-por-defecto)"
                        }}
                        // disabled={selectedStatus=="REVISADO"}
                        onClick={()=>{navigate(`/cursos/${idCurso}/entregable/${selectedIndex}/assign/form`)}}
                      >
                        <FileText
                          fontSize="30px"
                          color="rgba(99, 101, 217, 1)"
                          style={{ marginRight: "10px" }}
                        />
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            width: "90%",
                            textAlign: "left",
                          }}
                        >
                          <Typography
                            sx={{
                              color: "var(--text-secondary, rgba(0, 0, 0, 0.60))",
                              fontSize: "14px",
                              fontWeight: "400",
                            }}
                          >
                            {selectedDeliverables?.titulo} 
                          </Typography>
                          <Typography
                            sx={{
                              color: "var(--Primary, #1C2536)",
                              fontSize: "14px",
                              fontWeight: "400",
                            }}
                          >
                            Formulario
                          </Typography>
                        </Box>
                      </Button>

                    ) : (
                    selectedDeliverables?.archivos_alumno ? (
                    selectedDeliverables.archivos_alumno.length !== 0 ? (
                    selectedDeliverables.archivos_alumno.map((arch)=>{
                      return(
                        <>
                       
                          <Button
                            sx={{
                              display: "flex",
                              flexDirection: "row",
                              border: "1px solid rgba(148, 155, 166, 0.50)",
                              borderRadius: "var(--borderRadius, 4px)",
                              padding: "5px",
                              marginBottom: '2%'
                            }}
                            onClick={() => {
                              getDownloadArch(arch.id_archivo, arch.nombre, arch.tipo_archivo);
                            }}
                          >
                            <div style={{ display: "flex", flexDirection: "row" }}>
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
                                <Typography
                                  variant="body1"
                                  sx={{
                                    textAlign: "left",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    width: "90%",
                                  }}
                                >
                                  {arch.nombre}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontSize: "14px",
                                    textAlign: "left",
                                    width: "90%",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {arch.tipo_archivo}
                                </Typography>
                              </div>
                            </div>
                          </Button>
                       
                        </>
                      )
                    })) : (<div
                            style={{
                              marginTop: "20px",
                              fontSize: "20px",
                              fontWeight: "600",
                              marginLeft: "30px",
                            }}
                          >
                            No hay entregas realizadas
                          </div>)
                  ) : <>  <CircularProgress /> </>
                  )}
                </Grid>
              </>
            ) : <></>}
          </Box>
          <Box sx={{display: 'flex'}}>
            {selectedStatus === "APROBADO" || selectedStatus === "ENTREGADO" || selectedStatus === "PLAZO VENCIDO" || selectedStatus === "ASIGNADO" ? (
              <Button onClick={()=>{navigate(`/cursos/${idCurso}/entregable/${idEntregable}/view/entrega/${selectedIndex}/view`)}} variant='contained' size='large' sx={{display: 'flex', width: '35%', alignSelf: 'end', marginLeft: 'auto', textTransform: 'capitalize', marginBottom: '3%'}}>
                Revisar
              </Button>) :
              selectedStatus === "REVISADO" ? (
                <Button onClick={()=>{navigate(`/cursos/${idCurso}/entregable/${idEntregable}/view/entrega/${selectedIndex}/view`)}} variant='outlined' size='large' sx={{display: 'flex', width: '35%', alignSelf: 'end', marginLeft: 'auto', textTransform: 'capitalize', marginBottom: '3%'}}>
                  Ver revisión
                </Button>
              ) : <></>
            }
            
            
          </Box>
          
        </Box>
      </Box>
      {openPanel && <Box sx={panelStyles.overlay} onClick={() => { handleClosePanel() }}/>}

      </div>
    </>
  )
}  