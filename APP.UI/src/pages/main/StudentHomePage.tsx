import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../types";
import { Box,Avatar,FormControl, Select,SelectChangeEvent,MenuItem,Paper,Grid,Button, CircularProgress, Dialog, DialogActions, DialogContent, TextField, Typography, colors , Link} from "@mui/material";
import { TabLayout } from "../TabLayout";
import { PanelComponent } from "../PanelComponent";
import { axiosClient } from "../../services/axiosClient";
import axios, { AxiosError, AxiosResponse } from 'axios';
import {toast} from 'react-toastify';
import { changeLoading } from "../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { FaBrush, FaSearch } from "react-icons/fa";
import { useSelector } from 'react-redux';
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import StockPerson from "../../assets/Stockperson.jpg"



export const StudentHomePage = () => {
  const [flagmatriculado, setFlagmatriculado] = useState<boolean>();
  const [flaginfobasica, setFlaginfobasica] = useState<boolean>();
  const [flaghorarioselect, setFlagHorarioSelect] = useState<boolean>(false);
  const [flagCoordinador, setFlagCoordinador] = useState<boolean>(false);
  const [flagSupervisor, setFlagSupervisor] = useState<boolean>(false);
  const [flagJefeDirecto, setFlagJefeDirecto] = useState<boolean>(false);
  const [flagJefeAlterno, setFlagJefeAlterno] = useState<boolean>(false);
  const [flagEncuesta, setFlagEncuesta] = useState<boolean>(false);
  const [flagDisponibilidadVencida, setflagDisponibilidadVencida] = useState<boolean>(false);
  const [datosCoordinador, setdatosCoordinador] = useState<any>([]); 
  const [datosSupervisor, setdatosSupervisor] = useState<any>([]); 
  const [datosJefeDirecto, settdatosJefeDirecto] = useState<any>([]); 
  const [datosJefeAlterno, setdatosJefeAlterno] = useState<any>([]); 
  const [datosdisponibilidad, setdatosdisponibilidad] = useState<any>([]); 
  const [loadingGet, setLoadingGet] = useState<boolean>(true);

  const navigate = useNavigate();



const botonSeleccion = () => {
  
    navigate(`/inicio/disponibilidad/alumno`, {
      
    });
  
 
};

const botonEncuesta = () => {
  
  navigate(`/inicio/encuesta`, {
    
  });


};


useEffect(() => {
  getMatriculado()
  .then(() => {
    return getFlagInfoBasica();
  })
  .then(() => {
    return getInformacion();
  })
  .catch((error:any) => {
    console.error("An error occurred:", error);
  });

}, []);

useEffect(() => {
}, [flagCoordinador,flagSupervisor,flagJefeDirecto,flagJefeAlterno]);

/*
useEffect(() => {
}, []);
*/

const getMatriculado = async () => {
  try {
    let response = await axiosClient().get("/usuarios/bool_matriculado_en_curso/");
    const data = response.data;
    console.log(data)
    setFlagmatriculado(data)    
  } catch (error) {
    console.error("Error al obtener datos de la API:", error);

  }
}

const getFlagInfoBasica = async () => {
  try {
    let response = await axiosClient().get("/usuarios/bool_ha_completado_info_basica/");
    const data = response.data;
    console.log(data)
    setFlaginfobasica(data)    
  } catch (error) {
    console.error("Error al obtener datos de la API:", error);
    setLoadingGet(false);


  }
}



const getInformacion = async () => {
  try {
    let response = await axiosClient().get("/disponibilidades/traer_info_disponibilidad/");
    const data = response.data;
    console.log(data)

    if(data.coordinador!== null){
      setdatosCoordinador(data.coordinador);
      setFlagCoordinador(true);
    }

    if(data.supervisor!== null){
      setdatosSupervisor(data.supervisor);
      setFlagSupervisor(true);
    }
      
    if(data.jefe_directo!== null){
      settdatosJefeDirecto(data.jefe_directo);
      setFlagJefeDirecto(true);
    }
      
    if(data.jefe_alterno!== null){
      setdatosJefeAlterno(data.jefe_alterno);
      setFlagJefeAlterno(true);
    }
   

    if(data.disponibilidad!== null){
      let timeAct = new Date()
      let horaReu = new Date(`${data.disponibilidad.dia}T${data.disponibilidad.hora_fin}Z`)
      //let horaReu = new Date(`2023-11-15T15:57:00Z`)
      horaReu.setHours(horaReu.getHours() + 5);
      if(horaReu < timeAct){
        console.log("Disponibilidad Vencida")
        setflagDisponibilidadVencida(true);
        setFlagHorarioSelect(true);
      } else {
      setFlagHorarioSelect(true);
      setdatosdisponibilidad(data.disponibilidad);

      }

     

 
    }
    if(data.hay_encuesta !== null && data.hay_encuesta !== undefined){
      setFlagEncuesta(data.hay_encuesta);
    }
    //http://localhost:5173/disponibilidad/alumno para navegar
      
  setLoadingGet(false);
   
    
  } catch (error) {
    console.error("Error al obtener datos de la API:", error);
    setLoadingGet(false);


  }
}


const TextoValidacion = ( ) => {
  console.log("Matriculado: "  + flagmatriculado);
  console.log("Info: "  + flaginfobasica);


  if(flagmatriculado===false){
    return(
      <div style={{display:'flex', width:'100%', justifyContent:'center', alignItems:'center', marginTop:'50px'}}>
      <Typography variant={'h5'} sx={{ fontWeight: 700}}>Aún no esta matriculado en el curso</Typography>
    </div>
      /*
      <Grid item xs={12} sm={12}>
      <Typography variant="h4" align="left" color="primary">

      <strong>Aún no esta matriculado en el curso</strong>

      </Typography>
      </Grid>*/
    );
  }
  if(flagmatriculado===true && flaginfobasica===false){
    return(
      <div style={{display:'flex', width:'100%', justifyContent:'center', alignItems:'center', marginTop:'50px'}}>
      <Typography variant={'h5'} sx={{ fontWeight: 700}}>Aún no se ha completado la información básica</Typography>
    </div>

      /*
      <Grid item xs={12} sm={12}>
      <Typography variant="h4" align="left" color="primary">

      <strong>Aún no se ha completado la información básica</strong>

      </Typography>
      </Grid>*/
    );


  }

  
  
};

const CajaEncuesta = ( {flag,textoVacio}:any ) => {
  return (
    <Grid item xs={12} sm={12}>
      {flag ? (
          <Grid >
          <Typography variant="h5" align="center" color="primary">
         <strong>{textoVacio} </strong>
         </Typography>

     </Grid>

      ) : (
        <></>
      )
    } 
    </Grid>
  );
};



  const CajaPersona = ( {image, title, name, email,flag,textoVacio}:any ) => {
    return (
      <Grid item xs={12} sm={12}>
        {flag ? (
          <Grid container spacing={2}>
            {/* Image */}
            <Grid item xs={4} sm={4}>
              <div style={{ textAlign: 'center' ,   alignItems: "center"}}>
                <img src={image}  style={{ width: '60%', borderRadius: '50%', margin: '0 auto'}} />
              </div>
            </Grid>
            <Grid item xs={8} sm={8}>
              <Typography variant="h6" align="left">
              <strong>{title} </strong>
              </Typography>
              <Typography variant="subtitle1" align="left">
                <strong>Nombre: </strong> {name}
              </Typography>
              <Typography variant="subtitle1" align="left"  overflow = "hidden" >
              <strong>Email: </strong> {email}
              </Typography>
            </Grid>
          </Grid>
        ) : (
          <Grid >
               <Typography variant="h5" align="center" color="primary">
              <strong>{textoVacio} </strong>
              </Typography>

          </Grid>

        )
      } 
      </Grid>
    );
  };

  

  

    const CajaHorario = ( {name, fecha,hora_inicio,hora_fin,enlace,flag,textoVacio}:any ) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const horaoptions = { hour: 'numeric', minute: '2-digit', hour12: true};
    fecha = new Date(fecha)
    fecha.setHours(fecha.getHours() + 5);
    let fechaReu = (new Date(fecha)).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    let hora_inicio_reu_raw = (new Date(`1970-01-01T${hora_inicio}Z`))
    hora_inicio_reu_raw.setHours(hora_inicio_reu_raw.getHours() + 5);
    let hora_inicio_reu = hora_inicio_reu_raw.toLocaleTimeString("en-US", {timeStyle: "short", hour12: true});
    let hora_fin_reu_raw = (new Date(`1970-01-01T${hora_fin}Z`))
    hora_fin_reu_raw.setHours(hora_fin_reu_raw.getHours() + 5);
    let hora_fin_reu = hora_fin_reu_raw.toLocaleTimeString("en-US", {timeStyle: "short", hour12: true});
    if (enlace && !enlace.startsWith("http://") && !enlace.startsWith("https://")) {
      if(enlace !== ""){
        enlace = `https://${enlace}`;
      }
    }
  
    return (
      <Grid item xs={12} sm={12}>
        {flag ? (
          <Grid container spacing={2}>
           
            <Grid item xs={12} sm={12}>
              <Typography variant="h5" align="left" >
              <strong>{name} </strong>
              </Typography>
              <Typography variant="subtitle1" align="left">
                <strong>{fechaReu} </strong> 
              </Typography>
              <Typography variant="subtitle1" align="left">
               {hora_inicio_reu} -  {hora_fin_reu}
              </Typography>
              {enlace !== "" ?
              <Link href={enlace} target="_blank" >
              <Typography variant="subtitle1" align="left">
               Haga click para ir a la reunión
              </Typography>
              </Link> : <></> }
            </Grid>
          </Grid>
        ) : (
          <Grid >
               <Typography variant="h5" align="center" color="primary" >
              <strong>{textoVacio} </strong>
              </Typography>

          </Grid>

        )
      } 
      </Grid>
    );
  };


  return (
    <>
      <TabLayout title={ 'Inicio' } >
    
      {
        !loadingGet ? (
          <>
     
      {
      flaginfobasica && flagmatriculado
        ? (

        <>
          <div>
          <Grid container spacing={4} >

          {/* Primera Columna */ }
         <Grid item xs={12} sm={4} >

          <Grid item xs={12} sm={12}  >
          <Typography variant="h5" align="left" color="primary" style={{paddingBottom:'2%'}} >
              <strong>Anuncios </strong>
              </Typography>
          </Grid>

          {flagDisponibilidadVencida===true && flagEncuesta===false && (
              <Grid item xs={12} sm={12} style={{ paddingTop: '4%' }}> 
              <Paper style={{ padding: 20 , paddingBottom: 20,   backgroundColor: '#e7f6fd', height:'120px', display: 'flex', justifyContent: 'center', alignItems: 'center' }} >
              <Grid container spacing={2}  >
                {/* Box within a grid in the first column */}
                <Grid item xs={12} sm={12}  >
                  <CajaEncuesta
                    flag={true}
                    textoVacio={"No hay anuncios pendientes"}
                  />
                </Grid>
            </Grid>
            </Paper>
            </Grid>
          )}

          {!flagDisponibilidadVencida && ( //Si es true entonces disponibilidad vencida y no deberia mostrarse nada
            <>
          <Paper style={{ padding: 20 , paddingBottom: 20,  backgroundColor: '#e7f6fd', height:'120px', display: 'flex', justifyContent: 'center', alignItems: 'center' }} >
            <Grid container spacing={2} >
              {/* Box within a grid in the first column */}
              <Grid item xs={12} sm={12}>
                <CajaHorario
                  name={datosdisponibilidad.nombre}
                  fecha={datosdisponibilidad.dia}
                  hora_inicio={datosdisponibilidad.hora_inicio}
                  hora_fin={datosdisponibilidad.hora_fin}
                  enlace = {datosdisponibilidad.enlace}
                  flag={flaghorarioselect} // Si es TRUE entonces deberia mostrarse los datos de disponibilidad, Si es false entonces sale el mensaje de selecciona tu disponiblidad
                  textoVacio={"Aún no ha seleccionado su disponibilidad"}
                />
              </Grid>
            </Grid>
          </Paper>
          
          {!flaghorarioselect && ( // Si es TRUE entonces el boton no debe aparecer
            <Grid item xs={12} sm={12} style={{ paddingTop: '4%' }}> 
              <Button
                variant="contained"
                color="primary"
                style={{ width: '100%' }} 
                onClick={() => botonSeleccion()} 
              >
                Seleccionar Horario de Disponibilidad
              </Button>
            </Grid>
          )}
          </>
          )}
              
          
          {flagEncuesta && (
              <Grid item xs={12} sm={12} style={{ paddingTop: '4%' }}> 
               <Paper style={{ padding: 20 , paddingBottom: 20,   backgroundColor: '#e7f6fd', height:'120px', display: 'flex', justifyContent: 'center', alignItems: 'center' }} >
               <Grid container spacing={2}  >
                 {/* Box within a grid in the first column */}
                 <Grid item xs={12} sm={12}  >
                   <CajaEncuesta
                     flag={flagEncuesta}
                     textoVacio={"¡Califica a tu supervisor!"}
                   />
                 </Grid>
             </Grid>
             </Paper>
             </Grid>
          )}
       
              {/* Button conditionally rendered beneath the box */}
              {flagEncuesta && (
                <Grid item xs={12} sm={12} style={{ paddingTop: '2%' }}> 
                  <Button
                    variant="contained"
                    color="primary"
                    style={{ width: '100%' }} 
                    onClick={() => botonEncuesta()} 
                  >
                   Responder Encuesta
                  </Button>
                </Grid>
              )}
        
       
        </Grid>
        {/* Second Column (60%) */}
        <Grid item xs={12} sm={8}>
          <Grid container spacing={2}>
            {/* First Row (Two Boxes) */}
            <Grid item xs={12} sm={12} md={12} lg={6}>
              <Paper style={{ padding: 20 ,  height:'120px' , display: 'flex', justifyContent: 'center', alignItems: 'center'  }} >
              <CajaPersona
              image={datosCoordinador.foto !== null ? datosCoordinador.foto :  StockPerson}
              title={"Coordinador de PSP"}
              name={datosCoordinador.nombre_completo}
              email={datosCoordinador.correo}
              flag={flagCoordinador}
              textoVacio={"Aún no tiene un coordinador asignado"}

              />
                
              </Paper>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={6}>
              <Paper style={{ padding: 20  , height:'120px' , display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <CajaPersona
              image={datosSupervisor.foto !== null ? datosSupervisor.foto :  StockPerson}
              title={"Supervisor"}
              name={datosSupervisor.nombre_completo}
              email={datosSupervisor.correo}
              flag={flagSupervisor}
              textoVacio={"Aún no tiene un supervisor asignado"}


              />
                </Paper>
            </Grid>

            <Grid item xs={12} sm={12}>
            <Typography variant="h5" align="left" color="primary">

            <strong>Empleador </strong>

            </Typography>
            </Grid>


            {/* Second Row (Two Boxes) */}
            <Grid item xs={12} sm={12} md={12} lg={6}>
              <Paper style={{ padding: 20 , height:'120px' , display: 'flex', justifyContent: 'center', alignItems: 'center'   }}>
              <CajaPersona
              image={datosJefeDirecto.foto !== (null ) ? datosJefeDirecto.foto :  StockPerson}
              title={"Jefe Directo"}
              name={datosJefeDirecto.nombre_completo}
              email={datosJefeDirecto.correo}
              flag={flagJefeDirecto}
              textoVacio={"No tiene un Jefe Directo asignado"}


              />
                </Paper>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={6}>
              <Paper style={{ padding: 20, height:'120px' , display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                
              <CajaPersona
              image={datosJefeAlterno.foto !== null ? datosJefeAlterno.foto :  StockPerson}
              title={"Jefe Alterno"}
              name={datosJefeAlterno.nombre_completo}
              email={datosJefeAlterno.correo}
              flag={flagJefeAlterno}
              textoVacio={"No tiene un Jefe Alterno asignado"}


              />
              
              
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </div>

    

    </>
      ) : <TextoValidacion/>
    }
    </>

        ) :   <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}> <CircularProgress /> </Box> 
  }



          </TabLayout>
    
    
    
    </>



    
  
  )
}