import { useState, useEffect } from "react";
import { Avatar, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, LinearProgress, Link, Paper, Radio, RadioGroup, Rating, TextField, Typography, useMediaQuery } from "@mui/material"
import { TabLayout } from "../TabLayout"
import colorConfigs from "../../configs/colorConfigs";
import { GeoAltFill, Search } from "react-bootstrap-icons";
import { axiosClient } from "../../services/axiosClient";
import { QuestionCircleFill } from "react-bootstrap-icons";
import { changeLoading } from "../../context/slices/interfaceSlice";
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify';
import { IUserData } from '../../context/slices/userSlice';
import { useNavigate, useParams } from "react-router-dom";
import {
  Chart as ChartJS,
  LinearScale,
  CategoryScale,
  BarElement,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
  LineController,
  BarController,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import { AxiosError, AxiosResponse } from "axios";



ChartJS.register(
  LinearScale,
  CategoryScale,
  BarElement,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
  LineController,
  BarController
);


interface comentarios {
  titulo: string;
  descripcion: string;
  ubicacion: string;
  fecha: string;
  estrellas: number;
}

function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}



export const AdditionalCompanyInformationPage = () => {
  const dispatch = useDispatch();
  const isPhoneSize = useMediaQuery('(max-width:800px)');
  const navigate = useNavigate();
  const [ collapsed, setCollapsed ] = useState<boolean>(isPhoneSize ? false : true);
  const { userName, email, roleName }: IUserData = useSelector((state: any) => state.user);
  const username = userName.toUpperCase();
  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(-1);
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
        
      )
    }
  ]
  const {idEmpresa} = useParams();
  const {idSemestre} = useParams();
  const {idEspecialidad} = useParams();
  const [ loading, setLoading ] = useState<boolean>(false);
  const [data, setData] = useState<any>([]);
  const [data2, setData2] = useState<any>([]);
  const [empresaID, setEmpresaID] = useState<number>(idEmpresa ? parseInt(idEmpresa) : 0);
  const [semestreID, setSemestreID] = useState<number>(idSemestre ? parseInt(idSemestre) : 0);
  const [especialidadID, setEspecialidadID] = useState<number>(idEspecialidad ? parseInt(idEspecialidad) : 0);
  const [comentarios_computrabajo, setComentarios_computrabajo] = useState<comentarios[]>([]);
  const [comentarios_indeed, setComentarios_indeed] = useState<comentarios[]>([]);
  const [evaluacionxanhos, setEvaluacionxanhos] = useState<any>([]);
  const getInformacionInicial = async() => {
    setLoading(true);
    await axiosClient().get('/empresas/obtener_info_empresa/', 
    {
      params: {
        id_empresa: empresaID,
        semestre: semestreID,
        especialidad: especialidadID
      }
    }
    ).then((response: AxiosResponse) => {
      console.log(response.data);
      setData(response.data);
      
      console.log(response.data);
      axiosClient().get('/empresa_evaluacion/obtener_datos_empresa',
      {
        params: {
          id_empresa: empresaID,
        }
      }).then((response: AxiosResponse) => {
        console.log(response.data);
        if(response.data.empresa !== null ){
          if(response.data.comentarios_computrabajo !== undefined)  setComentarios_computrabajo(JSON.parse(response.data.comentarios_computrabajo));
          else setComentarios_computrabajo([]);
          if(response.data.comentarios_indeed !== undefined)  setComentarios_indeed(JSON.parse(response.data.comentarios_indeed));
          else setComentarios_indeed([]);
          console.log(comentarios_computrabajo);
          setData2(response.data);
          if (response.data.evaluaciones_x_anhos !== undefined) setEvaluacionxanhos(JSON.parse(response.data.evaluaciones_x_anhos));
          else setEvaluacionxanhos([]);
          console.log(evaluacionxanhos);
        }
        setLoading(false);
      }).catch((error: AxiosError) => {
        console.log(error);
        
      })
      
    }).catch((error: AxiosError) => {
      console.log(error);
      
    })
    
  }
  
  useEffect (() => {
    getInformacionInicial();
  }, []);
  useEffect (() => {
    console.log(evaluacionxanhos);
    //revertir el orden de evaluacionxanhos
    if(evaluacionxanhos !== undefined && evaluacionxanhos !== null)
    {
      evaluacionxanhos.reverse();
      evaluacionxanhos.map((element:any) => {
        setLabels((labels) => [...labels, element.year]);
        setRating((rating) => [...rating, element.rating]);
      })
    }
  }, [evaluacionxanhos]);

  const [valoracion_promedio, setValoracion_promedio] = useState<number>(0);
  const [sumaValoraciones, setSumaValoraciones] = useState<number>(0);
  useEffect (() => {
    if(data2 !== undefined){
      if (data2.evaluacion_general_computrabajo !== undefined && data2.evaluacion_general_indeed !== undefined)
      setValoracion_promedio((parseFloat(data2.evaluacion_general_computrabajo) + parseFloat(data2.evaluacion_general_indeed))/2);
      else if (data2.evaluacion_general_computrabajo !== undefined && data2.evaluacion_general_indeed === undefined)
      setValoracion_promedio(parseFloat(data2.evaluacion_general_computrabajo));
      else if (data2.evaluacion_general_computrabajo === undefined && data2.evaluacion_general_indeed !== undefined)
      setValoracion_promedio(parseFloat(data2.evaluacion_general_indeed));
      else setValoracion_promedio(0);
      if (data2.num_evaluaciones_computrabajo !== undefined && data2.num_evaluaciones_indeed !== undefined)
      setSumaValoraciones(parseInt(data2.num_evaluaciones_computrabajo) + parseInt(data2.num_evaluaciones_indeed));
      else if (data2.num_evaluaciones_computrabajo !== undefined && data2.num_evaluaciones_indeed === undefined)
      setSumaValoraciones(parseInt(data2.num_evaluaciones_computrabajo));
      else if (data2.num_evaluaciones_computrabajo === undefined && data2.num_evaluaciones_indeed !== undefined)
      setSumaValoraciones(parseInt(data2.num_evaluaciones_indeed));
      else setSumaValoraciones(0);
    }
  }, [data2]);

  function capitalizeFirstLetters(str: string): string {
    // Dividimos el string en palabras usando un espacio como separador
    return str.split(' ')
              // Transformamos cada palabra
              .map(word => 
                  // Chequeamos si la palabra no está vacía
                  word.length > 0 
                  // Convertimos la primera letra a mayúscula y concatenamos el resto de la palabra
                  ? word[0].toUpperCase() + word.substring(1).toLowerCase() 
                  // Si la palabra está vacía, la devolvemos tal cual
                  : word
              )
              // Unimos las palabras transformadas en un string, separadas por espacios
              .join(' ');
  }
  const [labels, setLabels] = useState<string[]>([]);
  const [rating, setRating] = useState<number[]>([]);
  const options = {
    scales: {
      x: {
        title: {
          display: true,
          text: 'Años', // Título para el eje X
          font: {
            weight: 'bold', // Establece el peso de la fuente en negrita
            // Puedes añadir aquí más opciones de estilo, como tamaño, etc.
          },
        },
      },
      y: {
        title: {
          display: true,
          text: 'Valoración', // Título para el eje Y
          font: {
            weight: 'bold', // Establece el peso de la fuente en negrita
            // Puedes añadir aquí más opciones de estilo, como tamaño, etc.
          },
        },
      }
    },
      plugins: {
        legend: {
          display: false, // Oculta la leyenda
        },
        // ... otras opciones ...
      },
  };
  const dataGraph = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        backgroundColor: '#006AFF',
        borderColor: '#006AFF',
        pointColor: '#FFFFFF',
        borderWidth: 3, // Aumenta el grosor de la línea
        pointRadius: 8, // Aumenta el tamaño de los puntos
        pointBorderWidth: 3, // Aumenta el grosor del borde de los puntos
        pointBorderColor: 'white',
        data: rating,
      },
      {
        type: 'bar' as const,
        backgroundColor: '#CCE1FF',
        data: rating,
        borderColor: 'white',
        borderWidth: 2,
        tooltipEnabled: false, // Desactiva el tooltip
      }
    ],
  };

  function valoracionPromedio (valoracion: number):string {
    //definir una variable de tipo numero que redondee la valoracion promedio a un decimal
    let valoracionProm = valoracion.toFixed(1);
    return valoracionProm;
  }

  return (
    <>
    <TabLayout title="Comparativa Indeed y Computrabajo" buttons={arrayButtons}>
      {!loading && data.empresa_info !== undefined ? 
      <Box style={{width:'100%'}}>
        <Box style={{width:'100%'}}>
        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        <div>
                        <Avatar sx={{ width: '80px', height: '80px' }}>
                              <img src={data.logo} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
                            </Avatar>
                        </div>
                            <div style={{ width: '100%', marginLeft:"15px"}}>
                              <Typography variant={"h6"} sx={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                              {data?.empresa_info?.nombre_comercial !== '' && data?.empresa_info?.nombre_comercial !== null ? data?.empresa_info?.nombre_comercial : data?.empresa_info?.razon_social}
                              </Typography>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%'}}>
                                <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                              fontWeight:600}}>
                                  {valoracion_promedio ? valoracionPromedio(valoracion_promedio) : 0}
                                </Typography>
                                <Rating name="read-only" value={valoracion_promedio} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                              </div>
                              <Typography variant="h6" sx={{ fontSize: '0.9rem' }}>
                                {sumaValoraciones ? sumaValoraciones:0} {sumaValoraciones === 1 ? 'evaluación' : 'evaluaciones'}
                              </Typography>
                            </div>
                            
                          </div>
            </Box>
            {data2?.empresa !== undefined ?
            <div>
            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mt:3}}>Descripción</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 0, mb:2 }}></Box> 
            <Typography variant={'body1'} color="primary" sx={{ fontWeight: 500, ml: -0.7, mt:3}}>
              {data2.descripcion ? data2.descripcion : 'Sin descripción'}
            </Typography>
            
            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mt:2 }}>Valoración por años</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 0, mb:2 }}></Box> 
            {labels.length > 0 && rating.length > 0 ?
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: '70%' }}>
              
                <Chart type='bar' data={dataGraph} options={options} />
                </div>
            </div>
                : <Typography variant={'body1'} color="primary" sx={{ fontWeight: 500, ml: -0.7, mt:3}}>
                No hay datos para mostrar
              </Typography>}
              
            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mt:3}}>Comparativa Indeed y Computrabajo</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 0, mb:2 }}></Box> 
            
              { !isPhoneSize ?
                <div style={{width: '100%', display: 'flex'}}>
                  <div style={{width: '50%', display: 'flex' , flexDirection:'column', paddingRight: '15px'}}>
                    <Paper elevation={1} sx={{
                          display: "flex",
                          flexDirection: "column",
                          
                            border: "1px solid rgba(148, 155, 166, 0.50)",
                            p: 3,
                            mb: isPhoneSize ? 1 : 0, // Agregar margen inferior si es un tamaño de teléfono
                            ...(isPhoneSize ? {
                              width: "100%", // Establecer ancho máximo al 100% en caso de isPhoneSize
                            } : {}),
                          }}>
                    <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center'}}>INDEED</Typography>
                    <Link href={data2.url_empresa_indeed} sx={{ fontSize: '1rem', fontWeight: 600, ml: -0.7, textAlign: 'center'}}>{data2.url_empresa_indeed}</Link>       
                    <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 1, mb:2 }}></Box> 
                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'center'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                  fontWeight:600}}>
                                      {data2.evaluacion_general_indeed ? valoracionPromedio(parseFloat(data2.evaluacion_general_indeed)) : 0}
                                    </Typography>
                                    <Rating name="read-only" value={data2.evaluacion_general_indeed ? data2.evaluacion_general_indeed : 0} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                  </div>
                                <Typography variant="h6" sx={{ fontSize: '0.9rem', textAlign:'center' }}>
                                  {data2.num_evaluaciones_indeed ? data2.num_evaluaciones_indeed : 0} evaluaciones
                                </Typography>
                                <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mb:1, textAlign: 'center',
                                  textDecoration: 'underline', mt:2
                                }}>Valoración por categorías</Typography>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Compensación y beneficios</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios'] !== null
                            ? parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios']) : 0) : 0}</Typography>
                            </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios'] !== null
                            ? parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios'])*20 : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', 
                            // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Cultura en el trabajo</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'])) : 0) : 0}</Typography>
                            </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Línea de carrera</Typography>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'])): 0) : 0}</Typography>
                          </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>  
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Administración</Typography>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'])) : 0) : 0}</Typography>
                          </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Balance de vida y trabajo</Typography>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'])) : 0) : 0}</Typography>
                          </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center',
                                  textDecoration: 'underline', mt:2, mb:1
                                }}>Comentarios</Typography>
                          {comentarios_indeed !== null && comentarios_indeed.map((element) => {
                            return(
                            <Paper elevation={1} sx={{
                              display: "flex",
                              flexDirection: "column",
                              border: "1px solid rgba(148, 155, 166, 0.50)",
                              p: 3,
                              mb: 2,
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                                <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                  fontWeight:600}}>
                                    {capitalizeFirstLetters(element.titulo)}
                                    </Typography>
                                    <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                  fontWeight:600}}>
                                      {element.estrellas ? valoracionPromedio(element.estrellas) : 0}
                                    </Typography>
                                    <Rating name="read-only" value={element.estrellas} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                  </div>
                              </div>
                              <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', paddingTop:'15px',
                                  fontWeight:400, textAlign:'justify'}}>
                                    {element.descripcion} 
                                      </Typography>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between', paddingTop:'15px'}}>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-start',}}>
                                <GeoAltFill style={{ color: 'red', fontSize: '1.2rem', marginRight:'5px'}}/>
                                <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                  fontWeight:600}}>
                                    {capitalizeFirstLetters(element.ubicacion)}
                                    </Typography>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                  fontWeight:600}}>
                                    {element.fecha}
                                    </Typography>
                                    </div>
                                  
                              </div>
                            </Paper>)
                          })}
                    </Paper>
                    </div>
                  <div style={{width: '50%', display: 'flex', flexDirection:'column',}}>
                    <Paper elevation={1} sx={{
                            display: "flex",
                            flexDirection: "column",
                            
                              border: "1px solid rgba(148, 155, 166, 0.50)",
                              p: 3,
                              mb: isPhoneSize ? 1 : 0, // Agregar margen inferior si es un tamaño de teléfono
                              ...(isPhoneSize ? {
                                width: "100%", // Establecer ancho máximo al 100% en caso de isPhoneSize
                              } : {}),
                              
                            }}>
                      <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center'}}>COMPUTRABAJO</Typography>
                      <Link href={data2.url_empresa_computrabajo} sx={{ fontSize: '1rem', fontWeight: 600, ml: -0.7, textAlign: 'center'}}>{data2.url_empresa_computrabajo}</Link>       
                      <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 1, mb:2 }}></Box> 
                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'center'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                  fontWeight:600}}>
                                      {data2.evaluacion_general_computrabajo ? valoracionPromedio(parseFloat(data2.evaluacion_general_computrabajo)) : 0}
                                    </Typography>
                                    <Rating name="read-only" value={data2.evaluacion_general_computrabajo ? data2.evaluacion_general_computrabajo : 0} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                  </div>
                                  <Typography variant="h6" sx={{ fontSize: '0.9rem', textAlign:'center' }}>
                                  {data2.num_evaluaciones_computrabajo ? data2.num_evaluaciones_computrabajo : 0} evaluaciones
                                  </Typography>
                                  <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center',
                                    textDecoration: 'underline', mt:2, mb:1
                                  }}>Valoración por categorías</Typography>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                                  <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Compensación y beneficios</Typography>
                                  <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'])) : 0) : 0}</Typography>
                                </div>
                                <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                                backgroundColor: '#5064F7', 
                              // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Cultura en el trabajo</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Línea de carrera</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Administración</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Balance de vida y trabajo</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center',
                                    textDecoration: 'underline', mt:2, mb:1
                                  }}>Comentarios</Typography>
                                  
                              {comentarios_computrabajo && comentarios_computrabajo.map((element) => {
                                return(
                                  <Paper elevation={1} sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    border: "1px solid rgba(148, 155, 166, 0.50)",
                                    p: 3,
                                    mb: 2,
                                  }}>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                                  <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                    fontWeight:600}}>
                                      {capitalizeFirstLetters(element.titulo)}
                                      </Typography>
                                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                      <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                    fontWeight:600}}>
                                      {element.estrellas ? valoracionPromedio(element.estrellas) : 0}
                                      </Typography>
                                      <Rating name="read-only" value={element.estrellas} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                    </div>
                                </div>
                              <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', paddingTop:'15px',
                                    fontWeight:400, textAlign:'justify'}}>
                                      {element.descripcion}
                                      </Typography>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between',paddingTop:'15px',}}>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-start',}}>
                                  <GeoAltFill style={{ color: 'red', fontSize: '1.2rem', marginRight:'5px'}}/>
                                  <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                    fontWeight:600}}>
                                        {capitalizeFirstLetters(element.ubicacion)}
                                      </Typography>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                      <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', marginLeft:'-5px',
                                    fontWeight:600}}>
                                      {element.fecha}
                                      </Typography>
                                      </div>
                                  
                              </div>
                            </Paper>) 
                              })
                              }
                    </Paper>
                  </div>
                  </div>
              
              :
              <div style={{display:"flex", flexDirection:"column", marginTop: "10px"}}>

              <div style={{width: '100%', display: 'flex', justifyContent: 'space-between'}}> 
              <Paper elevation={1} sx={{
                          display: "flex",
                          flexDirection: "column",
                          
                            border: "1px solid rgba(148, 155, 166, 0.50)",
                            p: 3,
                            mb: isPhoneSize ? 1 : 0, // Agregar margen inferior si es un tamaño de teléfono
                            ...(isPhoneSize ? {
                              width: "100%", // Establecer ancho máximo al 100% en caso de isPhoneSize
                            } : {}),
                          }}>
                    <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center'}}>INDEED</Typography>
                    <Link href={data2.url_empresa_indeed} sx={{ fontSize: '1rem', fontWeight: 600, ml: -0.7, textAlign: 'center'}}>{data2.url_empresa_indeed}</Link>       
                    <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 1, mb:2 }}></Box> 
                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'center'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                  fontWeight:600}}>
                                      {data2.evaluacion_general_indeed ? valoracionPromedio(parseFloat(data2.evaluacion_general_indeed)) : 0}
                                    </Typography>
                                    <Rating name="read-only" value={data2.evaluacion_general_indeed ? data2.evaluacion_general_indeed : 0} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                  </div>
                                <Typography variant="h6" sx={{ fontSize: '0.9rem', textAlign:'center' }}>
                                  {data2.num_evaluaciones_indeed ? data2.num_evaluaciones_indeed : 0} evaluaciones
                                </Typography>
                                <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mb:1, textAlign: 'center',
                                  textDecoration: 'underline', mt:2
                                }}>Valoración por categorías</Typography>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Compensación y beneficios</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios'])) : 0) : 0}</Typography>
                            </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios'] !== null
                            ? parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Compensación y beneficios'])*20 : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', 
                            // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Cultura en el trabajo</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'])) : 0) : 0}</Typography>
                            </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Cultura en el trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Línea de carrera</Typography>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'])): 0) : 0}</Typography>
                          </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Línea de carrera'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>  
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Administración</Typography>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'])) : 0) : 0}</Typography>
                          </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Administración'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Balance de vida y trabajo</Typography>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'] !== null
                            ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'])) : 0) : 0}</Typography>
                          </div>
                            <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_indeed !== 'null' && data2.evaluacion_x_categorias_indeed !== null) ? (JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'] !== null
                            ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_indeed)['Balance de vida y trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                            backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                          }, borderRadius: '15px', mb:1}}/>
                          <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center',
                                  textDecoration: 'underline', mt:2, mb:1
                                }}>Comentarios</Typography>
                          {comentarios_indeed !== null && comentarios_indeed.map((element) => {
                            return(
                            <Paper elevation={1} sx={{
                              display: "flex",
                              flexDirection: "column",
                              border: "1px solid rgba(148, 155, 166, 0.50)",
                              p: 3,
                              mb: 2,
                            }}>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                                <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                  fontWeight:600}}>
                                    {capitalizeFirstLetters(element.titulo)}
                                    </Typography>
                                    <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                  fontWeight:600}}>
                                      {element.estrellas ? valoracionPromedio(element.estrellas) : 0}
                                    </Typography>
                                    <Rating name="read-only" value={element.estrellas} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                  </div>
                              </div>
                              <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', paddingTop:'15px',
                                  fontWeight:400, textAlign:'justify'}}>
                                    {element.descripcion} 
                                      </Typography>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between', paddingTop:'15px'}}>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-start',}}>
                                <GeoAltFill style={{ color: 'red', fontSize: '1.2rem', marginRight:'5px'}}/>
                                <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                  fontWeight:600}}>
                                    {capitalizeFirstLetters(element.ubicacion)}
                                    </Typography>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                  fontWeight:600}}>
                                    {element.fecha}
                                    </Typography>
                                    </div>
                                  
                              </div>
                            </Paper>)
                          })}
                    </Paper>
              </div>
              <div style={{width: '100%', display: 'flex', justifyContent: 'space-between'}}> 
              <Paper elevation={1} sx={{
                            display: "flex",
                            flexDirection: "column",
                            
                              border: "1px solid rgba(148, 155, 166, 0.50)",
                              p: 3,
                              mb: isPhoneSize ? 1 : 0, // Agregar margen inferior si es un tamaño de teléfono
                              ...(isPhoneSize ? {
                                width: "100%", // Establecer ancho máximo al 100% en caso de isPhoneSize
                              } : {}),
                              
                            }}>
                      <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center'}}>COMPUTRABAJO</Typography>
                      <Link href={data2.url_empresa_computrabajo} sx={{ fontSize: '1rem', fontWeight: 600, ml: -0.7, textAlign: 'center'}}>{data2.url_empresa_computrabajo}</Link>       
                      <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary,ml: -0.7, mr: -0.7, mt: 1, mb:2 }}></Box> 
                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'center'}}>
                                    <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                  fontWeight:600}}>
                                      {data2.evaluacion_general_computrabajo ? valoracionPromedio(parseFloat(data2.evaluacion_general_computrabajo)) : 0}
                                    </Typography>
                                    <Rating name="read-only" value={data2.evaluacion_general_computrabajo ? data2.evaluacion_general_computrabajo : 0} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                  </div>
                                  <Typography variant="h6" sx={{ fontSize: '0.9rem', textAlign:'center' }}>
                                  {data2.num_evaluaciones_computrabajo ? data2.num_evaluaciones_computrabajo : 0} evaluaciones
                                  </Typography>
                                  <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center',
                                    textDecoration: 'underline', mt:2, mb:1
                                  }}>Valoración por categorías</Typography>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                                  <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Compensación y beneficios</Typography>
                                  <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'])) : 0) : 0}</Typography>
                                </div>
                                <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Compensación y beneficios'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                                backgroundColor: '#5064F7', 
                              // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Cultura en el trabajo</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Cultura en el trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Línea de carrera</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Línea de carrera'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Administración</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Administración'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1}}>Balance de vida y trabajo</Typography>
                              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, mb:1, ml: 1}}>{(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'] !== null
                              ? valoracionPromedio(parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'])) : 0) : 0}</Typography>
                            </div>
                              <LinearProgress variant="determinate" value={(data2.evaluacion_x_categorias_computrabajo !== 'null' && data2.evaluacion_x_categorias_computrabajo !== null) ? (JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'] !== null
                              ? (parseFloat(JSON.parse(data2.evaluacion_x_categorias_computrabajo)['Balance de vida y trabajo'])*20) : 0) : 0} sx={{'& .MuiLinearProgress-bar': {
                              backgroundColor: '#5064F7', // Cambia el color de fondo de la barra de progreso
                            }, borderRadius: '15px', mb:1}}/>
                            <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, textAlign: 'center',
                                    textDecoration: 'underline', mt:2, mb:1
                                  }}>Comentarios</Typography>
                                  
                              {comentarios_computrabajo && comentarios_computrabajo.map((element) => {
                                return(
                                  <Paper elevation={1} sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    border: "1px solid rgba(148, 155, 166, 0.50)",
                                    p: 3,
                                    mb: 2,
                                  }}>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between'}}>
                                  <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                    fontWeight:600}}>
                                      {capitalizeFirstLetters(element.titulo)}
                                      </Typography>
                                      <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                      <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                                    fontWeight:600}}>
                                      {element.estrellas ? valoracionPromedio(element.estrellas) : 0}
                                      </Typography>
                                      <Rating name="read-only" value={element.estrellas} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                                    </div>
                                </div>
                              <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', paddingTop:'15px',
                                    fontWeight:400, textAlign:'justify'}}>
                                      {element.descripcion}
                                      </Typography>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'space-between',paddingTop:'15px',}}>
                                <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-start',}}>
                                  <GeoAltFill style={{ color: 'red', fontSize: '1.2rem', marginRight:'5px'}}/>
                                  <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px',
                                    fontWeight:600}}>
                                        {capitalizeFirstLetters(element.ubicacion)}
                                      </Typography>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent:'flex-end'}}>
                                      <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', marginLeft:'-5px',
                                    fontWeight:600}}>
                                      {element.fecha}
                                      </Typography>
                                      </div>
                                  
                              </div>
                            </Paper>) 
                              })
                              }
                    </Paper>
                  </div>
              </div>         }
            </div>
            
            : <div>
              <Typography variant={'h6'} color="primary" sx={{ fontWeight: 600, ml: -0.7, mt:3}}>No se presenta información de la empresa</Typography>
            </div>}
        </Box>
      
        : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
      } 
    </TabLayout>
    </>
  )
}