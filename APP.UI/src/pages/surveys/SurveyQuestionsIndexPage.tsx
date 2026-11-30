import { Box, Button, Card, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Grid, IconButton, TextField, Typography } from "@mui/material"
import { TabLayout } from "../TabLayout"
import { useNavigate, useParams } from "react-router-dom"
import { useEffect, useState } from "react";
import { v4 as uuid } from "uuid";
import { toast } from "react-toastify";
import colorConfigs from "../../configs/colorConfigs";
import { FaGripLines, FaPen, FaTimes, FaTrash } from "react-icons/fa";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { axiosClient } from "../../services/axiosClient";
import { ErrorPage } from "../ErrorPage";
import { useDispatch } from "react-redux";
import { changeLoading } from "../../context/slices/interfaceSlice";

interface ISection {
  id_seccion_encuesta?: number;
  nombre: string;
  orden?: number;
}

export const SurveyQuestionsIndexPage = () => {
  const navigate = useNavigate();

  const { idSemestre } = useParams();
  if (!parseInt(idSemestre ?? "")) return (<ErrorPage />);

  const [sections, setSections] = useState<ISection[]>([]);
  const [newSectionName, setNewSectionName] = useState<string>('');
  const [editId, setEditId] = useState<number>(0);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [semesterName, setSemesterName] = useState<string>('');
  const [idEncuesta, setIdEncuesta] = useState<number>(0);

  const dispatch = useDispatch();

  const getSections = () => axiosClient().get(`/encuesta/obtener_encuesta_en_curso/?id_semestre=${idSemestre}`).then((response) => {
    if (response) {
      let _sections = response.data.secciones;
      let _idEncuesta = response.data.id_encuesta;
      setSections(_sections);
      setIdEncuesta(_idEncuesta);
      setLoading(false);
    }
  }).catch((err) => {
    console.log(err);
    setLoading(false);
  })

  useEffect(() => {
    getSemester();
    getSections();
  }, [])

  const getSemester = async()=>{
    try{
      const response = await axiosClient().get(`semestres/${idSemestre}`);
      if(response){
        const data = response.data;
        setSemesterName(data.nombre);
      }
    } catch(error){
      console.log(error);
    }
  }

  const handleAddSection = () => {
    if (newSectionName.length == 0) {
      toast.warn("Debe ingresar un nombre para la sección");
      return;
    }
    let newSection = {
      nombre: newSectionName,
      id_semestre: idSemestre
    }
    setOpenDialog(false);
    setNewSectionName('');

    dispatch(changeLoading({ loading: true }));

    axiosClient().post('/encuesta/crear_seccion_encuesta/', newSection).then((response) => {
      let _sections = response.data;
      setSections(_sections);
      toast.success('Sección creada exitosamente');
    }).catch((err) => {
      console.log(err);
      toast.error('Hubo un error al crear la sección. Inténtelo de nuevo');
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  const handleEditSection = (id_seccion: number) => {
    let editedSection: ISection = {
      nombre: newSectionName,
      id_seccion_encuesta: id_seccion
    }
    setOpenDialog(false);
    setNewSectionName('');
    setTimeout(() => {
      setEditId(0);
    }, 500);
    
    dispatch(changeLoading({ loading: true }));

    axiosClient().patch(`/encuesta/editar_seccion_encuesta/`, editedSection).then((response) => {
      let _sections = response.data;
      setSections(_sections);
    }).catch((err) => {
      console.log(err);
      toast.error('Hubo un error al editar la sección. Inténtelo de nuevo');
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  const handleDeleteSection = (id_seccion_encuesta: number) => {
    setSections((pSections) => {
      return pSections.filter((s) => s.id_seccion_encuesta != id_seccion_encuesta);
    })
    dispatch(changeLoading({ loading: true }));
    axiosClient().patch('/encuesta/eliminar_seccion_encuesta/', { id_seccion_encuesta: id_seccion_encuesta }).then((response) => {
      let _sections = response.data;
      setSections(_sections);
      toast.success('La sección se eliminó correctamente');
    }).catch((err) => {
      console.log(err);
      toast.error('Hubo un error al eliminar la sección. Inténtelo de nuevo');
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewSectionName('');
    setTimeout(() => {
      setEditId(0);
    }, 500);
  }

  const reorder = (list: ISection[], startIndex: number, endIndex: number) => {
    const result = [...list];
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
  
    return result;
  };

  const arrayButtons = [
    () => { 
      const handleClick = () => {
        navigate(`/conf-encuestas/main`);
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'none'
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
      )
    }
  ]

  return (
    <TabLayout title={!semesterName ? "Registrar preguntas" : "Registrar preguntas - " + semesterName} buttons={arrayButtons} subtitle="Encuesta de retiro de cursos">
      {loading ? <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box> :
      <Box>
        <Box>
          <Grid container spacing={2}>
            <Grid item xs={12} md={2}>
              <Box
                sx={{ top: '140px', position: 'sticky' }}
              >
                <Button
                  variant="contained"
                  color="primary"
                  sx={{
                    textTransform: 'capitalize'
                  }}
                  onClick={() => setOpenDialog(true)}
                >
                  + Nueva sección
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={10}>
              <Box>
                { sections.map(({ id_seccion_encuesta, nombre }, index) => {
                  if (!id_seccion_encuesta) return;
                  return (
                    <Card
                      key={id_seccion_encuesta}
                      sx={{
                        p: 2,
                        mb: 2,
                        gap: 2,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                      className="section-item"
                    >
                      <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
                        <Box
                          sx={{
                            overflowWrap: 'break-word', 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis'
                          }}
                        >
                          <Typography variant="h6">{ nombre }</Typography>
                        </Box>
                        <Box sx={{ display: 'flex' }}>
                          <IconButton sx={{ color: colorConfigs.primary, fontSize: 15 }} onClick={() => { setEditId(id_seccion_encuesta); setOpenDialog(true); setNewSectionName(nombre); }}>
                            <FaPen />
                          </IconButton>
                          <IconButton sx={{ color: 'red', fontSize: 15 }} onClick={() => handleDeleteSection(id_seccion_encuesta)}>
                            <FaTrash />
                          </IconButton>
                        </Box>
                      </Box>
                      <Box>
                        <Button
                          variant="outlined"
                          color="primary"
                          sx={{
                            textTransform: 'none'
                          }}
                          onClick={() => { navigate(`/conf-encuestas/${idSemestre}/secciones/${id_seccion_encuesta}/edit`) }}
                        >
                          Configurar preguntas
                        </Button>
                      </Box>
                    </Card>
                  )})}
              </Box>
            </Grid>
          </Grid>
        </Box>
        <Dialog 
          open={openDialog} 
          onClose={handleCloseDialog}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              { editId == 0 ? 'Nueva sección' : 'Editar sección' }
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{ m: 1, width: '30rem' }}
            >
              <TextField
                label={'Nombre de la sección'}
                onChange={(e: any) => setNewSectionName(e.target?.value)}
                variant="outlined"
                color="primary"
                fullWidth
                size="small"
                value={newSectionName}
                autoFocus
                autoComplete="off"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={handleCloseDialog}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }} 
              onClick={() => { if (editId == 0) handleAddSection(); else handleEditSection(editId); }}
            >
              Guardar
            </Button>
          </DialogActions>
        </Dialog>
      </Box>}
    </TabLayout>
  )
}