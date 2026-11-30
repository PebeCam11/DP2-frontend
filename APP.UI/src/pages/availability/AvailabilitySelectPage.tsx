import { Fragment, useEffect, useState } from "react";
import {MenuItem,Dialog,DialogContent,DialogActions,DialogTitle,FormControl,InputLabel, Select,SelectChangeEvent, Button, Typography, Box, ThemeProvider, CircularProgress } from "@mui/material";
import { Scheduler } from "@aldabil/react-scheduler";
import { TabLayout } from "../TabLayout";
import { calendarTheme } from "../../themes/calendarTheme";
import { useNavigate } from "react-router-dom";
import es from 'date-fns/locale/es';
import { ProcessedEvent } from "@aldabil/react-scheduler/types";
import colorConfigs from "../../configs/colorConfigs";
import { IUserData } from "../../context/slices/userSlice";
import { useSelector, useDispatch } from "react-redux";
import { ROL_ALUMNO } from "../../constants";
import { axiosClient } from "../../services/axiosClient";
import axios, { AxiosError, AxiosResponse } from 'axios';
import {toast} from 'react-toastify';
import { changeLoading } from "../../context/slices/interfaceSlice";




interface IEvent {
  event_id: number | string,
  title: string,
  start: Date,
  end: Date,
  color: string,
  editable?: boolean,
  deletable?: boolean,
  draggable?: boolean,
}


