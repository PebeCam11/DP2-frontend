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
  id_formulario?: number;
  titulo: string;
  orden?: number;
  id_entregable?: number;
}

export const DeliverableEditSectionsTabList = () => {
  const navigate = useNavigate();

  const { idCurso, idEntregable } = useParams();
  if (!parseInt(idCurso ?? "") || !parseInt(idEntregable ?? "")) return (<ErrorPage />);

  const [sections, setSections] = useState<ISection[]>([]);
  const [newSectionName, setNewSectionName] = useState<string>('');
  const [editId, setEditId] = useState<number>(0);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const dispatch = useDispatch();

  const getSections = () => axiosClient().get(`/formulario/listar_formularios/?id_entregable=${idEntregable}`).then((response) => {
    if (response) {
      let localSections = response.data;
      localSections = localSections.map((s: any) => ({ id_formulario: s.id_formulario, titulo: s.titulo, orden: s.orden }));
      localSections = localSections.sort((a: ISection, b: ISection) => { return a.orden! - b.orden! });
      setSections(localSections);
      setLoading(false);
    }
  }).catch((err) => {
    console.log(err);
    setLoading(false);
  })

  useEffect(() => {
    getSections();
  }, [])

  const handleAddSection = () => {
    // TODO: Create Service
    if (newSectionName.length == 0) {
      toast.warn("Debe ingresar un nombre para la sección");
      return;
    }
    let newSection: ISection = {
      titulo: newSectionName,
      orden: sections.length + 1,
      id_entregable: parseInt(idEntregable!)
    }
    setOpenDialog(false);
    setNewSectionName('');

    dispatch(changeLoading({ loading: true }));

    axiosClient().post('/formulario/', newSection).then((response) => {
      getSections();
      toast.success('Sección creada exitosamente');
    }).catch((err) => {
      console.log(err);
      toast.error('Hubo un error al crear la sección. Inténtelo de nuevo');
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  const handleEditSection = (id_formulario: number) => {
    let editedSection: ISection = {
      titulo: newSectionName
    }
    setOpenDialog(false);
    setNewSectionName('');
    setTimeout(() => {
      setEditId(0);
    }, 500);
    
    dispatch(changeLoading({ loading: true }));

    axiosClient().patch(`/formulario/${id_formulario}/`, editedSection).then((response) => {
      getSections();
    }).catch((err) => {
      console.log(err);
      toast.error('Hubo un error al editar la sección. Inténtelo de nuevo');
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  const handleDeleteSection = (id_formulario: number) => {
    return; // HASTA QUE NO ESTÉ EL SERVICIO
    setSections((pSections) => {
      return pSections.filter((s) => s.id_formulario != id_formulario);
    })
    // TODO: Delete Service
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
        navigate(`/cursos/${idCurso}/view/entregables`);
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
          Volver a entregables
        </Button>
      )
    }
  ]

  return (
    <TabLayout title="Secciones" buttons={arrayButtons}>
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
              <DragDropContext
                onDragEnd={(result) => {
                  const { source, destination } = result;
                  if (!destination) return;
                  if (source.index === destination.index && source.droppableId === destination.droppableId) return;
                  setSections((pSections) =>
                    reorder(pSections, source.index, destination.index)
                  );
                  let sectionsToSend = reorder([ ...sections ], source.index, destination.index).map((s, index) => ({ id_formulario: s.id_formulario, orden: index + 1}));
                  dispatch(changeLoading({ loading: true }));
                  axiosClient().patch('/formulario/reordenar_secciones/', sectionsToSend).then((response) => {
                  }).catch((err) => {
                    console.log(err);
                  }).finally(() => {
                    dispatch(changeLoading({ loading: false }));
                  })
                }}
              >
                <Droppable droppableId="sections">
                {(droppableProvided) => (
                  <Box
                    {...droppableProvided.droppableProps}
                    ref={droppableProvided.innerRef}
                    className="sections-container"
                  >
                    { sections.map(({ id_formulario, titulo }, index) => {
                      if (!id_formulario) return;
                      return (
                        <Draggable key={id_formulario} draggableId={id_formulario.toString()} index={index}>
                          {(draggableProvided) => (
                            <Card
                              key={id_formulario}
                              sx={{
                                p: 2,
                                mb: 2,
                                gap: 2,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                              {...draggableProvided.draggableProps}
                              ref={draggableProvided.innerRef}
                              className="section-item"
                            >
                              <Box sx={{ gap: 2, display: 'flex', alignItems: 'center' }}>
                                <IconButton 
                                  sx={{ color: colorConfigs.primary, cursor: 'grab' }}
                                  {...draggableProvided.dragHandleProps}
                                >
                                  <FaGripLines />
                                </IconButton>
                                <Box
                                  sx={{
                                    overflowWrap: 'break-word', 
                                    overflow: 'hidden', 
                                    textOverflow: 'ellipsis'
                                  }}
                                >
                                  <Typography variant="h6">{ titulo }</Typography>
                                </Box>
                                <Box sx={{ display: 'flex' }}>
                                  <IconButton sx={{ color: colorConfigs.primary }} onClick={() => { setEditId(id_formulario); setOpenDialog(true); setNewSectionName(titulo); }}>
                                    <FaPen />
                                  </IconButton>
                                  <IconButton sx={{ color: 'red' }} onClick={() => handleDeleteSection(id_formulario)}>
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
                                  onClick={() => { navigate(`/cursos/${idCurso}/entregable/${idEntregable}/edit/seccion/${id_formulario}/edit`) }}
                                >
                                  Configurar preguntas
                                </Button>
                              </Box>
                            </Card>
                          )}
                        </Draggable>
                      )
                    })}
                  </Box>
                )}
                </Droppable>
              </DragDropContext>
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