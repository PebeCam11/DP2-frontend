import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Box, Grid, CircularProgress, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Menu, MenuItem, Icon, ButtonBase } from "@mui/material";
import { Navigate, useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import { Paper, Typography } from '@mui/material';
import backgroundImage from './components/curso_fondo.jpeg';
import { axiosClient } from "../../services/axiosClient";

import { courseStyle } from "../../styles/courseStyle";
import IconButton from '@mui/material/IconButton';
import { FaFolder, FaPen, FaSortNumericDown, FaTrash} from "react-icons/fa";
import { FileText } from "react-bootstrap-icons";

import { Card, CardContent, } from '@mui/material';


// Para el dispatch
import { useDispatch } from 'react-redux'
import { changeLoading } from "../../context/slices/interfaceSlice";

interface IEntregable {
  id: number;
  titulo: string;  // Estás usando `titulo` en el objeto, no `nombre`.
  es_formulario: boolean;
  seccion_horario: number;
  editable: boolean;
}

interface ISection {
  id: number;
  testId: string;
  nombre: string;
  entregables: IEntregable[];
}


export const CourseSectionsViewDeliverablesTab = () => {
  // Obtenemos el id_curso
  let { id_curso } = useParams();  
  const navigate = useNavigate();
  const dispatch = useDispatch();


  console.log("id_curso", id_curso);

  // Variables de informacion del curso
  var [nombre_curso, setNombre_curso] = useState<string>('');
  var [codigo_curso, setCodigo_curso] = useState<string>('');
  var [color, setColor] = useState<string>('');


  //Para el tema del perfil
  const { roleName } = useSelector((state: any) => state.user);

  // Para las secciones
  const [sections, setSections] = useState<ISection[]>([]);

  // Arreglo auxiliar para las variables
  let secciones_aux_arr: ISection[] = [];

  // Para las proximas entregas
  const [proxEntr, setProxEntr] = useState<IEntregable[]>([]);
  
  // Arreglo auxiliar para las variables de proximos entregables
  let entregasprox_aux_arr: IEntregable[] = [];

  var ancho = 0;

  // Para el tema del cargado
  const [loadingDeliverable, setLoadingDeliverable] = useState<boolean>(true);



  const getSections = async() =>{
    console.log("Rol del usuario actual", roleName);
    try {
      if (roleName === "Alumno") {
        ancho = 10;
        setLoadingDeliverable(true);
        // AHORA AQUI OBTENEMOS LA INFORMACION DEL CURSO
        const response_2:any = await axiosClient().get(`seccion_horario/secciones_con_entregables/?id_horario=${id_curso}`);
        const response = await axiosClient().get(`entregable_alumnos/listar_proximas_entregas/?id_horario=${id_curso}`);
        //console.log("data 2", response_2.data.curso.curso_info);
        console.log("response_2 alumno",response_2);
        //Obtenemos la informacion del curso para el alumno
        setCodigo_curso(response_2.data.curso.curso_info.codigo);
        setNombre_curso(response_2.data.curso.curso_info.nombre);
        //setColor(response_2.data.curso.horario_info.color);

        //Ahora debemos jalar las secciones
        const secciones_aux = response_2.data.secciones;
        //console.log("secciones_aux",secciones_aux);

        //Bucle para obtener la info de las secciones
        for (let i = 0; i < secciones_aux.length; i++) {
          //console.log("Bloque", secciones_aux[i]);
          let id_seccion = secciones_aux[i].id_seccion_horario;
          let nombre_seccion_aux = secciones_aux[i].nombre_seccion;

          // Filtramos los entregables basados en el id de la sección
          const entregablesFiltrados = secciones_aux[i].entregables;

          // Aqui debemos obtener unicamente los entregables que tienen 


          //console.log("entregablesFiltrados",entregablesFiltrados);

          // Mapeo de entregables para adaptarse a la interfaz IEntregable.
          const entregables_aux: IEntregable[] = entregablesFiltrados.map((entregable: any) => ({
            id: entregable.id_entregable,
            titulo: entregable.titulo,
            es_formulario: entregable.es_formulario,
            seccion_horario: 0,
            editable: false,
          }));


          let section_aux: ISection = {
            id: id_seccion,
            testId: "a",  // Esto parece ser un valor constante, considera actualizarlo si tiene que cambiar.
            nombre: nombre_seccion_aux,
            entregables: entregables_aux
          }

          secciones_aux_arr.push(section_aux); 
        }

          setSections(secciones_aux_arr);

        //AQUI LLAMAMOS PARA OBTENER LA INFO DEL ULTIMO ENTREGABLE QUE DEBE PRESENTAR EL ALUMNO
        try {
          // La solicitud se completó con éxito, puedes manejar la respuesta aquí
          console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
        
          //Ahora debemos extraer las proximas secciones
          const entrprox_aux = response.data;

           //Bucle para obtener la info de las secciones
          for (let i = 0; i < entrprox_aux.length; i++) {
            const bloque = entrprox_aux[i];
            console.log("bloque",bloque);

            const entregables_aux: IEntregable={
              id: bloque.id_entregable_alumno,
              titulo: bloque.titulo,
              es_formulario: bloque.es_form,
              seccion_horario: 0,
              editable: false,
            };

            entregasprox_aux_arr.push(entregables_aux); 
          }
          setProxEntr(entregasprox_aux_arr);
          //dispatch(changeLoading({ loading: false }));
          setLoadingDeliverable(false);
        } catch (error) {
          console.error(error);
        }

        
      }else if ( roleName === "Supervisor"){
        ancho = 12;
        console.log("roleName",roleName);
        //dispatch(changeLoading({ loading: true }));
        setLoadingDeliverable(true);
      // AHORA AQUI OBTENEMOS LA INFORMACION DEL CURSO PARA EL SUPERVISOR
      const response_2 = await axiosClient().get(`seccion_horario/entregables_generales/?id_horario=${id_curso}`);
      console.log("data crj mrd cordi de shit", response_2);
      
      //horarios/obtener_datos_coordinador/${id_horario}
      setNombre_curso(response_2.data.curso.curso_info.descripcion);
      setCodigo_curso(response_2.data.curso.curso_info.codigo);
      //setColor(response_2.data.curso.horario_info.color);

      // Bucle para poder jalar todas las secciones
      const secciones_aux = response_2.data.secciones;
      console.log("a",secciones_aux);

      for (let i = 0; i < secciones_aux.length; i++) {
        console.log("Bloque", secciones_aux[i]);
        let id_seccion = secciones_aux[i].id_seccion_horario;
        let nombre_seccion_aux = secciones_aux[i].nombre_seccion;
        //console.log("nombre_seccion_aux",nombre_seccion_aux);

        // Filtramos los entregables basados en el id de la sección
        const entregablesFiltrados = secciones_aux[i].entregables;
        //console.log("entregablesFiltrados",entregablesFiltrados);

        // Mapeo de entregables para adaptarse a la interfaz IEntregable.
        const entregables_aux: IEntregable[] = entregablesFiltrados.map((entregable: any) => ({
          id: entregable.id_entregable,
          titulo: entregable.titulo,
          es_formulario: entregable.es_formulario,
          seccion_horario: entregable.seccion_horario,
          editable: entregable.editable,
      }));

      let section_aux: ISection = {
        id: id_seccion,
        testId: "a",  // Esto parece ser un valor constante, considera actualizarlo si tiene que cambiar.
        nombre: nombre_seccion_aux,
        entregables: entregables_aux
      }

      secciones_aux_arr.push(section_aux); 
        
      }

      setSections(secciones_aux_arr);
      }
      setLoadingDeliverable(false);
      //dispatch(changeLoading({ loading: false }));
    } catch (error) {
      console.error(error);
    }
  }


  //Listamos las secciones
  useEffect(() => {
    getSections();
  }, []);


  const handleClick = async(idEntregable:number)  => {
    if (roleName === "Alumno") {
      console.log("BUG");
    //ESTA ES PARA SUPERVISOR 
    //LLamamos al api que devuelve el identregable alumno
    try {
     const response_7 = await axiosClient().get(`entregable_alumnos/obtener_entregable_alumno/?id_horario=${id_curso}&id_entregable=${idEntregable}`);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      console.log('Solicitud POST exitosa. Respuesta del servidor:', response_7.data.id_entregable_alumno);
     var id_entregable_alumno_aux = response_7.data.id_entregable_alumno;
    //Aqui realizamos la redireccion a el entregable segun sea el caso
    navigate(`/cursos/${id_curso}/entregable/${id_entregable_alumno_aux}/assign/instrucciones`);
    } catch (error) {
      console.error(error);
    }

  }else if(roleName === "Supervisor"){
    ///assign/instrucciones
    console.log("Redirige aqui");
    navigate(`/cursos/${id_curso}/entregable/${idEntregable}/view/instrucciones`);
  }
   
  };

  const handleClickProx = (idEntregable:number) => {
    //Aqui realizamos la redireccion a el entregable segun sea el caso (Alumno)
    navigate(`/cursos/${id_curso}/entregable/${idEntregable}/assign/instrucciones`);
  };


  return (  
  <>
  {!loadingDeliverable ? (
    <Box>
      <Grid container spacing={2} sx={{ margin: '0 auto', maxWidth: '95%' }}>
        <Grid item xs={12}> {/* Esta fila contendrá el componente visual que proporcionaste */}
              <Paper
                elevation={3}
                sx={{
                  background: "#1B4993",
                  backgroundSize: 'cover',
                  padding: 2,
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                  }}
                >
                  <Typography sx={{ color: 'white' }} variant="h4">
                    {nombre_curso}
                  </Typography>
                  <Typography sx={{ color: 'white' }} variant="h4">
                    {codigo_curso}
                  </Typography>
                </Box>
              </Paper>
        </Grid>

    { roleName === "Alumno" ? (
        <Grid item xs={2}>
          <Card 
              variant="outlined" 
              style={{ 
                  padding: '10px 20px',  // Ajusta según lo necesario
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center',
              }}
          >
            <Typography variant="h6" component="div" align="center" style={{ fontWeight: 'bold' }}>
                Próximas Entregas
            </Typography>

            {proxEntr.map(({ id, titulo, es_formulario }, index) => (
    <ButtonBase key={id} onClick={
      () => handleClickProx(id)
    }>
        <Box 
            border={1} 
            borderColor="grey.300" 
            borderRadius={4} 
            p={2} 
            mb={2}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
            <Typography variant="subtitle2" component="div" style={{ marginBottom: '10px' }}> {/* Cambiado a subtitle2 y añadido marginBottom */}
                {titulo}
            </Typography>
            <div
                style={{
                    ...courseStyle.iconCourseInstruct,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: '0px'
                }}
            >
                {
                    es_formulario
                    ? <FileText fontSize="20px" color="white" />
                    : <FaFolder fontSize="20px" color="white" />
                }
            </div>
        </Box>
    </ButtonBase>
))}



          </Card>
      </Grid>
) : null }

{ roleName === "Alumno" ? (
    <Grid item xs={10}>
    {sections.map(({ id, nombre, entregables }, index) => (
      <Box
          sx={{
              display: 'flex',
              flexDirection: 'column', // Esto es importante para que los componentes internos se alineen verticalmente
              padding: '0.5rem 1rem',
          }}
          key={id} 
      >
      <Box
      sx={{
          position: 'relative', // Necesario para posicionar correctamente el pseudo-elemento
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 1rem',
          width: '100%',
          "&::after": {
              content: '""', // Contenido vacío necesario para que el pseudo-elemento se muestre
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '98.5%',
              height: '5%', // Este es el "grosor" del borde en porcentaje. Puedes ajustarlo como quieras.
              backgroundColor: '#6365D9', // El color del "borde"
          }
      }}
  >
              <Box
                  sx={{
                      display: 'flex',
                      alignItems: 'center',
                      flexGrow: 1,
                  }}
              >
                  <Typography variant="h5">{nombre}</Typography>
              </Box>

              <Box>

              </Box>
          </Box>

          { /*** Aquí se listan los entregables ***/ }
          <Box
              sx={{
                  marginTop: 1,
                  width: '100%',
                  paddingLeft: 2 // Añade un pequeño padding para indentar los entregables
              }}
          >
              {entregables.map((entregable) => (
                <Box
                key={entregable.id}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0', 
                    borderBottom: '1px solid #ccc',
                    cursor: 'pointer',
                    transition: 'all 0.2s', // Hace que los cambios se apliquen de manera gradual
                    ':hover': {
                      backgroundColor: '#f5f5f5', // Un color de fondo más claro para el efecto hover
                      transform: 'translate(2px, 2px)', // Mueve ligeramente el contenido
                      boxShadow: 'inset 0px 0px 5px rgba(0, 0, 0, 0.2)' // Añade un sombreado interno para efecto de presión
                    },
                }}
                onClick={() => handleClick(entregable.id)}
            >
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {/* Icono del entregable basado en es_formulario */}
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
                                  entregable.es_formulario 
                                  ? <FileText fontSize="20px" color="white" />  // Asume que FormIcon es el ícono para formularios
                                  : <FaFolder fontSize="20px" color="white" />
                              }
                          </div>

                          {/* Título del entregable */}
                          <Typography variant="h6">{entregable.titulo}</Typography>
                      </Box>


                  </Box>
              ))}
                          </Box>
                      </Box>
                  ))}
            </Grid>
) : null }

{ roleName === "Supervisor" ? (
    <Grid item xs={12}>
    {sections.map(({ id, nombre, entregables }, index) => (
      <Box
          sx={{
              display: 'flex',
              flexDirection: 'column', // Esto es importante para que los componentes internos se alineen verticalmente
              padding: '0.5rem 1rem',
          }}
          key={id} 
      >
      <Box
      sx={{
          position: 'relative', // Necesario para posicionar correctamente el pseudo-elemento
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 1rem',
          width: '100%',
          "&::after": {
              content: '""', // Contenido vacío necesario para que el pseudo-elemento se muestre
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '98.5%',
              height: '5%', // Este es el "grosor" del borde en porcentaje. Puedes ajustarlo como quieras.
              backgroundColor: '#6365D9', // El color del "borde"
          }
      }}
  >
              <Box
                  sx={{
                      display: 'flex',
                      alignItems: 'center',
                      flexGrow: 1,
                  }}
              >
                  <Typography variant="h5">{nombre}</Typography>
              </Box>

              <Box>

              </Box>
          </Box>

          { /*** Aquí se listan los entregables ***/ }
          <Box
              sx={{
                  marginTop: 1,
                  width: '100%',
                  paddingLeft: 2 // Añade un pequeño padding para indentar los entregables
              }}
          >
              {entregables.map((entregable) => (
                <Box
                key={entregable.id}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0', 
                    borderBottom: '1px solid #ccc',
                    cursor: 'pointer',
                    transition: 'all 0.2s', // Hace que los cambios se apliquen de manera gradual
                    ':hover': {
                      backgroundColor: '#f5f5f5', // Un color de fondo más claro para el efecto hover
                      transform: 'translate(2px, 2px)', // Mueve ligeramente el contenido
                      boxShadow: 'inset 0px 0px 5px rgba(0, 0, 0, 0.2)' // Añade un sombreado interno para efecto de presión
                    },
                }}
                onClick={() => handleClick(entregable.id)}
            >
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {/* Icono del entregable basado en es_formulario */}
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
                                  entregable.es_formulario 
                                  ? <FileText fontSize="20px" color="white" />  // Asume que FormIcon es el ícono para formularios
                                  : <FaFolder fontSize="20px" color="white" />
                              }
                          </div>

                          {/* Título del entregable */}
                          <Typography variant="h6">{entregable.titulo}</Typography>
                      </Box>


                  </Box>
              ))}
                          </Box>
                      </Box>
                  ))}
            </Grid>
) : null }





      </Grid>
    </Box>
    ) : (
        <Box
          sx={{ display: "flex", justifyContent: "center", marginTop: "100px" }}
        >
          <CircularProgress />
        </Box>
      )}
    </>
  )
}