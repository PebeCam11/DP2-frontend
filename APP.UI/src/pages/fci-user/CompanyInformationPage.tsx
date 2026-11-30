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
import { parse } from "uuid";
import { AxiosError, AxiosResponse } from "axios";
import { RatingCircle } from "./components/RatingCircle";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { ChartOptions, TooltipItem  } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);


interface PairedData {
  label: string;
  value: number;
}


interface Especialidad {
  id_especialidad:number;
  nombre:string;
  facultad: number;
  codigo: string;
}


export const CompanyInformationPage = () => {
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
  const [empresaID, setEmpresaID] = useState<number>(idEmpresa ? parseInt(idEmpresa) : 0);
  const [semestreID, setSemestreID] = useState<number>(idSemestre ? parseInt(idSemestre) : 0);
  const [especialidadID, setEspecialidadID] = useState<number>(idEspecialidad ? parseInt(idEspecialidad) : 0);
  const [data, setData] = useState<any>([]);
  const [semesterName, setSemesterName] = useState<string>();
  const [especialidadName, setEspecialidadName] = useState<Especialidad>(
    {
      id_especialidad: 0,
      nombre: "",
      facultad: 0,
      codigo: ""
    }
  );
  const [flag, setFlag] = useState<boolean>(false);
  const [listEspecialidad, setListEspecialidad] = useState<Especialidad[]>([]);
  const [subtitle, setSubtitle] = useState<string>();
  const [dataNLP, setDataNLP] = useState<any>([]);
  const [cantValoraciones, setCantValoraciones] = useState<any>([]);
  
  const getInformacionInicial = async () => {
    try {
      setLoading(true); // Comienza la carga
  
      // Obtén la información de la empresa
      const responseEmpresa = await axiosClient().get('/empresas/obtener_info_empresa/', {
        params: {
          id_empresa: empresaID,
          semestre: semestreID,
          especialidad: especialidadID
        }
      });
      console.log(responseEmpresa.data);
      setData(responseEmpresa.data);
      
      // Cálculos con los datos recibidos
      let cantAux = Math.ceil(responseEmpresa.data.valoraciones_x_pregunta.length / 5);
      let nuevasValoraciones = Array.from({length: cantAux}, (_, i) => i + 1);
      setCantValoraciones(nuevasValoraciones);
  
      // Obtén el resumen NLP
      const responseNLP = await axiosClient().get(`/formulario/obtener_resumen_nlp/`, {
        params: {
          id_empresa: empresaID,
          id_semestre: semestreID,
          id_especialidad: especialidadID
        }
      });
      setDataNLP(responseNLP.data);
      console.log('dataNLP:');
      console.log(responseNLP.data);

      // Obtén la información del semestre
      const responseSemestre = await axiosClient().get(`/semestres/${semestreID}`);
      console.log(responseSemestre.data);
      setSemesterName(responseSemestre.data.nombre);
  
      // Obtén la lista de especialidades
      const responseEspecialidades = await axiosClient().get('/especialidades/listar_por_usuario/');
      setListEspecialidad(responseEspecialidades.data);
      console.log(responseEspecialidades.data);
  
      responseEspecialidades.data.forEach((especialidad:Especialidad) => {
        if (especialidad.id_especialidad === especialidadID) {
          setEspecialidadName(especialidad);
        }
      });
  
      setFlag(true); // Suponiendo que `flag` es otro estado que necesitas actualizar
  
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false); // Finaliza la carga independientemente del resultado
    }
  }

  useEffect (() => {
    listEspecialidad?.map((especialidad:Especialidad) => {
      console.log(especialidad);
      if (especialidad.id_especialidad === especialidadID) {
        const nombre = especialidad.nombre;
        setEspecialidadName(especialidad);
      }
    })
    setSubtitle("Semestre "+semesterName+" - "+especialidadName.nombre);
    if(especialidadName !== undefined){
      console.log(especialidadName);
      
    }
  } , [listEspecialidad]);
  

  useEffect (() => {
    getInformacionInicial();
  }, []);
  const valoracionPromedio = (valoracion: number) => {
    return valoracion.toFixed(1);
  }

  function capitalizeFirstLetter(string:string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }
  
  function calculatePercentages(data: any[]): string[] {
    // Primero asegúrate de que todos los elementos en 'data' son números
    const numericData = data.map(item => {
      const number = parseFloat(item);
      if (isNaN(number)) {
        throw new Error('Todos los elementos de la entrada deben ser números.');
      }
      return number;
    });
  
    const total = numericData.reduce((sum, value) => sum + value, 0);
    return numericData.map(value => ((value / total) * 100).toFixed(2));
  }

  const navigateAdd = () => {
    navigate(`/valoraciones/empresa/${empresaID}/semestre/${idSemestre}/especialidad/${idEspecialidad}/add`);
  }
  //funcion que cambia a mayusculas la primera letra de cada palabra
  const capitalize = (str: string) => {
    return str.replace(/(\p{L})(\p{L}*)/gu, (match, firstChar, restOfString) => 
    firstChar.toUpperCase() + restOfString.toLowerCase());   
  }

  return (
    <>
    {!loading && data.empresa_info !== undefined ?
    <TabLayout title="Valoraciones" subtitle={subtitle} buttons={arrayButtons}>
      
      <Box style={{width:'100%'}}>  
        <div style={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
                        <div>
                        <Avatar sx={{ width: '80px', height: '80px' }}>
                              <img src={data?.logo} style={{ width: '100%', height: '100%', objectFit: 'fill' }} />
                            </Avatar>
                        </div>
                            <div style={{ width: '100%', marginLeft:"15px", 
                          display:'flex', flexDirection:'column', justifyContent:'center'}}>
                              <Typography variant={"h6"} sx={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                                {data?.empresa_info?.nombre_comercial !== '' && data?.empresa_info?.nombre_comercial !== null ? data?.empresa_info?.nombre_comercial : data?.empresa_info?.razon_social}
                              </Typography>
                              <div style={{ display: 'flex', flexDirection: 'row', width: '100%'}}>
                                <Typography variant="h6" sx={{ fontSize: '1.2rem', marginRight:'5px', color:'#5064F7',
                              fontWeight:600}}>
                                  {data?.valoracion_promedio ? valoracionPromedio(data.valoracion_promedio) : 0}
                                </Typography>
                                <Rating name="read-only" value={data.valoracion_promedio ? data.valoracion_promedio : 0} readOnly sx={{color:'#5064F7', borderRadius: '20px'}} />
                              </div>
                              <Typography variant="h6" sx={{ fontSize: '0.9rem' }}>
                                {data?.numero_valoraciones ? data.numero_valoraciones : 0} {data.numero_valoraciones === 1 ? 'evaluación' : 'evaluaciones'}
                              </Typography>
                            </div>
                            <div style={{ marginLeft:"15px", width:'200px', display:'flex', flexDirection:'column', justifyContent:'center'}}>
                              <Button variant="outlined" color="primary" sx={{textTransform: 'none', width:'100%'}}
                              onClick={() => {navigateAdd()} }
                              >
                                <Typography variant="h6" sx={{ fontSize: '0.9rem' }}>
                                  Ver comparativa
                                </Typography>
                              </Button>
                              </div>
                          </div>
                            {!isPhoneSize &&
              cantValoraciones?.map((cantValoracion: number, ind: number) => (
                <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '25px', alignItems:'center' }} key={ind}>
                  {data?.valoraciones_x_pregunta?.slice(ind * 5, (ind + 1) * 5).map((valoracion: any, index: number) => (
                    <RatingCircle 
                      key={index} 
                      value={valoracion.valorizacion_promedio} 
                      max={5} 
                      label={valoracion.pregunta.nombre}
                    />
                  ))}
                </div>
              ))
          }
          {isPhoneSize &&
              cantValoraciones?.map((cantValoracion: number, ind: number) => (
                <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '25px', alignItems:'center' }} key={ind}>
                  {data?.valoraciones_x_pregunta?.slice(ind * 3, (ind + 1) * 3).map((valoracion: any, index: number) => (
                    <RatingCircle 
                      key={index} 
                      value={valoracion.valorizacion_promedio} 
                      max={5} 
                      label={valoracion.pregunta.nombre}
                    />
                  ))}
                </div>
              ))
          }
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', marginTop:'25px'}}>
          {Object.keys(dataNLP)?.map((field, fieldIndex) => {
            // Extrae los labels y los datos para el gráfico Doughnut en orden de mayor a menor segun los valores de data
            const labels = Object.keys(dataNLP[field]);
            const data = Object.values(dataNLP[field]).map((value: any) => parseInt(value));
            // Empareja cada etiqueta con su valor de datos
            const pairedData: PairedData[] = labels.map((label, index) => {
              return { label: label, value: data[index] };
            });

            const total = pairedData.reduce((sum, pair) => sum + pair.value, 0);

            // Transforma cada valor a porcentaje del total
            const pairedDataPercentage: PairedData[] = pairedData.map(pair => {
              const percentage = (pair.value / total) * 100;
              return {
                label: pair.label,
                value: +percentage.toFixed(1) // Redondea a un decimal y convierte a número
              };
            });

            // Ordena los pares basado en el valor de datos
            pairedDataPercentage.sort((a, b) => b.value - a.value);

            // Separa las etiquetas y los datos ordenados en dos arrays distintos
            const sortedLabels = pairedDataPercentage.map(pair => pair.label);
            const sortedData = pairedDataPercentage.map(pair => pair.value);


            let newLabelsAux = [];
            let newDataAux = [];
            let suma = 0;

            // Solo mostrar los 10 valores con mayor valor en data y labels y los demás sumarlos en "otros"
            if (data.length > 10) {
              for (let i = 0; i < 10; i++) {
                newLabelsAux.push(sortedLabels[i]);
                newDataAux.push(sortedData[i]);
              }
              for (let i = 10; i < data.length; i++) {
                suma += sortedData[i];
              }
              newLabelsAux.push('Otros');
              newDataAux.push(suma);
            } else {
              newLabelsAux = [...sortedLabels];
              newDataAux = [...sortedData];
            }

            const labelsAux = newLabelsAux;
            const dataAux = newDataAux;

            //sumar los valores de data
          
            //Hacer mayuscula solo la primera letra de los labels
            labelsAux.forEach((element: any, index: number) => {
              labelsAux[index] = capitalize(element[0]) + element.slice(1);
            });
            
  
            const dataForDoughnut = {
              labels: labelsAux,
              datasets: [{
                label: field,
                data: dataAux,
                backgroundColor:[
                  '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
                  '#FF6384', '#36A2EB', '#4BC0C0', '#FF9F40', '#9966FF', '#C9CBCF',
                  '#FFC0CB', '#B28DFF', '#C2E2A3', '#FFB6C1', '#C39BD3', '#7FB3D5',
                  '#76D7C4', '#7DCEA0', '#F7DC6F', '#F0B27A', '#E59866', '#CD6155',
                  '#A3E4D7', '#A9DFBF', '#F9E79F', '#F5CBA7', '#EDBB99', '#D7BDE2'
                ],
                hoverBackgroundColor: [
                  '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
                  '#FF6384', '#36A2EB', '#4BC0C0', '#FF9F40', '#9966FF', '#C9CBCF',
                  '#FFC0CB', '#B28DFF', '#C2E2A3', '#FFB6C1', '#C39BD3', '#7FB3D5',
                  '#76D7C4', '#7DCEA0', '#F7DC6F', '#F0B27A', '#E59866', '#CD6155',
                  '#A3E4D7', '#A9DFBF', '#F9E79F', '#F5CBA7', '#EDBB99', '#D7BDE2'
                ],
                
              }]
            };

            const optionsForDoughnut = {
              cutout: '90%', // Si es un string, debe incluir el signo de porcentaje.

              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    usePointStyle: true, // Usa el estilo de punto para los ítems de la leyenda
                    pointStyle: 'circle', // Asegura que el estilo sea un círculo
                    boxWidth: 20, // Ajustar el ancho de los ítems de la leyenda
                    font: {
                      size: 12 // Establece el tamaño de la fuente de la leyenda
                    }

                  }
                }
              },
            };


            const optionsForDoughnutimpar = {
              // Aquí puedes definir las opciones para tu gráfico
              cutout: '40%',
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    usePointStyle: true, // Usa el estilo de punto para los ítems de la leyenda
                    pointStyle: 'circle', // Asegura que el estilo sea un círculo
                    boxWidth: 10, // Ajustar el ancho de los ítems de la leyenda
                    font: {
                      size: 12 // Establece el tamaño de la fuente de la leyenda
                    }
                  }
                }
              },
              // Por ejemplo, si quieres mostrar tooltips, leyendas, etc.
            };
            
            

            if(fieldIndex === 0 || fieldIndex === 2){
              return (
                <div key={field} style={{flex: '1 0 50%', // Esto permite que cada contenedor de gráfico ocupe el 50% del ancho
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                
                marginTop: '20px',
                boxSizing: 'border-box'}}>
                  <Typography color="primary" fontSize={20} fontWeight={'600'} component="div" textAlign="center">
                    {capitalize(field)}
                  </Typography>
                    {/* <Box
                      style={{
                        position: 'absolute', // Posicionamiento absoluto dentro del grid
                        top: 0, left: 0, right: 0, bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        
                        marginLeft: '69px',
                      }}
                    >
                      <Typography variant="h5" fontWeight={'600'} component="div" color="text.primary" textAlign="center">
                        {`${suma}`} alumnos
                      </Typography>
                    </Box> */}
                    <div style={{ 
                      width: '70%', // Asegura que el contenedor del gráfico use todo el espacio disponible
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center', // Centra el gráfico dentro del contenedor
                      marginTop: '10px'
                    }}>
                    <Doughnut data={dataForDoughnut} options={optionsForDoughnut as any} />
                    </div>
                    
                  
                </div>
                
              );
            }
            else {
              return (
                <div key={field} style={{flex: '1 0 50%', // Esto permite que cada contenedor de gráfico ocupe el 50% del ancho
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                
                marginTop: '20px',
                boxSizing: 'border-box'}}>
                  <Typography color="primary" fontSize={20} fontWeight={'600'} component="div" textAlign="center">
                    {capitalize(field)}
                  </Typography>

                  <div style={{ 
                width: '70%', // Asegura que el contenedor del gráfico use todo el espacio disponible
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center', // Centra el gráfico dentro del contenedor
                marginTop: '10px'
              }}>
                    <Doughnut data={dataForDoughnut} options={optionsForDoughnutimpar as any} />
                    </div>
                </div>
              );
            }
          })}
        </div>
            </Box>
      
            
      </TabLayout>
      : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
    } 
    </>
  )
}