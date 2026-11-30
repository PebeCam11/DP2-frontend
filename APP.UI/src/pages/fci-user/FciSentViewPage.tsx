import React, { useEffect, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import colorConfigs from '../../configs/colorConfigs';
import { axiosClient } from '../../services/axiosClient';
import CircularProgress from '@mui/material/CircularProgress';
import { FileText } from 'react-bootstrap-icons';
import { useNavigate, useParams } from "react-router-dom";
import { Files } from 'react-bootstrap-icons';
import DownloadModal from './components/DownloadModal';
import ModalLoading from '../employer/ModalLoading';

type archive = {
  nombre: string,
  extension: string,
  id: number
}

interface Deliverable {
  nombre_entregable: string,
  id_entregablealumno: number,
  id_entregable: number,
  estado: string,
  "es_formulario ": boolean,
  archivos: archive[]
}

interface StudentsDeliverable {
  nombre_alumno: string,
  entregables: Deliverable[]
}

interface DeliverableDownload {
  nombre_entregable: string,
  id_entregablealumno: number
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
  curso_info: course
  semestre_info: semester
}

interface Schedule {
  id_horario: number,
  codigo: string,
  nombre: string,
  color: string,
  cursoxsemestre_info: semesterCourse,
}


export const FciSentViewPage = () => {
  const navigate = useNavigate();
  const { idHorario, idEntrega } = useParams();
  const [studentsDeliverables, setStudentsDeliverables] = useState<StudentsDeliverable>()
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [deliverablesDownload, setDeliverablesDownload] = useState<DeliverableDownload[]>()
  const [schedule, setSchedule] = useState<Schedule>()
  const [modalLoading, setModalLoading] = useState<boolean>(false);
  const idDeliverablesDownl : number[] = []

  const getDeliverables = async() =>{

    try {
      const response = await axiosClient().get(`/entregable_alumnos/listar_entregables_fci/?id_rolusuario=${idEntrega}&id_horario=${idHorario}`);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      setStudentsDeliverables(response.data ? response.data : {})

      const delDownlAux : DeliverableDownload[] = []

      if(response.data){

        response.data.entregables.map((deliverable : Deliverable)=>{
          const newDel : DeliverableDownload = {
            nombre_entregable: '',
            id_entregablealumno: -1
          }

          if(deliverable.estado === "REVISADO"){
            newDel['id_entregablealumno'] = deliverable.id_entregablealumno
            newDel['nombre_entregable'] = deliverable.nombre_entregable
            
            delDownlAux.push(newDel)
          }
        
        })
      }

      setDeliverablesDownload(delDownlAux)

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
      }
    } catch(error){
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
    getSchedule()
    getDeliverables()
  }, [])

  const exit = () => {
    setOpenModal(false);
  };

  const handleCheckBoxChange = (id : number) => {
    if(idDeliverablesDownl.includes(id)) idDeliverablesDownl.splice(idDeliverablesDownl.indexOf(id), 1)
    else idDeliverablesDownl.push(id)
  }


  return (
    <>

      <div style={{minHeight: 'calc(100vh - 99px)', paddingLeft: '2%', paddingRight: '2%', display: 'flex', flexDirection: 'column'}}>

        <Box sx={{minHeight: 'calc(100vh - 99px)', display: 'grid', flexDirection: 'column'}}>

          <Box sx={{display: 'flex', flexDirection: 'column'}}>

            <Box sx={{ backgroundColor: "white", width: '100%'}}>
              <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
                
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: 'left', width: '50%'}}>
                  
                  <Typography variant={"h6"} sx={{ fontWeight: 600, fontSize: "20px", marginLeft: '2%',}}>
                    Entregas - {studentsDeliverables?.nombre_alumno}
                  </Typography>
                  <Typography variant={"h6"} sx={{ fontSize: "13px", marginLeft: '2%',}}>
                    {schedule ? <>{schedule?.cursoxsemestre_info.semestre_info.nombre} - {schedule?.nombre} - {schedule?.cursoxsemestre_info.curso_info.nombre}</> : 'Cargando...'}
                  </Typography>

                </Box>

                <Button
                  variant="outlined"
                  color="primary"
                  sx={{
                    textTransform: "none",
                    alignContent: 'center',
                    justifyContent: 'center',
                    marginLeft: 'auto',
                  }}
                  onClick={()=>{navigate(`/cursos/fci/${idHorario}/entregas/index`);}}
                >
                  Regresar
                </Button>
             
              </Box>
              
              <Box sx={{ height: "2px", backgroundColor: colorConfigs.secondary, mt: 0, }} />
            </Box>

            <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', justifyContent: 'center', py: '1%', width: '100%', marginBottom: '1%'}}>

              <Typography variant={"h6"} sx={{ fontSize: "13px", marginRight: '1%',}}>
                ¿Desea descargar los documentos de forma agrupada?
              </Typography>

              <Button
                variant="contained"
                color="primary"
                sx={{
                  textTransform: "none",
                  alignContent: 'center',
                  justifyContent: 'center',
                  marginRight: '1%'
                }}
                onClick={()=>{setOpenModal(true); console.log(deliverablesDownload)}}
              >
                Seleccionar entregrables
              </Button>

            </Box>

            {studentsDeliverables !== undefined ? (
              studentsDeliverables.entregables.length !== 0 ? (
                studentsDeliverables.entregables.map((deliverable)=>{
                  return (
                    <div style={{marginBottom: '0.5%'}}>
                      <Box sx={{ backgroundColor: "white", width: '100%'}}>
                        <Typography variant={"h6"} sx={{ fontWeight: 600, fontSize: "15px", marginLeft: '1%',}}>
                          {deliverable.nombre_entregable}
                        </Typography>
                        <Box sx={{ height: "1px", backgroundColor: colorConfigs.secondary, mt: 0, }} />
                      </Box>

                      <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
                        {deliverable['es_formulario ']  ? (
                          <>
                            <Button
                              sx={{
                                border: "1px solid rgba(148, 155, 166, 0.50)",
                                width: "220px",
                                display: "flex",
                                justifyContent: "space-between",
                                backgroundColor: deliverable.estado === "REVISADO"
                                ? "rgba(148, 155, 166, 0.30)"
                                : "var(--tu-color-activo, valor-por-defecto)"
                              }}
                              // disabled={selectedStatus=="REVISADO"}
                              onClick={()=>{navigate(``)}}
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
                                  {deliverable.nombre_entregable}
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

                            <Button size= "small" 
                                    onClick={()=>{}}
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
                              Ver documentos
                            </Button>
                          </>
                        ) : (
                          <>
                            {deliverable.estado === "REVISADO" ?(
                            deliverable.archivos.length !== 0 ? (
                                deliverable.archivos.map((arch) => {
                                  return (
                                    <>
                                      <Button
                                        sx={{
                                          display: "flex",
                                          flexDirection: "row",
                                          border: "1px solid rgba(148, 155, 166, 0.50)",
                                          borderRadius: "var(--borderRadius, 4px)",
                                          padding: "5px",
                                          marginRight: '2%'
                                        }}
                                        onClick={() => {
                                          getDownloadArch(arch.id, arch.nombre, arch.extension);
                                        }}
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
                                            {arch.extension}
                                          </Typography>
                                        </div>
                                      </Button>
                                    </>
                                  )
                                })
                            ) : (
                              <Typography variant={"h6"} sx={{ fontSize: "15px", marginLeft: '1%'}}>
                                No hay archivos cargados
                              </Typography>
                            )):(
                              <Typography variant={"h6"} sx={{ fontSize: "15px", marginLeft: '1%'}}>
                                La entrega aún no ha sido revisada
                              </Typography>
                            )}
                          </>
                        )}
                      </Box>
                    </ div>
                  )
                })
              ) : (<>NO HAY DATOS</>)
            ):(<Box sx={{width: '100%', my: '2%', display: 'flex', justifyContent: 'center'}}><CircularProgress /></Box>)}

          </Box>

        </Box>

        {openModal && <DownloadModal exit = {exit} deliverablesDownload = {deliverablesDownload ? deliverablesDownload : []} 
          setModalLoading={setModalLoading} handleCheckBoxChange={handleCheckBoxChange}/>}


        { modalLoading && <ModalLoading setModalLoading={setModalLoading}
                    alumno={parseInt(idEntrega ? idEntrega : '')} horario={parseInt(idHorario ? idHorario : '')} entregableAlumno={idDeliverablesDownl}/>}

      </div>

    </>
  )
}