export const AvailabilitySelectPage = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [events, setEvents] = useState<IEvent[]>([])
  const [eventoSeleccionado, setEventoSeleccionado] = useState<any>([])
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [listSupervisor, setListSupervisor] = useState<any>([]);
  const [selectValueSupervisor, setSelectValueSupervisor] = useState<number | string >(0);
  const [selectNameSupervisor, setSelectNameSupervisor] = useState<number | string >(0);
  const [listSelectHorarios, setListSelectHorarios] = useState<any>([]);
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const [loadingArch, setLoadingArch] = useState<boolean>(true);
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [loadingGet, setLoadingGet] = useState<boolean>(true);




    useEffect(() => {
      getSupervisores();
    }, []);


    useEffect(() => {
      getHorarios();
    }, [selectValueSupervisor]);


  
    const handleSelectChangeSupervisor = (event: SelectChangeEvent<number | string>) => {
      const selectedValue = event.target.value;
      if (selectedValue !== undefined) {
        setSelectValueSupervisor(parseInt(selectedValue.toString()));
      }
    };


    useEffect(() => {
      if (listSupervisor.length > 0) {
        setSelectValueSupervisor(listSupervisor[0].id_rolusuario);
      }
    }, [listSupervisor]);
  
  

    const openModalConfirmacion = (event:any) => {
      setEventoSeleccionado(event);
      setOpenDialog(true)
      console.log(event);
    };

    const confirmarDisponibilidad = async(id_evento:any) => {
      dispatch(changeLoading({ loading: true }));
      console.log("Evento seleccionado: " + id_evento)
      const eventoSelect = {
        id_disponibilidad: id_evento
      }
      await axiosClient().post('disponibilidades/seleccionar_disponibilidad/',eventoSelect).then((response:AxiosResponse)=>{
        toast.success('Se registro la disponiblidad correctamente');
        dispatch(changeLoading({ loading: false }));
        navigate('/inicio');
        //console.log(response.data);
      }).catch((error:AxiosError)=>{
        dispatch(changeLoading({ loading: false }));
        toast.error('Error al registrar la disponibilidad');
        console.log(error)
      }).finally(() => {
       // setLoadingGet(false);
      });
     
    
    }
 
  //
  
    const getSupervisores = async() =>{
      setLoadingArch(true);
      await axiosClient().get('disponibilidades/listado_supervisores').then((response:AxiosResponse)=>{
        const data = response.data;
        if(data.length === 0){
          toast.warn("No hay supervisores disponibles")
        } else {
          setListSupervisor(data);

        }
        console.log(data)
        //console.log(response.data);
      }).catch((error:AxiosError)=>{
        toast.error("No hay supervisores disponibles")
        setLoadingArch(false);
        setLoadingGet(false)
        console.log(error);
      }).finally(() => {
        setLoadingGet(false)
      });
    }
  
    const getHorarios = async() =>{
      setLoadingGet(true);
      if (listSupervisor.length > 0) {
        //setLoadingGetHorarios(true);
        try { // Servicio 197
         
          const response = await axiosClient().get(`disponibilidades/listar_disponibilidades_libres/?supervisor=${selectValueSupervisor}`
          );
          const data = response.data;
          const tiempoMax = (new Date())
          //tiempoMax.setHours(tiempoMax.getHours() + 24);
          const listafiltrada = data.filter((item:any) => {
            const itemDate = new Date(item.dia + ' ' + item.hora_inicio);
            console.log(itemDate);
            return itemDate > tiempoMax;
          });
          setListSelectHorarios(listafiltrada);
          console.log(data)
          setLoadingGet(false);
         // setLoadingGetCurso(false);
          //console.log(data);
        } catch (error) {
          setLoadingGet(false);
          toast.error("Error al obtener los horarios de los supervisores")
          console.log(error);
        } finally {
         

        }
      }
    }


  useEffect(() => {
      setEvents(listSelectHorarios.map((d:any) => ( //listSelectHorarios
        {
          event_id: d["id_disponibilidad"],
          title: d["nombre"],
          start: new Date(d["dia"]+"T"+d["hora_inicio"]),
          end: new Date(d["dia"]+"T"+d["hora_fin"]),
          color: !d.libre ? colorConfigs.busySchedule : colorConfigs.freeSchedule,
          editable: false,
          deletable:false,
          draggable: false
        }
      )));
      setLoading(false);
  }, [listSelectHorarios])

  useEffect(() => {
    setLoading(false);
  }, [events]);


  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate('/inicio');
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
      )
    }
  ]

  
  

  return (
    
    <TabLayout title="Disponibilidad" buttons={arrayButtons}> 
    <>
      {!loadingGet  ?(
      
      <>

      <ThemeProvider theme={calendarTheme}>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            mb: 2,
            flexDirection: "column",
          }}
        >
        <Box sx={{ display: "flex", flexDirection: "column" }}>
        <Typography variant="h6" align="left" >
        <strong>Supervisor </strong>
        </Typography>
        </Box>

       <Box sx={{ display: "flex", flexDirection: "column" }}>
    
      <FormControl variant="standard" sx={{ margin: "0px 0px 20px 0px", width: "200px", height: "30px" }}>
      <InputLabel id="demo-simple-select-autowidth-label">Seleccione una opción</InputLabel>
        <Select
          labelId="demo-simple-select-autowidth-label"
          value={selectValueSupervisor}
          onChange={handleSelectChangeSupervisor}
          label="Seleccione una opción"
          sx={{ fontSize: "16px", textAlign: "left", fontWeight: "500" }}
        >
          {listSupervisor.map((supervisor:any) => (
            <MenuItem value={supervisor.id_rolusuario} key={supervisor.id_rolusuario}>
              {supervisor.nombre}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      </Box>
        </Box>
        {loading ? <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box> :
        <Box sx={{ width: '100%' }}>
          <Scheduler
          // customEditor={(scheduler) => <CustomEditor scheduler={scheduler} />}
            //onConfirm={(event: ProcessedEvent, action: any) => handleSaveAvailability(event, action)}
            //onEventClick={(event: ProcessedEvent, action: any) => confirmarDisponibilidad(event, action)}
            locale={es}
            events={events}
            selectedDate={new Date()}
            view="week"
            day={null}
            month={null}
            editable={false}
            eventRenderer={({ event, ...props }) => {
              if (true) {
                return (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      //justifyContent: "space-between",
                      height: "100%",
                      //background: "#999bff"
                      background: colorConfigs.freeSchedule
                    }}
                    {...props}
                    onClick={() => openModalConfirmacion(event)}
                  >
                    <div>{event.title}</div>
                    <div>
                      {event.start.toLocaleTimeString("en-US", {timeStyle: "short", hour12: true})} -  {event.end.toLocaleTimeString("en-US", { timeStyle: "short", hour12: true })}
                    </div>
                  </div>
                );
              }
              return null;
            }}

            /*
            <div
                      style={{ height: 20, background: "#ffffffb5", color: "black" }}
                    >
                      {event.start.toLocaleTimeString("es", {
                        timeStyle: "short"
                      })}
                    </div>
                    <div>{event.title}</div>
                    <div
                      style={{ height: 20, background: "#ffffffb5", color: "black" }}
                    >
                      {event.end.toLocaleTimeString("es", { timeStyle: "short" })}
                    </div> 
            */

            week={{
              weekDays: [0, 1, 2, 3, 4, 5, 6],
              weekStartOn: 1,
              startHour: 6,
              endHour: 24,
              step: 60,
              cellRenderer: ({ height, start, onClick, ...props }) => {
                // Fake some condition up
                const hour = start.getHours();
                const disabled = true;
                const restProps = disabled ? {} : props;
                return (
                  <>
                  </>
                );} 
          }}
            
            // viewerTitleComponent={(event: ProcessedEvent) => (
            //   <>
            //   {roleName == ROL_ALUMNO && event.color == colorConfigs.freeSchedule &&
            //     <Button
            //       variant="contained"
            //     >
            //       Seleccionar horario
            //     </Button>}
            //   </>
            // )}
            translations={{
              navigation: {
                month: "Mes",
                week: "Semana",
                day: "Día",
                today: "Hoy"
              },
              form: {
                addTitle: "Añadir horario",
                editTitle: "Editar horario",
                confirm: "Confirmar",
                delete: "Eliminar",
                cancel: "Cancelar"
              },
              event: {
                title: "Título",
                start: "Hora de inicio",
                end: "Hora de fin",
                allDay: "Todo el día"
              },
              validation: {
                required: "Requerido",
                invalidEmail: "Correo no válido",
                onlyNumbers: "Solo números están permitidos",
                min: "Mínimo 3 letras",
                max: "Máximo 3 letras"
              },
              moreEvents: "Más...",
              loading: "Cargando..."
            }}
          />
        </Box>}
      </ThemeProvider>
      {
          openDialog &&
          <Dialog
            open={ openDialog }
            onClose={() => setOpenDialog(false)}
          >
            <DialogTitle>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Horario de Disponibilidad
              </Typography>
            </DialogTitle>
            <DialogContent style={{ width: '400px', height: '200px' }}>
            <div>
            <Typography variant="subtitle1" sx={{fontSize:'16px', paddingBottom: '20px'}}> 
              
           <strong> {eventoSeleccionado.start.toLocaleDateString("es-ES", {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })} </strong>
            </Typography>

            </div>
            <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      height: "40%",
                      paddingLeft:'5px',
                      background: colorConfigs.freeSchedule
                    }}
                   
                  >

                    <div>
                    <Typography variant="subtitle2" color='white'sx={{fontSize:'16px'}}> 
                    {eventoSeleccionado.start.toLocaleTimeString("en-US", {timeStyle: "short", hour12: true})} -  {eventoSeleccionado.end.toLocaleTimeString("en-US", { timeStyle: "short", hour12: true })}
                    </Typography>
                    </div>
                    <div>
                    <Typography variant="subtitle1" color='white' sx={{fontSize:'20px'}}> 
                    <strong>{eventoSeleccionado.title}</strong> 
                    </Typography>
                    </div>
                  
                  </div>
                  <Typography variant="subtitle1" sx={{fontSize:'16px', paddingTop:'10px'}}> 
                  ¿Estás seguro de registrar esta disponibilidad? 
                  No puedes deshacer esta acción
               </Typography>
   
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
                onClick={() => { setOpenDialog(false); confirmarDisponibilidad(eventoSeleccionado.event_id);  }} //Aqui colocar la accion para realizar el post y redirigir a la pagina de inicio.
              >
                Continuar
              </Button>
            </DialogActions>
          </Dialog>
        }
        </>
    ) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}> <CircularProgress /> </Box>
      }
        </>
    </TabLayout>
  )
}