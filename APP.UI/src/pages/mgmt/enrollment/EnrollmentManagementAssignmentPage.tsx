

import React, { useEffect, useState, ChangeEvent } from 'react';
import { useLocation } from "react-router-dom";
import { useParams } from 'react-router-dom';
import {
  Box,
  Link,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Button,
  TextField,
  CircularProgress,
  List,
  ListItemButton,
  Paper,
  IconButton,
  Pagination,
  ListItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import colorConfigs from '../../../configs/colorConfigs';
import { axiosClient } from '../../../services/axiosClient';
import { Grid, Search } from 'react-bootstrap-icons';
import { DeliverableStudentData } from '../../deliverable-view/components/DeliverableStudentData';
import { FaPen, FaTimes } from 'react-icons/fa';

import { panelStyles } from '../../../styles/panelStyles';
import { toast } from 'react-toastify';
import Select from 'react-select';
import { TabLayout } from "../../TabLayout";
import { ElementsByPageComponent } from "../../ElementsByPageComponent";
import { useNavigate } from "react-router-dom";





// Todos estos estructs para sin matricula
type result = {
  id_rolusuario: number,
  num_supervisados: number,
  nombre: string,
  apellido_p: string,
  apellido_m: string,
  codigoPUCP: string
  anulable: boolean
}

interface IelementosDeliverable {
  count: number,
  totalPaginas: number,
  results: result[]
}

interface Item {
  id_rolusuario: number;
  codigoPUCP: string;
  nombre_completo: string;
}

interface Item2 {
  id_grupo: number;
  nombre_grupo: string;
}

interface Option {
  value: number;
  label: string;
}

// Todos estos estructs para con matricula

// Uno para los supervisores matriculados



// Otro para los alumnos matriculados




// AQUI VA EL CODIGO DE LA PAGINA

export const EnrollmentManagementAssignmentPage = () => {

  const navigate = useNavigate();


 // const location = useLocation();
  //const { codigoCurso} = location.state;
  // Id rol que se pasa por url
  let { idHorario, idRol } = useParams();

  //Para la carga general de la pagina
  const [ loading, setLoading ] = useState<boolean>(true);

  //Para la carga de los elementos de la tabla
  const [ loadingGet, setLoadingGet ] = useState<boolean>(true);

  // Para el nombre del page
  const [nombrePage, setNombrePage] = useState<string>('');

  // Para el nombre del buscado
  const [nombreBuscado, setNombreBuscado] = useState<string>('');


  // Para la informacion del horario
  const [nombreHorario, setNombreHorario] = useState<string>('');
  const [nombreSemestre, setNombreSemestre] = useState<string>('');
  const [nombreCurso, setNombreCurso] = useState<string>('');


  // Elementos para el listado
  const [elementoSearch, setElementoSearch] = useState("")
  const [elementosDeliverable, setElementosDeliverable] = useState<IelementosDeliverable>()


  // Para sin matricula
  const [sinMatricula, setSinMatricula] = useState<boolean>(true);

  // Para el page
  const [selectedPage, setSelectedPage] = useState(1);
  const [ byPage, setByPage ] = useState<number>(5);
  const [ total, setTotal ] = useState<number>(1);


  // Para el column derecha
  const [openPanel, setOpenPanel] = useState(false);

  // Datos para el panel
  const [selectedName, setSelectedName] = useState("");
  const [selectedPName, setSelectedPName] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [selectedMName, setSelectedMName] = useState("");
  const [selectedAnulable, setSelectedAnulable] = useState(false);


  // Para abrir los dialog
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [newSectionName, setNewSectionName] = useState<string>('');
  const [newSectionName2, setNewSectionName2] = useState<string>('');

  const [idSupervisor, setIdSupervisor] = useState(0);

  const [openDialog2, setOpenDialog2] = useState<boolean>(false);
  const [openDialog3, setOpenDialog3] = useState<boolean>(false);

  const [options, setOptions] = useState<Option[]>([]);
  const [options2, setOptions2] = useState<Option[]>([]);


  const [selectedOption, setSelectedOption] = useState<any>('');
  const [selectedOption2, setSelectedOption2] = useState<any>(null);


  // Variables para el supersivor
  const [nombre_supr_al, setNombre_supr_al] = useState<string>('');
  const [apellido_p_supr_al, setApellido_p_supr_al] = useState<string>('');
  const [apellido_m_supr_al, setApellido_m_supr_al] = useState<string>('');
  const [id_supr_al, setId_supr_al] = useState<number>(0);



  // Para los loading
  const [ loadingFaculties, setLoadingFaculties ] = useState<boolean>(true);
  const [ loadingGroups, setLoadingGroups ] = useState<boolean>(true);


  const handleChangeByPage = (by: number) => {
    setByPage(by);
  }

  useEffect(() => {
   setLoadingGet(true);
   getElementos(1,"")
  }, [byPage])
  
  

  const handleChangeSelect = (value:any) => {
    setSelectedOption(value); // actualizamos el estado con el valor seleccionado
    //console.log(value); // mostramos el valor seleccionado en la consola
  };

  const handleChangeSelect2 = (value:any) => {
    setSelectedOption2(value); // actualizamos el estado con el valor seleccionado
    console.log(value); // mostramos el valor seleccionado en la consola
  };

  //console.log('idRol:', idRol);


  // Aqui se realiza un listado de los elementos (segun que rol id se haya obtenido cordi de mrd)
  // Tambien segun el valor de si es sin matricula o con matricula xddddddd
  const getElementos = async(page: number, elementName: string)  =>{
    //setElementosDeliverable(undefined);
    setSelectedPage(page)
    try {

      // Para el caso de supervisores
      if (idRol === '29'){
       
          const response = await axiosClient().get(`rolusuarioxhorarios/listar_supervisores_sin_matricula/`, {params: {id_horario: idHorario, buscador: elementName, pagina: page, porPagina: byPage}});
          console.log('Solicitud Get DE SUPERVISOR SIN MATRICULA. Respuesta del servidor:', response.data);
          setElementosDeliverable(response.data ? response.data : []);
          setLoadingGet(false);

        
      } else {
        const response = await axiosClient().get(`rolusuarioxhorarios/listar_alumnos_sin_matricula/`, {params: {id_horario: idHorario, buscador: elementName, pagina: page, porPagina: byPage}});
        console.log('Solicitud Get DE ALUMNO SIN MATRICULA. Respuesta del servidor:', response.data);
        setElementosDeliverable(response.data ? response.data : []);
        setLoadingGet(false);


      }

     
     

    } catch (error) {
      setLoadingGet(false);
      console.error(error);
    }

  }



  useEffect(() => {
  }, [elementosDeliverable])


  useEffect(() => {
    const fetchData = async () => {
      try {
        // Aqui obtenemos la info del horario semestre
        const response_2 = await axiosClient().get(`horarios/${idHorario}/`);
        setNombreHorario(response_2.data.nombre);
        setNombreSemestre(response_2.data.cursoxsemestre_info.semestre_info.nombre);
        setNombreCurso(response_2.data.cursoxsemestre_info.curso_info.descripcion);

        if (idRol === '29') {
          setNombrePage('Supervisores');
          setNombreBuscado('Buscar supervisor');
        }

        if (idRol === '31') {
          setNombrePage('Alumnos');
          setNombreBuscado('Buscar alumnos');
        }
        setLoading(false);
      } catch (error) {
        // Manejar errores aquí si es necesario
        setLoading(false);
        console.error('Error al obtener datos:', error);
      }
    };
  
    fetchData();
    getElementos(1,"");
  }, [idRol]);
  

  // Funciones para manejar la tabla
  const handleSearchClick = () => {
    setElementoSearch("");
    setLoadingGet(true);
    getElementos(1, "");
  }

  const [alignment, setAlignment] = useState<string>('left');

  const handleAlignment = (
    event: ChangeEvent<{}>,
    newAlignment: string | null
  ) => {
    if (newAlignment !== null) {
      setAlignment(newAlignment);
      setSinMatricula(!sinMatricula);
    }
  };


  useEffect(() => {
    console.log("selectedIndex",selectedIndex);
  }, [selectedIndex]);


  // FUNCION PARA LA PAGINACION
  const handlePageChange = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    setLoadingGet(true);
    setSelectedPage(newPage);
    getElementos(newPage, elementoSearch);
  };


  // Para el panel
  const handleClosePanel = () => {
    //setSelectedIndex(-1);
    setOpenPanel(false)
  }


  // Matricula al alumno
  const matricularAlumno = async(idAlumno:number)=>{
    // Matriculamos al alumno 
    setLoadingGet(true);
    if (idRol === '31') {
      try {
        const requestBody = {
          horario: Number(idHorario),
          rolusuario: idAlumno
        };
        const response = await axiosClient().post(`rolusuarioxhorarios/matricular_alumno/`, requestBody);
        console.log("Response de matriculado alumno", response);
        // Recargar la página
        //window.location.reload();
        getElementos(1,"");
        toast.success("El alumno fue matriculado con éxito")
      } catch (error) {
        console.error(error);
        toast.error("Error al matricular al alumno")
        setLoadingGet(false);
      }
    }
  }

  // Matricula al supervisor


  // Para llenar el panel
  const handleListItemClick = async(
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    index: number,
    name: string,
    p_name: string,
    m_name: string,
    anulable: boolean,
    num_supervisados_aux: number
    ) => {
      setSelectedIndex(index);
      setSelectedName(name);
      setSelectedPName(p_name);
      setSelectedMName(m_name);
      setSelectedAnulable(anulable);
      setNewSectionName2(String(num_supervisados_aux));



      // If para los alumnos 
      if(idRol === '31'){
        var miObjeto2;
        // Aqui debemos listar la lista de supervisores
        try {
          const response = await axiosClient().get(`rolusuarioxhorarios/listar_todos_supervisores_de_horario/`,{params: {id_horario: idHorario}});
          console.log("Response de lista de supervisores", response.data);
          // Lo guardamos en el options
          const aux_options: { value: number; label: string }[] = response.data.map((item: Item) => ({
            value: item.id_rolusuario,
            label: item.nombre_completo
          }));

            setOptions(aux_options);
            console.log(aux_options);

        } catch (error) {
          console.error(error);
        } 

        // Info del usuarios
        try {
          const response = await axiosClient().get(`rolusuarios/obtener_grupo_y_supervisor/`,{params: {id_horario: idHorario, id_rolusuario: index}});
          console.log("Response de info del alumno", response.data);
          // Lo guardamos en el options2

          // Guardamos los datos del supervisor

            const miObjeto = {
              label: response.data.supervisor.nombre + ' ' + response.data.supervisor.apellido_p + ' ' + response.data.supervisor.apellido_m,
              value: response.data.supervisor.id_rolusuario
            };

            miObjeto2 = {
              label: response.data.grupo.nombre_grupo,
              value: response.data.grupo.id_grupo
            };
            
            setSelectedOption(miObjeto);
            setLoadingFaculties(false);

        } catch (error) {
          console.error(error);
        }
      }

      // Listamos los grupos para el horario
      try {
        const response = await axiosClient().get(`horarios/obtener_grupos/`,{params: {id_horario: idHorario}});
        console.log("Response de grupos del horario", response.data);

        const aux_options: { value: number; label: string }[] = response.data.map((item: Item2) => ({
          value: item.id_grupo,
          label: item.nombre_grupo
        }));

        setOptions2(aux_options);
        setSelectedOption2(miObjeto2);



        setLoadingGroups(false);

      } catch (error) {
        console.error(error);
      } 


    };


    // Para los dialog
    const handleCloseDialog = () => {
      setOpenDialog(false);
      //setNewSectionName('');
      setTimeout(() => {
      //  setEditId('');
      }, 500);
    }

    // Para el modal que añade supervisor
    const handleAddSupervisor = () => {
      // TODO: Create Service
      if (newSectionName.length === 0) {
        toast.warn("Debe ingresar un número válido de alumnos a supervisar");
        return;
      }
      
      const numericValue = Number(newSectionName);
      
      if (isNaN(numericValue)) {
        toast.warn("Debe ingresar un número válido de alumnos a supervisar");
        return;
      }
  
      saveSupervisor(newSectionName);
      setOpenDialog(false);
      setNewSectionName('');
    }

    const saveSupervisor = async(max_num_supervisados: string ) =>{  
      setLoadingGet(true);
      const requestBody = {
        horario: Number(idHorario),
        rolusuario: idSupervisor,
        max_num_supervisados: Number(max_num_supervisados)
      };

      try {
        const response = await axiosClient().post('rolusuarioxhorarios/matricular_supervisor/', requestBody);
        // La solicitud se completó con éxito, puedes manejar la respuesta aquí
        console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
        toast.success("El supervisor fue matriculado con éxito")
        getElementos(1,"");
      } catch (error) {
        console.error(error);
        toast.error("Error al matricular al supervisor")
        setLoadingGet(false);

      }
    }


    const handleCloseDialog2 = () => {
      setOpenDialog2(false);
      //setNewSectionName('');
      setTimeout(() => {
      //  setEditId('');
      }, 500);
    }


    // Para anular matricula (con ifs)
    const anularMatricula = async() =>{ 
      const requestBody = {
        horario: Number(idHorario),
        rolusuario: selectedIndex,
      };

      // Anular matricula de supervisor
      if(idRol === '29')
      {
        console.log("Entre aqui master")
          try {
            const response = await axiosClient().patch('rolusuarioxhorarios/anular_supervisor/', requestBody);
            // La solicitud se completó con éxito, puedes manejar la respuesta aquí
            console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
    
            window.location.reload();
          } catch (error) {
            console.error(error);
          }
      }
      else{
          try {
            const response = await axiosClient().patch('rolusuarioxhorarios/anular_alumno/', requestBody);
            // La solicitud se completó con éxito, puedes manejar la respuesta aquí
            console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
    
            window.location.reload();
          } catch (error) {
            console.error(error);
          }
      }

    }

    const handleCloseDialog3 = () => {
      setOpenDialog3(false);
      //setNewSectionName('');
      setTimeout(() => {
      //  setEditId('');
      }, 500);
    }


    // Para anular matricula (con ifs)
    const retirarCurso = async() =>{ 
      const requestBody = {
        horario: Number(idHorario),
        rolusuario: selectedIndex,
      };

          try {
            const response = await axiosClient().patch('rolusuarioxhorarios/retirar_alumno/', requestBody);
            // La solicitud se completó con éxito, puedes manejar la respuesta aquí
            console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
    
            window.location.reload();
          } catch (error) {
            console.error(error);
          }
    }

    // Para el handle que modifica la matricula del supervisor
        const handleModSupervisor = () => {
          // TODO: Create Service
          if (newSectionName2.length === 0) {
            toast.warn("Debe ingresar un número válido de alumnos a supervisar");
            return;
          }
          
          const numericValue = Number(newSectionName2);
          
          if (isNaN(numericValue)) {
            toast.warn("Debe ingresar un número válido de alumnos a supervisar");
            return;
          }
      
          
          saveSupervisor2(newSectionName2);
          setNewSectionName2('');
        }


        const saveSupervisor2 = async(max_num_supervisados: string ) =>{  
          const requestBody = {
            horario: Number(idHorario),
            rolusuario: idSupervisor,
            max_num_supervisados: Number(max_num_supervisados)
          };
    
          try {
            const response = await axiosClient().patch('rolusuarioxhorarios/editar_supervisor/', requestBody);
            // La solicitud se completó con éxito, puedes manejar la respuesta aquí
            console.log('Solicitud PATCH exitosa. Respuesta del servidor:', response.data);
    
            window.location.reload();
          } catch (error) {
            console.error(error);
          }
        }

        // Handle modifico alumno
        const handleModAlumno = async() => {
          const requestBody = {
            alumno: Number(selectedIndex),
            horario: Number(idHorario),
            grupo: Number(selectedOption2.value),
            supervisor: Number(selectedOption.value)
          };
          console.log("request ga", requestBody)

          try {
            const response = await axiosClient().patch('rolusuarioxhorarios/modificar_alumno/', requestBody);
            // La solicitud se completó con éxito, puedes manejar la respuesta aquí
            console.log('Solicitud PATCH exitosa. Respuesta del servidor:', response.data);
    
            window.location.reload();
          } catch (error) {
            console.error(error);
          }

        }


        const arrayButtons = [
          () => {
            const handleClick = () => {
              navigate(`/matricula/horarios/${idHorario}/roles/index`);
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
          },
          () => {
            const handleImportar = () => {
              if(idHorario !== undefined && idRol !==undefined){
                navigate(`/matricula/horarios/${idHorario}/roles/${idRol}/import`)
              }
            }
            return (
              <Button
                variant="contained"
                color="primary"
                sx={{
                  textTransform: 'capitalize'
                }}
                onClick={() => handleImportar()}
              >
                Importar usuarios a matricular
              </Button>
            )
          }
        ]
      

      


  return (
    <>
    {!loading ?
    <TabLayout title={nombrePage + " sin matricular"} subtitle={ nombreHorario + " - "  + nombreSemestre + " - " + nombreCurso}  buttons={ arrayButtons }>
      <Box>
   
      <Box sx={{ display: 'flex', mb: 2, gap: 2 }}>
          {/* AQUI SE BUSCA UN ELEMENTO */}
          <Box sx={{ width: '90%' }}>
          <TextField  
                    label={nombreBuscado} 
                    variant="outlined"
                    color="primary"
                    fullWidth
                    size="small"
                    placeholder="Buscar..."
                    value={elementoSearch} onChange={(e)=>{setElementoSearch(e.target.value)}}
          />
          </Box>
       
              <div style={{ 
            display: 'flex',
            flex: '5%',
            alignItems: 'center',
            justifyContent: 'center'}}>
            <Link 
            component="button"
            variant="body2"
            onClick={() => {handleSearchClick()}}>
              Limpiar
            </Link>
            </div>
            <div style={{ display: 'flex',flex: '5%',
            alignItems: 'center',
            justifyContent: 'center',
            }}>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'none',
                width: '2px',
              }}
              onClick={() => {setLoadingGet(true);getElementos(1, elementoSearch)}}
            >
              <Search size={'20px'}/>
            </Button>
            </div>
      </Box>

      <Box sx={{display:"flex", flexDirection:"column", height: '62%', width: '100%',}}>
            <Box sx={{ display:"flex", flexDirection:"row", width: '100%' }}>
                <Typography sx={{display: 'flex', justifyContent: 'flex-start', width:'15%', fontWeight: 'bold', paddingLeft: '2%'}}>
                  Código PUCP
                </Typography>

                <Typography sx={{display: 'flex', justifyContent: 'flex-start', width:'30%', fontWeight: 'bold'}}>
                  Nombre completo
                </Typography>

                {sinMatricula === false && idRol === '29' ? (
                <Typography sx={{display: 'flex', justifyContent: 'flex-start',width:'15%', marginLeft: '0%', fontWeight: 'bold'}}>
                  Supervisados
                </Typography>
                ): <></> }
                {
                <Typography sx={{display: 'flex', justifyContent: 'flex-end', width:'75%', fontWeight: 'bold', paddingRight: '3%'}}>
                  
                </Typography>}
            </Box>   
            {/***AQUI YA VAN LAS FILAS */}
            {!loadingGet? (
              elementosDeliverable?.results.length !== 0 ? (
                <>
                  <Box sx={{display:"flex", justifyContent: 'flex-start', height: '100%', width: '100%'}}>

                  <List disablePadding={false} sx={{ width: '100%' }}>
                    {elementosDeliverable?.results.map((elemento) => {
                        return(
                          <Paper elevation={2} sx={{ 
                            backgroundColor: 'transparent', 
                            //borderRadius: '10px',
                           //  height: '100%'
                        }}>
                        <ListItem
                            //onClick={(event) => handleListItemClick(event, entregable.id_entregable_alumno, entregable.nombre, entregable.apellido_p, entregable.apellido_m, entregable.estado, entregable.nota_final, entregable.puntaje_max, entregable.es_form)}
                            //selected={selectedIndex === entregable.id_entregable_alumno}
                            disableGutters={false}
                            divider={false}
                            sx={{
                              width: '100%',
                              marginBottom: '5px',
                              paddingLeft: 0,
                              paddingRight: 0,
                              borderRadius: 2,
                              // height: '50%'
                          }}
                          >

                            <Box
                              sx={{
                              display:"flex", 
                              flexDirection:"row",
                              width: '100%',
                              alignItems: 'center',
                              marginTop: '2px',
                              marginBottom: '2px',
                              }}>
                            
                              {/*AQUI VA EL PRIMER CAMPO DE LA TABLA*/}
                                <Typography sx={{display: 'flex', justifyContent: 'flex-start', width:'15%', paddingLeft: '2%'}}>
                                {elemento.codigoPUCP}
                                </Typography>
                              
                              {/*AQUI VA EL SEGUNDO CAMPO (NOMBRE COMPLETO) */}

                                  {idRol === '29' ? (
                                             <>
                                    
                                             <Typography sx={{display: 'flex', justifyContent: 'flex-start',width:'30%', marginLeft: '0%'}}>
                                               {elemento.nombre} {elemento.apellido_m} {elemento.apellido_p}
                                             </Typography>
                                             <Box sx={{display: 'flex', justifyContent: 'flex-end', width:'75%',paddingRight: '1.5%'}} >
                                               <Button variant="contained" color="primary" onClick={() => {setIdSupervisor(elemento.id_rolusuario);setOpenDialog(true)}} >
                                               Matricular
                                               </Button>
                                             </Box>
                                             </>
                                
                                  ): idRol === '31' ? (
                                    <>  
                                    <Typography sx={{display: 'flex', justifyContent: 'flex-start',width:'30%', marginLeft: '0%'}}>
                                      {elemento.nombre} {elemento.apellido_m} {elemento.apellido_p}
                                    </Typography>
                                    <Box sx={{display: 'flex', justifyContent: 'flex-end', width:'75%',paddingRight: '1.5%'}} >
                                      <Button variant="contained" color="primary"  onClick={()=>{matricularAlumno(elemento.id_rolusuario);}} >
                                      Matricular
                                      </Button>
                                    </Box>
                                    </>
                                 
                                
                                  ):(
                                    <p></p>
                                  )}
                            </Box>
                          </ListItem>
                        </Paper>
                        )                        
                      })}
                  </List>

                    </Box>  
                    <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />       
      <Box sx={{width: '100%',height: '15%', display: 'flex', justifyContent: 'center', alignSelf: 'end', marginBottom: '2%' }}>
          <Pagination
            count={ elementosDeliverable ?  Math.floor((elementosDeliverable.count/byPage)+1) : 0 }
            page={selectedPage}
            onChange={handlePageChange}
            showFirstButton
            showLastButton
          />
      </Box> 
                </>
              ) : <><Box sx={{width: '100%', my: '2%', display: 'flex', justifyContent: 'center'}}>NO HAY DATOS</Box></>
              ) : <Box sx={{width: '100%', my: '2%', display: 'flex', justifyContent: 'center'}}><CircularProgress /></Box>
              }
      </Box>        
     
      </Box> 
      </TabLayout>  :  <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
    }






      {/*BARRA LATERAL DERECHA */}
      <Box
        sx={{ ...panelStyles.panel, ...(openPanel && panelStyles.panelOpen),}}
        display="flex"
        flexDirection="column"
      >
        <Box sx={{ width: '10%', mt: -0.5, mr: -0.5 }}>
          <IconButton onClick={handleClosePanel}>
            <FaTimes />
          </IconButton>
        </Box>
        <Box sx={{px: '5%', height: '100%', display: 'grid'}}>
          <Box sx={{width: '100%',display: 'flex', flexDirection:'column', }}>
          
            {/**Nombre del elemento */}
            <Box sx={{width: '100%', display: 'flex', flexDirection:'row'}}>
                    <Typography component="h1" variant="h5" sx={{width: '50%', display: 'flex', justifyContent:'left', paddingLeft:'0%', paddingTop: '3%'}}>
                    {selectedName} {selectedPName} {selectedMName}
                  </Typography>
            </Box>

            <Box sx={{paddingLeft: 4, paddingBottom: 3}}>
              <Typography sx={{
                            border: 2, 
                            borderRadius: 1, 
                            display: 'flex', 
                            justifyContent: 'center', 
                            alignContent: 'center',
                            width: '35%',
                            color: '#0A819B',
                            fontWeight: 'bold',
                            fontSize: 13,
              }}>
                MATRICULADO
              </Typography>   
            </Box>

            {/*AQUI MOSTRAMOS LOS BOTONES SEGUN EL TIPO DE USUARIO SUPERVISOR O ALUMNO*/}
            {/*IF DE ALUMNOS*/}
            {idRol === '31' ? (
              <>
              <Typography
                sx={{
                color: "var(--text-secondary, rgba(0, 0, 0, 2.60))",
                fontSize: "14px",
                fontWeight: "400",
              }}
                          >
              Grupo
              </Typography>
              <Box sx={{ height: '1%' }}></Box>


              <Select 
                placeholder='Seleccione el grupo'
                options= {options2}
                value={selectedOption2}
                onChange={handleChangeSelect2}
                isLoading={loadingGroups}
              />

              <Box sx={{ height: '5%' }}></Box>

              <Typography
                sx={{
                color: "var(--text-secondary, rgba(0, 0, 0, 2.60))",
                fontSize: "14px",
                fontWeight: "400",
              }}
                          >
              Supervisor
              </Typography>
                {/*Enseñame a hacer un select para grupos*/}              
                {/*Enseñame a hacer un select*/}

                <Box sx={{ height: '1%' }}></Box>
                <Select 
                  placeholder='Seleccione un supervisor'
                  options= {options}
                  value={selectedOption}
                  onChange={handleChangeSelect}
                  isLoading={loadingFaculties}
                />
                <Box sx={{ height: '5%' }}></Box>


                <Button variant="outlined" sx={{width: '100%'}} onClick={()=>{setOpenDialog3(true);handleClosePanel();}}>
                  Retirar del curso
                </Button>
                {selectedAnulable === true ? (
                  <>
                  <Box sx={{ height: '5%' }}></Box>
                  <Button variant="outlined" sx={{ width: '100%', color: 'error.main', borderColor: 'error.main' }} onClick={()=>{setOpenDialog2(true);handleClosePanel();}}>
                    Anular matricula
                  </Button>
                  </>
                  ):(
                      <p></p>
                  )}

                <Box sx={{ my: '15%' }} />
                  <Button variant="contained" color="primary" sx={{ marginLeft: '64%' }} onClick={() => {handleModAlumno();}}>
                    GUARDAR
                  </Button>
              </>
            ):(
              <>
                {/*Supervisor*/}
                {/*Ponemos el textfield con la data*/}
                <TextField
                  label={'Supervisados'}
                  onChange={(e: any) => setNewSectionName2(e.target?.value)}
                  variant="outlined"
                  color="primary"
                  fullWidth
                  size="small"
                  value={newSectionName2}
                  autoFocus
                  autoComplete="off"
                />

                {selectedAnulable === true ? (
                  <>
                  <Box sx={{ my: '3%' }} />
                  <Button variant="outlined" sx={{ width: '100%', color: 'error.main', borderColor: 'error.main' }} onClick={()=>{setOpenDialog2(true);handleClosePanel();}} >
                    Anular matricula
                  </Button>
                  </>
                ):(
                    <p></p>
                )}
                <Box sx={{ my: '38%' }} />
                <Button variant="contained" color="primary" sx={{ marginLeft: '64%' }} onClick={() => {handleModSupervisor();}}>
                  GUARDAR
                </Button>

              </>
            )}



          </Box>
        </Box>

      </Box>

      {/**MODAL PARA */}
         {/**Se tiene el primer dialogo de realizar la matricula */}
         <Dialog
          open={openDialog} 
          onClose={handleCloseDialog}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {'Supervisados'}
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{ m: 1, width: '30rem' }}
            >
              <TextField
                label={'Número de alumnos supervisados (requerido)'}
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
              onClick={() => {handleAddSupervisor();}}
            >
              Matricular
            </Button>
          </DialogActions>
        </Dialog>
    
      {/**Se tiene el segundo dialogo para anular matricula */}
          <Dialog
          open={openDialog2} 
          onClose={handleCloseDialog2}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {'Anular matricula'}
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{ m: 1, width: '30rem' }}
            >
              {idRol === '31' ? (
                <p>¿Esta seguro que desea anular la matricula del alumno: {selectedName} {selectedPName} {selectedMName}?</p>
              ):(
                <p>¿Esta seguro que desea anular la matricula del supervisor: {selectedName} {selectedPName} {selectedMName}?</p>
              )}
              
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={handleCloseDialog2}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }} 
              onClick={() => {anularMatricula();}}
            >
              Continuar
            </Button>
          </DialogActions>
        </Dialog>

      {/**Se tiene el tercer dialogo para el retiro del curso */}
      <Dialog
          open={openDialog3} 
          onClose={handleCloseDialog3}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {'Retirar del curso'}
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{ m: 1, width: '30rem' }}
            >
                ¿Esta seguro que desea retirar del curso al alumno: {selectedName} {selectedPName} {selectedMName}?         
            </Box>
          </DialogContent>
          <DialogActions>
            <Button 
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={handleCloseDialog3}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }} 
              onClick={() => {retirarCurso();}}
            >
              Continuar
            </Button>
          </DialogActions>
        </Dialog>

    </>
  );
};



