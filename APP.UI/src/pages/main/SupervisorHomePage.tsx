import { Box, Button, CircularProgress, Grid, Link, Paper, Typography } from "@mui/material"
import { useNavigate } from "react-router-dom"
import { TabLayout } from "../TabLayout";
import { useEffect, useState } from "react";
import { axiosClient } from "../../services/axiosClient";
import moment from 'moment';
import 'moment/dist/locale/es';
import colorConfigs from "../../configs/colorConfigs";
import { courseStyle } from '../../styles/courseStyle';
import { FileText } from "react-bootstrap-icons";
import { FaFolder } from "react-icons/fa";

interface IDispo {
  id_disponibilidad: number;
  nombre: string;
  dia: string;
  hora_inicio: string;
  hora_fin: string;
  libre: boolean;
  supervisor: number;
  alumno_matriculado: number;
  semestre: number;
}

interface IEntrega {
  id_entregable: number;
  id_entregable_alumno: number;
  id_horario: number;
  es_formulario: boolean;
  nombre: string;
  fecha_entrega: string;
  nombre_alumno: string;
}

const tConvert = (time: any) => {
  time = time.toString().match(/^([01]\d|2[0-3])(:)([0-5]\d)(:[0-5]\d)?$/) || [time];
  if (time.length > 1) {
    time = time.slice(1);
    time[4] = '';
    time[3] = +time[0] < 12 ? ' AM' : ' PM';
    time[0] = +time[0] % 12 || 12;
  }
  return time.join('');
}

const compare = (a: any, b: any) => {
  return a.dia - b.dia;
}

const compareDeliverDate = (a: any, b: any) => {
  return a.fecha_entrega - b.fecha_entrega;
}

export const SupervisorHomePage = () => {
  const [dispos, setDispos] = useState<any>({});
  const [disposLoading, setDisposLoading] = useState<boolean>(true);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(true);
  const [reviews, setReviews] = useState<IEntrega[]>([]);
  const [scheduleId, setScheduleId] = useState<number>(0);
  const navigate = useNavigate();

  useEffect(() => {
    axiosClient().get('/disponibilidades/listar_proximas_disponibilidades/').then((response) => {
      let _dispos: IDispo[] = response.data ?? [];
      _dispos = _dispos.sort(compare);
      _dispos = _dispos.map((dispo) => {
        return {
          ...dispo,
          dia: moment(dispo.dia).locale('es').format('LL'),
          hora_inicio: tConvert(dispo.hora_inicio),
          hora_fin: tConvert(dispo.hora_fin),
        }
      })
      const _newDispos = _dispos.reduce((acc: any, curr: any) => {
        if(!acc[curr.dia]) acc[curr.dia] = [];
        acc[curr.dia].push(curr);
        return acc;
      },{});
      setDispos(_newDispos);
      setDisposLoading(false);
    }).catch((err) => {
      console.log(err);
    })
    axiosClient().get('/rolusuarioxhorarios/listar_entregasporrevisar/').then((response) => {
      let _reviews: IEntrega[] = response.data ?? [];
      if (_reviews.length > 0) setScheduleId(_reviews[0].id_horario);
      _reviews = _reviews.sort(compareDeliverDate);
      _reviews = _reviews.map((rev) => {
        return {
          ...rev,
          fecha_entrega: moment(rev.fecha_entrega).locale('es').format('LL')
        }
      })
      setReviews(_reviews);
      setReviewsLoading(false);
    }).catch((err) => {
      console.log(err);
    })
  }, [])

  const handleClick = () => {
    navigate('/inicio/disponibilidad/supervisor');
  }

  const arrayButtons = [
    () => {
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => handleClick()}
        >
          Ver disponibilidad
        </Button>
      )
    }
  ]

  return (
    <TabLayout title="Inicio">
      <Box sx={{ width: '100%' }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ mb: 1 }}>
              <TabLayout title="Próximas reuniones">
                {!disposLoading ? <>
                  {Object.keys(dispos).map((key) => {
                    return (
                      <Box>
                        <Typography sx={{ fontWeight: 600, mb: 2 }}>{key}</Typography>
                        <>
                          {dispos[key].map((dispo: IDispo) => {
                            return (
                              <Box sx={{ borderRadius: '5px', width: '100%', mb: 2, backgroundColor: colorConfigs.secondary, p: 2, boxSizing: 'border-box' }}>
                                <Typography sx={{ fontWeight: 600, overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis', color: 'white' }}>{dispo.hora_inicio}</Typography>
                                <Typography sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis', color: 'white' }}>{dispo.nombre}</Typography>
                              </Box>
                            )
                          })}
                        </>
                      </Box>
                    )
                  })}
                </> : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>}
              </TabLayout>
            </Paper>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize',
                width: '100%'
              }}
              onClick={() => handleClick()}
            >
              Ver disponibilidad
            </Button>
          </Grid>
          <Grid item xs={12} md={8}>
            <Paper>
              <TabLayout title="Entregas por revisar">
                <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <Box>
                    {!reviewsLoading ?
                      <>
                        {reviews.map((rev) => (
                          <Box sx={{ borderRadius: '5px', width: '100%', mb: 2, backgroundColor: colorConfigs.violet, p: 2, boxSizing: 'border-box', display: 'flex', alignItems: 'center' }}>
                            <Box sx={{ width: '50px' }}>
                              <div
                                style={{
                                  ...courseStyle.iconCourseInstruct,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  marginRight: '1rem'
                                }}
                              >
                                {
                                  rev.es_formulario 
                                  ? <FileText fontSize="20px" color="white" />
                                  : <FaFolder fontSize="20px" color="white" />
                                }
                              </div>
                            </Box>
                            <Box sx={{ width: 'calc(100% - 50px)' }}>
                              <Typography sx={{ fontWeight: 600, overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis', color: colorConfigs.secondary }}>{rev.nombre}</Typography>
                              <Typography sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis', color: colorConfigs.secondary }}>{rev.nombre_alumno}</Typography>
                              <Typography sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis', color: colorConfigs.secondary }}>Fecha de entrega: {rev.fecha_entrega}</Typography>
                            </Box>
                          </Box>
                        ))}
                      </> : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>}
                  </Box>
                  {reviews.length > 0 && <Box>
                    <Link 
                      component="button"
                      variant="body2"
                      sx={{ display: "flex", textTransform: "capitalize", px: 2, pt: 2 }}
                      onClick={() => { navigate(`/cursos/fci/${scheduleId}/entregas/index`) }}
                    >
                      Ver todas las entregas
                    </Link>
                  </Box>}
                </Box>
              </TabLayout>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </TabLayout>
  )
}