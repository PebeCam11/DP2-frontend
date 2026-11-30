import { Box, Button, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent, Paper, Typography, useMediaQuery, Grid, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { TabLayout } from "../TabLayout"
import { useEffect, useState } from 'react';
import { axiosClient } from "../../services/axiosClient";
import { AxiosResponse } from "axios";
import { FaPoll } from 'react-icons/fa';
import RegistrarPreguntas from "../../assets/RegistrarPreguntas.png";
import ConsultarResultados from "../../assets/ConsultarResultados.png";
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { InterfaceData, changeLoading } from '../../context/slices/interfaceSlice';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';

interface ISemestre {
  id_semestre: number;
  nombre: string;
  en_curso: boolean;
}

export const SurveyMainPage = () => {
  const [semesters, setSemesters] = useState<ISemestre[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<number|string>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [openCloseSurvey, setOpenCloseSurvey] = useState<boolean>(false);

  const interData: InterfaceData = useSelector((state: any) => state.interface);

  const isPhoneSize = useMediaQuery('(max-width:600px)');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    getSemesters();
  }, [])

  const getSemesters = async() =>{
    setLoading(true);
    await axiosClient().get('rolusuarios/obtener_semestres/').then((response)=>{
      const data: ISemestre[] = response.data;
      const inCourse = data.filter(cycle => cycle.en_curso);
      const notInCourse = data.filter(cycle => !cycle.en_curso);
      const sortedCycles = [...inCourse, ...notInCourse];
      setSemesters(sortedCycles);
      if (data.length > 0) {
        setSelectedSemester(sortedCycles[0].id_semestre);
      }
    }).catch((err) =>{
      console.log(err);
    }).finally(() => {
      setLoading(false);
    });
  }

  const handleSelectChangeCycle = (event: SelectChangeEvent<number | string>) => {
    const selectedValue = event.target.value;
    if (selectedValue !== undefined) {
      setSelectedSemester(parseInt(selectedValue.toString()));
    }
  };

  const buttons = [
    () => {
      const handleLaunchSurvey = () => {
        setOpenDialog(true);
      }
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => handleLaunchSurvey()}
          disabled={ selectedSemester == 0 }
        >
          Liberar Encuesta
        </Button>
      )
    },

    () => {
      const closeSurvey = () => {
        setOpenCloseSurvey(true);
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => closeSurvey()}
          disabled={ selectedSemester == 0 }
        >
          Cerrar Encuesta
        </Button>
      )
    }
  ]

  const handleOpenSurvey = () => {
    setOpenDialog(false);
    dispatch(changeLoading({ loading: true }));
    axiosClient().patch('/encuesta/liberar_encuesta/', { id_semestre: selectedSemester }).then((response) => {
      toast.success('La encuesta se liberó correctamente');
    }).catch((err) => {
      console.log(err);
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  const handleCloseSurvey = () => {
    setOpenCloseSurvey(false);
    dispatch(changeLoading({ loading: true }));
    axiosClient().patch('/encuesta/cerrar_encuesta/', { id_semestre: selectedSemester }).then((response) => {
      toast.success('La encuesta se cerró correctamente');
    }).catch((err) => {
      console.log(err);
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
    })
  }

  return (
    <TabLayout title="Encuesta de fin de curso" buttons={buttons}>
      <Box>
        <Box sx={{display:"flex", flexDirection:"row"}}>
          <FormControl variant="standard">
            <>
              {!loading ?
                <Select
                  value={selectedSemester}
                  onChange={handleSelectChangeCycle}
                  label="Ciclo y semestre"
                  sx={{ fontSize:"20px", textAlign:"center", fontWeight:"500"}}
                >
                  {semesters.map((cycle) => (
                    <MenuItem value={cycle.id_semestre}>
                      {cycle.nombre}
                    </MenuItem>
                  ))}
                </Select> : <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>}
            </>
          </FormControl>
        </Box>
        {selectedSemester != 0 && <Box>
          <Box sx={{ mt: 1 }}>
            <Grid container gap={2}>
              <Grid item>
                <Paper elevation={3} sx={{
                    p: 2,
                    mt: 2,
                    mr: isPhoneSize ? 0 : 2,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    justifyContent: 'flex-start',
                    ...(isPhoneSize ? {} : {
                      width: '210px',
                      height: '130px',
                      fontSize: '1rem',
                    }),
                  }} onClick={() => !interData.loading && navigate(`/conf-encuestas/${selectedSemester}/secciones/index`) }>
                    <img src={RegistrarPreguntas} alt="Student" style={{ width: "80px", marginBottom: '10px' }} />
                    <Typography variant={"h6"} sx={{ fontWeight: 600 }}>Registrar preguntas</Typography>
                </Paper>
              </Grid>
              <Grid item>
                <Paper elevation={3} sx={{
                    p: 2,
                    mt: 2,
                    mr: isPhoneSize ? 0 : 2,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    justifyContent: 'flex-start',
                    ...(isPhoneSize ? {} : {
                      width: '210px',
                      height: '130px',
                      fontSize: '1rem',
                    }),
                  }} onClick={() => !interData.loading && navigate(`/conf-encuestas/${selectedSemester}/resultados/main`)}>
                    <img src={ConsultarResultados} alt="Student" style={{ width: "80px", marginBottom: '10px' }} />
                    <Typography variant={"h6"} sx={{ fontWeight: 600 }}>Consultar resultados</Typography>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        </Box>}
        <Dialog 
          open={openDialog} 
          onClose={() => setOpenDialog(false)}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Liberar encuesta de fin de curso 
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box>
              <Typography>¿Estás seguro de liberar la encuesta?</Typography>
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
              onClick={() => handleOpenSurvey()}
            >
              Liberar
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog 
          open={openCloseSurvey} 
          onClose={() => setOpenCloseSurvey(false)}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Cerrar encuesta de retiro de curso
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box>
              <Typography>¿Estás seguro de cerrar la encuesta para los alumnos que se han retirado del curso?</Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={() => setOpenCloseSurvey(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }} 
              onClick={() => handleCloseSurvey()}
            >
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </TabLayout>
  )
}