import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Box, Grid, CircularProgress, Button, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Menu, MenuItem, Icon} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
// Importaciones para las cards
import { Paper, Typography } from '@mui/material';
import backgroundImage from './components/curso_fondo.jpeg';
import { toast } from "react-toastify";
import { v4 as uuid } from "uuid";
import { axiosClient } from "../../services/axiosClient";
import IconButton from '@mui/material/IconButton';
import { FaFolder, FaPen, FaSortNumericDown, FaTrash} from "react-icons/fa";
import { FaPlus } from 'react-icons/fa';
import { FileText } from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";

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


export const CourseSectionsEditDeliverablesTab = () => {
  let { id_curso } = useParams();  
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Variables de informacion del curso
  var [nombre_curso, setNombre_curso] = useState<string>('');
  var [codigo_curso, setCodigo_curso] = useState<string>('');
  var [color, setColor] = useState<string>('');

  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [openDialog2, setOpenDialog2] = useState<boolean>(false);
  const [openDialog3, setOpenDialog3] = useState<boolean>(false);
  const [openDialog4, setOpenDialog4] = useState<boolean>(false);

  const [newSectionName, setNewSectionName] = useState<string>('');
  const [sections, setSections] = useState<ISection[]>([]);
  const [editId, setEditId] = useState<string>('');

  // Id para cambiar las secciones
  const [editIdSection, setEditIdSection] = useState<number>(0);
  const [editErase, setEditErase] = useState<number>(0);
  // Id para la redireccion de entregables
  const [editTipo, setEditTipo] = useState<boolean>(false);
  const [saveId, setsaveId] = useState<number>(0)

  // Id para la eliminacion de entregables
  const [idEntrega, setidEntrega] = useState<number>(0);


  // Para el boton de crear los tipos de entregables
  const [anchorEl, setAnchorEl] = useState(null);

  // Arreglo auxiliar para las variables
  let secciones_aux_arr: ISection[] = [];

  // Para el tema del cargado
  const [loadingDeliverable, setLoadingDeliverable] = useState<boolean>(true);


  const getSections = async() =>{

    try {
      console.log("AQUI ESTAMOS MI GENTE")
      setLoadingDeliverable(true);
      //dispatch(changeLoading({ loading: true }));
      // AHORA AQUI OBTENEMOS LA INFORMACION DEL CURSO
      const response_2 = await axiosClient().get(`seccion_horario/mis_entregables/?id_horario=${id_curso}`);
      console.log("data", response_2.data);
      

      // Obtenemos nombre y codigo del curso
      setNombre_curso(response_2.data.curso.curso_info.nombre);
      setCodigo_curso(response_2.data.curso.curso_info.codigo);
      setColor(response_2.data.horarioData.color)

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
      //dispatch(changeLoading({ loading: false }));
      setLoadingDeliverable(false);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    getSections();
  }, []);

  useEffect(() =>{
    console.log("Cambio de id", editIdSection);
  }, [editIdSection]);

  useEffect(() =>{
    console.log("Cambio de id entregable borrar", idEntrega);
  }, [idEntrega]);


  const handleClick = (event: any, id_aux:number) => {
    setAnchorEl(event.currentTarget);
    setEditIdSection(id_aux);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };



  const saveSection = async(newSectionName: string ) =>{
    var requestBody = {
      nombre_seccion: newSectionName,
      nro_orden: 4,
      fecha_creacion: "2023-10-07T00:23:02.636Z",
      horario: id_curso
    };

    try {
      dispatch(changeLoading({ loading: true }));
      const response = await axiosClient().post('seccion_horario/', requestBody);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      console.log('Solicitud POST exitosa. Respuesta del servidor:', response.data);
      dispatch(changeLoading({ loading: false }));
      window.location.reload();
    } catch (error) {
      console.error(error);
    }
  }

  // CARD PARA CREAR UNA SECCION
  const handleAddSection = () => {
    // TODO: Create Service
    if (newSectionName.length == 0) {
      toast.warn("Debe ingresar un nombre para la sección");
      return;
    }
    let newSection: ISection = {
      id: 1,
      testId: uuid(),
      nombre: newSectionName,
      entregables: []
    }
    let newSections = [ ...sections, newSection ];

    saveSection(newSectionName);
    setOpenDialog(false);
    setNewSectionName('');
  }

  const handleEditSection = () => {
    setOpenDialog(false);
    editarSection(newSectionName);
    // TODO: Edit Service
    setNewSectionName('');
    setTimeout(() => {
      setEditId('');
    }, 500);
  }

  // Para EDITAR una seccion
  const editarSection = async(newSectionName:string) =>{
    //newSectionName
    var requestBody = {
      nombre_seccion: newSectionName,
    };
    
    try {
      dispatch(changeLoading({ loading: true }));
      const response_3 = await axiosClient().patch(`/seccion_horario/${editIdSection}/`, requestBody);
      console.log("Response del edit", response_3.data);
      console.log("aa", newSectionName);
      dispatch(changeLoading({ loading: false }));
      window.location.reload();
    } catch (error) {
      console.error(error);
    }
  }

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setNewSectionName('');
    setTimeout(() => {
      setEditId('');
    }, 500);
  }


  // SECCION PARA CREAR UN ENTREGABLE  
  const handleAddEntregable = () => {
    // TODO: Create Service
    if (newSectionName.length == 0) {
      toast.warn("Debe ingresar un nombre para el entregable");
      return;
    }
    let newSection: ISection = {
      id: 1,
      testId: uuid(),
      nombre: newSectionName,
      entregables: []
    }

    console.log("Asi llego el id",editIdSection);
    //saveSection(newSectionName);
    saveEntregable(newSectionName, editTipo);
    setOpenDialog2(false);
    setNewSectionName('');
  }


  const handleCloseDialog2 = () => {
    setOpenDialog2(false);
    setNewSectionName('');
    setTimeout(() => {
      setEditId('');
    }, 500);
  }

  const saveEntregable = async(newSectionName:string , tipo:boolean) =>{
    var requestBody = {
      titulo: newSectionName,
      es_formulario: tipo,
      seccion_horario: editIdSection
    };

    try {
      dispatch(changeLoading({ loading: true }));
      const response = await axiosClient().post('/entregables/', requestBody);
      // La solicitud se completó con éxito, puedes manejar la respuesta aquí
      console.log('Solicitud POST exitosa. Respuesta del servidor que creo un entregable:', response.data);
      let id_entregable = response.data.id_entregable;
      dispatch(changeLoading({ loading: false }));
      navigate(`/cursos/${id_curso}/entregable/${id_entregable}/edit/configuracion`);
    } catch (error) {
      console.error(error);
    }
  }


  //// PARA ELIMINAR UNA SECCION
  const handleCloseDialog3 = () => {
    setOpenDialog3(false);
    setNewSectionName('');
    setTimeout(() => {
      setEditId('');
    }, 500);
  }

    // CARD PARA ELIMINAR UNA SECCION
    const handleErase3 = () => {

      eraseSection();
      setOpenDialog3(false);
      setNewSectionName('');
    }

    const eraseSection = async() =>{
      try {
        dispatch(changeLoading({ loading: true }));
        const response_3 = await axiosClient().delete(`/seccion_horario/${editErase}/`);
        console.log("Response 3 de mrd", response_3.data);
        dispatch(changeLoading({ loading: false }));
        window.location.reload();
      } catch (error) {
        console.error(error);
      }
    }


    // Para los navigate
    const handleNavigate = (id:number) => {
      // Nos vamos a la siguiente pestaña
      navigate(`/cursos/${id_curso}/entregable/${id}/edit/configuracion`);
    }


      //// PARA ELIMINAR UNA ENTREGABLE
  const handleCloseDialog4 = () => {
    setOpenDialog4(false);
    setNewSectionName('');
    setTimeout(() => {
      setEditId('');
    }, 500);
  }


      // CARD PARA BORAR UN ENTREGABLE
      const handleErase4 = () => {

        eraseEntregable();
        setOpenDialog4(false);
        setNewSectionName('');
      }

      const eraseEntregable = async() =>{
        try {
          dispatch(changeLoading({ loading: true }));
          const response_4 = await axiosClient().delete(`entregables/${idEntrega}/`);
          console.log("Response 4 de mrd", response_4.data);
          ///entregables/${id_entregable}
          dispatch(changeLoading({ loading: false }));
          window.location.reload();
        } catch (error) {
          console.error(error);
        }
      }

      const handleClickRedirectInstrucciones = (id:number) => {
        navigate(`/cursos/${id_curso}/entregable/${id}/view/instrucciones`);
      }


  return (

    <>
    {!loadingDeliverable ? (
    <Box>
    <Grid container spacing={1} sx={{ margin: '0 auto', maxWidth: '96%' }}>
        {/* ... (parte superior con el nombre y código del curso) ... */}
        
        <Grid item xs={12}> {/* Esta fila contendrá el componente visual que proporcionaste */}
              <Paper
                elevation={3}
                sx={{
                  background: color,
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

        <Grid item xs={1.5}>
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
        </Grid>

        <Grid item xs={10.5}>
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
                    <IconButton color="primary" sx={{ marginLeft: 1 }} onClick={() => { setEditId(nombre); setEditIdSection(id); setOpenDialog(true); setNewSectionName(nombre); }}>
                        <FaPen />
                    </IconButton>

                    {entregables.length > 0? (
                      <p></p>
                    ):(   
                      <IconButton color="error" sx={{ marginLeft: 1 }} onClick={() => { setEditErase(id); setOpenDialog3(true) }}>
                        <FaTrash />
                      </IconButton>
                    )}
                                    
                </Box>

                <Box>
                    <Button 
                        variant="outlined" 
                        startIcon={<FaPlus />} 
                        onClick={(e: any) =>{handleClick(e, id);}}
                    >
                        Nuevo entregable
                    </Button>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                    >
                        <MenuItem onClick={() => { setOpenDialog2(true); setEditTipo(false);}}>ENTREGABLE</MenuItem>
                        <MenuItem onClick={() => { setOpenDialog2(true); setEditTipo(true);}}>FORMULARIO</MenuItem>
                    </Menu>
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
{entregables.filter(entregable => entregable.seccion_horario === id).map((entregable) => (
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
        onClick= {() => { handleClickRedirectInstrucciones(entregable.id); }}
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
            <Typography 
                variant="h6" 
            >
                {entregable.titulo}
            </Typography>        
        </Box>

        <Box>
          {/* Botones o acciones específicas para cada entregable */}
          <IconButton color="primary" onClick={(e) => { e.stopPropagation(); handleNavigate(entregable.id); }}>
              <FaPen />  
          </IconButton> 
          <IconButton color="error" onClick={(e) => { e.stopPropagation(); setOpenDialog4(true); setidEntrega(entregable.id) }}>
              <FaTrash/>  
          </IconButton>
      </Box>
    </Box>
))}



            </Box>
        </Box>
    ))}
</Grid>

    </Grid>
          {/**Se tiene el primer dialogo de crear seccion */}
          <Dialog
          open={openDialog} 
          onClose={handleCloseDialog}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              { !editId ? 'Nueva sección' : 'Editar sección' }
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
              onClick={() => { if (!editId) handleAddSection(); else handleEditSection(); }}
            >
              Guardar
            </Button>
          </DialogActions>
        </Dialog>

      {/**Se tiene el segundo dialogo de crear entregable */}
      <Dialog
          open={openDialog2} 
          onClose={handleCloseDialog}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              { !editId ? 'Nuevo entregable' : 'Editar entregable' }
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box
              sx={{ m: 1, width: '30rem' }}
            >
              <TextField
                label={'Nombre del entregable'}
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
              onClick={() => { if (!editId) handleAddEntregable(); else handleEditSection(); }}
            >
              Guardar
            </Button>
          </DialogActions>
        </Dialog>

      {/**Se tiene el tercer dialogo para confirmar la eliminacion */}
      <Dialog
          open={openDialog3} 
          onClose={handleCloseDialog3}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              { !editId ? '¿Eliminar esta seccion?' : 'Editar sección' }
            </Typography>
          </DialogTitle>
          <DialogContent>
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
              onClick={() => {handleErase3()}}
            >
              Confirmar
            </Button>
          </DialogActions>
        </Dialog>

    {/**Se tiene el cuarto dialogo para confirmar la eliminacion */}
    <Dialog
          open={openDialog4} 
          onClose={handleCloseDialog4}
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              { !editId ? '¿Eliminar este entregable?' : 'Editar sección' }
            </Typography>
          </DialogTitle>
          <DialogContent>
          </DialogContent>
          <DialogActions>
            <Button 
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={handleCloseDialog4}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }} 
              onClick={() => {handleErase4()}}
            >
              Confirmar
            </Button>
          </DialogActions>
        </Dialog>

</Box>

) : (
        <Box
          sx={{ display: "flex", justifyContent: "center", marginTop: "100px" }}
        >
          <CircularProgress />
        </Box>
      )}
</>
  );
};
