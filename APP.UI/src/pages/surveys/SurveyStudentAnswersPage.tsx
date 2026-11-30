import { Box, Button, CircularProgress, Paper, Typography, Rating, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { TabLayout } from "../TabLayout"
import { useEffect, useState } from 'react';
import { axiosClient } from "../../services/axiosClient";
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { changeLoading } from '../../context/slices/interfaceSlice';

interface IAnswer {
  id_pregunta: number;
  pregunta: string;
  respuesta: number;
}

interface ISection {
  seccion: string;
  preguntas: IAnswer[];
}

export const SurveyStudentAnswersPage = () => {
  const [supervisor, setSupervisor] = useState<string>('');
  const [sections, setSections] = useState<ISection[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [val, setVal] = useState<number>(0);
  const [changed, setChanged] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    axiosClient().get('/encuesta/obtener_encuesta_alumno/').then((response) => {
      if (response.data) {
        let _supervisor = response.data.nombre_supervisor;
        let _secciones: ISection[] = response.data.secciones;
        setSupervisor(_supervisor);
        setSections(_secciones);
        setLoading(false);
      }
    }).catch((err) => {
      console.log(err);
      setLoading(false);
    })
  }, [])

  const handleSaveAnswers = () => {
    setOpenDialog(false);
    dispatch(changeLoading({ loading: true }));
    axiosClient().patch('/encuesta/actualizar_encuesta_alumno/', { "secciones": sections }).then((response) => {
      toast.success('La encuesta se guardó correctamente');
    }).catch((err) => {
      console.log(err);
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  const buttons = [
    () => {
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none'
          }}
          onClick={() => setOpenDialog(true)}
          disabled={ loading || !changed }
        >
          Guardar
        </Button>
      )
    }
  ]
  return (
    <TabLayout title="Responder encuesta" subtitle={supervisor ? 'Supervisor: ' + supervisor : ''} buttons={buttons}>
      <>
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        <Box sx={{ width: '1000px' }}>
          {!loading ? sections.map((s, ind) => {
            return (
              <TabLayout title={s.seccion} subLayout={true} >
                <Box>
                  {s.preguntas.map((p, index) => {
                    return (
                      <Paper sx={{
                        mb: 2,
                        p: 3,
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        boxSizing: 'border-box'
                      }}>
                        <Box sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <Typography><b>{index+1}.-</b> {p.pregunta}</Typography>
                        </Box>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
                          <Box>
                            <Rating
                              name="simple-controlled"
                              value={p.respuesta}
                              onChange={(event, newValue) => {
                                if (!newValue) return;
                                let newSections = [ ...sections ];
                                let newSection = newSections.find((se) => se.seccion == s.seccion)!;
                                newSection.preguntas = newSection.preguntas.map((pr) => pr.id_pregunta != p.id_pregunta ? pr : { ...pr, respuesta: newValue! });
                                newSections = newSections.map((se) => se.seccion != newSection.seccion ? se : newSection);
                                setSections(newSections);
                                setChanged(true);
                              }}
                            />
                          </Box>
                        </Box>
                      </Paper>
                    )
                  })}
                </Box>
              </TabLayout>
            )
          }) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>}
        </Box>
      </Box>
      <Dialog 
          open={openDialog} 
          onClose={() => setOpenDialog(false)}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Guardar encuesta
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box>
              <Typography>¿Estás seguro de que desea guardar estas respuestas?</Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={() => setOpenDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }} 
              onClick={() => {handleSaveAnswers()}}
            >
              Guardar
            </Button>
          </DialogActions>
        </Dialog>
        </>
    </TabLayout>
  )
}