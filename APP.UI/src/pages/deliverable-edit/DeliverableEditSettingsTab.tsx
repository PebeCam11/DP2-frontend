import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux'
import { FaClock, FaRegCalendar, FaRegTrashAlt, FaDownload } from "react-icons/fa";
import { Box, Button, Grid, Paper, TextField, Typography, FormControlLabel, CircularProgress } from "@mui/material";
import { TabLayout } from "../TabLayout";
import { useNavigate, useParams } from "react-router-dom";
//import Checkbox from './../../../../components/customizableForm/formElements/checkbox';
import FileUpload from "../../components/customizableForm/formElements/FileUploadComponent";
import { axiosClient } from "../../services/axiosClient";
import { axiosClientBlob } from "../../services/axiosClientBlob";
import { ErrorPage } from "../ErrorPage";
import Checkbox1 from '@mui/material/Checkbox';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import "dayjs/locale/es";
import dayjs from 'dayjs';
import UploadFileFilled from '../../assets/UploadFileFilled.png'
import UploadFileError from '../../assets/UploadIconError.png'
import { toast } from "react-toastify";
import { disableRubricTab } from "../../context/slices/interfaceSlice";
import { changeLoading } from "../../context/slices/interfaceSlice";
import { InterfaceData } from "../../context/slices/interfaceSlice";
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import { IUserData } from "../../context/slices/userSlice";
import { ROL_ALUMNO, ROL_COORDINADOR, ROL_SUPERVISOR, ROL_USUARIO_FCI } from "../../constants";
import colorConfigs from "../../configs/colorConfigs";

export const DeliverableEditSettingsTab = () => {
  const { idCurso, idEntregable } = useParams();
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const dispatch = useDispatch();
  const { rubricTabDisabled }: InterfaceData = useSelector((state: any) => state.interface);
  const { loading }: InterfaceData = useSelector((state: any) => state.interface);

  //dispatch(changeLoading({ loading: false }));


  if (!parseInt(idCurso ?? "") || !parseInt(idEntregable ?? "")) return <ErrorPage />;

  let archivosTemp: any;

  const [checkboxStateRubrica, setcheckboxStateRubrica] = useState<boolean>(false);
  const [checkboxStateGrupos, setcheckboxStateGrupos] = useState<boolean>(false);
  const [checkboxStateEmpleador, setcheckboxStateEmpleador] = useState<boolean>(false);
  const [checkboxStates, setCheckboxStates] = useState<any>([]);
  const [contador, setContador] = useState(0);
  const [groups, setGroups] = useState<any>([]);
  const [entreXgrupo, setentreXgrupo] = useState([]);
  const [fechaIni, setFechaIni] = useState<any>(null);
  const [fechaFin, setFechaFin] = useState<any>(null);
  const [horaIni, setHoraIni] = useState<any>(null);
  const [horaFin, setHoraFin] = useState<any>(null);
  const [datosGrupos2, setdatosGrupos2] = useState([]);
  const [datosGrupos, setdatosGrupos] = useState();
  const navigate = useNavigate();
  const [checkbox, setCheckbox] = useState(false);
  const [archActualizado, setarchActualizado] = useState(false);

  const [loadingGet, setLoadingGet] = useState<boolean>(true);
  const [loadingArch, setLoadingArch] = useState<boolean>(true);

  const [loadSuccess, setLoadSuccess] = useState<boolean>(true);
  const [uploadedFileNames, setUploadedFileNames] = useState<any>([]);
  /*const [uploadedFileNames, setUploadedFileNames] = useState<Array<{
    file: File,
    id: BigInteger,
    name: string,
    size: BigInt,
    type: string,
    estado: string,

  }>>([]);*/

  const [uploadedFile, setUploadedFile] = useState([]);
  const [entregableName, setEntregableName] = useState("");
  const [entregableDesc, setEntregableDesc] = useState("");
  const [message, setMessage] = useState("");
  const [messageChecked, setMessageChecked] = useState("");

  useEffect(() => {
    //console.log(checkboxStates);
  }, [checkboxStates]);

  useEffect(() => {
    //console.log(groups);
  }, [groups, entregableName, entregableDesc, checkboxStateGrupos, checkboxStateRubrica, entreXgrupo]);




  const handleCheckboxChange2 = (index: any) => {
    const newCheckboxStates = [...groups];
    newCheckboxStates[index].checked = !(newCheckboxStates[index].checked);
    setGroups(newCheckboxStates);
  };


  const handleCheckboxRubricaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setcheckboxStateRubrica(event.target.checked);
    dispatch(disableRubricTab({ rubricTabDisabled: checkboxStateRubrica }));
  };

  const handleCheckboxGruposChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setcheckboxStateGrupos(event.target.checked);
  };

  const handleCheckboxEmpleadorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setcheckboxStateEmpleador(event.target.checked);
  };


  const handlefechaIniChange = (newTime: any) => {
    setFechaIni(newTime);
  };
  const handlehoraIniChange = (newTime: any) => {
    setHoraIni(newTime);
  };
  const handlefechaFinChange = (newTime: any) => {
    setFechaFin(newTime);
  };
  const handlehoraFinChange = (newTime: any) => {
    setHoraFin(newTime);
  };

  const handlefechaIniChangeGrupo = (newdate: any, indice: any) => {
    const newGroups = [...groups];
    newGroups[indice].fechaIni = newdate;
    setGroups(newGroups);
    //console.log(groups);
  };

  const handlehoraIniChangeGrupo = (newdate: any, indice: any) => {
    const newGroups = [...groups];
    newGroups[indice].horaIni = newdate;
    setGroups(newGroups);
    //console.log(groups);
  };

  const handlefechaFinChangeGrupo = (newdate: any, indice: any) => {
    const newGroups = [...groups];
    newGroups[indice].fechaFin = newdate;
    setGroups(newGroups);
    //console.log(groups);
  };

  const handlehoraFinChangeGrupo = (newdate: any, indice: any) => {
    const newGroups = [...groups];
    newGroups[indice].horaFin = newdate;
    setGroups(newGroups);
    //console.log(groups);
  };


  const handleFileDelete = (fileNameToDelete: string) => {
    //setarchActualizado(true); //Si se elimino un archivo
    const updatedFileNames = uploadedFileNames.filter(
      (fileName:any) => fileName.name !== fileNameToDelete
    );
    setUploadedFileNames(updatedFileNames);
  };

  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(`/cursos/${idCurso}/view/entregables`);
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'none'
          }}
          onClick={() => handleClick()}
        >
          Volver a entregables
        </Button>
      )
    },
    () => {
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none'
          }}
          onClick={checksendEntSettings}
        >
          Guardar configuración
        </Button>
      )
    }
  ]


  const checksendEntSettings = () => {
    let flag = 1; //Realizar las verificaciones necesaria
    let fechaAct = new Date();


     // Si es para distintos grupos, debe haber al menos un grupo seleccionado y las fechas deben estar llenadas
     if (checkboxStateGrupos) {
      let filtroEntregables = groups.filter((item:any) => item.checked);
        if (filtroEntregables.length === 0) {
          flag = 0;
          toast.warn("Debe selecionar al menos 1 grupo");
        } 
    } 
    //La fecha de finalización no puede haber pasado
    try {
      if (checkboxStateGrupos) {
        let filtroEntregables = groups.filter((item:any) => item.checked);
        filtroEntregables.forEach((item:any) => {
          let fechaFin1 = new Date(generateDateTime(item.fechaFin, item.horaFin));
          if (fechaFin1 <= fechaAct) {
            flag = 0;
            toast.warn("La fecha de fin no puede ser en el pasado");
          }
        });
      } else {
        let fechaFin1 = new Date(generateDateTime(fechaFin, horaFin));
        if (fechaFin1 <= fechaAct) {
          flag = 0;
          toast.warn("La fecha de fin no puede ser en el pasado");
        }
      }





    // Comprobar si las fechas y horas son correctas 
    if (checkboxStateGrupos) {
      let filtroEntregables = groups.filter((item:any) => item.checked);
      filtroEntregables.forEach((item:any) => {
        let fechaIni1 = generateDateTime(item.fechaIni, item.horaIni);
        let fechaFin1 = generateDateTime(item.fechaFin, item.horaFin);
        if (fechaIni1 >= fechaFin1) {
          flag = 0;
          toast.warn("La fecha de inicio debe ser menor a la fecha final");
        }
      });
    } else {
      let fechaIni1 = generateDateTime(fechaIni, horaIni);
      let fechaFin1 = generateDateTime(fechaFin, horaFin);
      if (fechaIni1 >= fechaFin1) {
        flag = 0;
        toast.warn("La fecha de inicio debe ser menor a la fecha final");
      }
    }
  } catch (error){
      toast.warn('Debe llenar todos los campos de fechas y horas requeridos');
      flag = 0;
  }
   
   
    if (flag === 1) {
      sendEntSettings();
    }
  };

  const descargarArchivoPC = async (filename: any) => {
    try {
      //let response = await axiosClientBlob().get('/archivos/' + filename.id + '/');
      //const documento = new Blob([response.data]);
      const documento = new Blob([filename.file]);
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(documento);
      link.setAttribute('download', filename.name); //filename.type
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      
    } catch (error) {
      toast.error("Error en la descarga del archivo");
    }
  };

  const generateDateTime = (fecha: any, hora: any) => {
    //hacer una validacion que existe un fechas y hora no nulos
    let newDateTime = fecha.$d;
    let year = fecha.$d.getFullYear();
    let month = fecha.$d.getMonth();
    let day = fecha.$d.getDate();
    let hours = hora.$d.getHours();
    let minutes = hora.$d.getMinutes();
    let seconds = hora.$d.getSeconds();

    let dateWithoutTimezone = new Date(year, month, day, hours, minutes, seconds);

    return dateWithoutTimezone.toISOString();

  };
  //
  const sendEntSettings = async () => {
    dispatch(changeLoading({ loading: true }));
    let response;
  
    /*
  for (var key of archivos.entries()) {
    console.log(key[0] + ', ' + key[1]);
  }*/

    if (checkboxStateGrupos) {

      let filtroEntregables = groups.filter((item: any) => item.checked);
      let entregablesGrupos = filtroEntregables.map((item: any) => ({
        grupo: item.id_grupo,
        fecha_inicio: generateDateTime(item.fechaIni, item.horaIni),
        fecha_fin: generateDateTime(item.fechaFin, item.horaFin)
      }));
  

      try {
        let datos = {
   
          "depende_grupo": checkboxStateGrupos,
          "es_calificable": checkboxStateRubrica,
          "necesita_aprobacion":checkboxStateEmpleador,
          "titulo": entregableName,
          "descripcion": entregableDesc,
          "entregablexgrupos": entregablesGrupos,
        }

        let archivos = new FormData()
        uploadedFileNames.forEach((arch:any) => (
            archivos.append('archivos', arch.file)
        ));

        archivos.append('datos', JSON.stringify(datos))
        response = await axiosClient().patch('/entregables/' + idEntregable + '/', archivos, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        dispatch(changeLoading({ loading: false }));
        toast.success("Configuración guardada correctamente");
      }
      catch (error:any) {
        if(error.mensaje === "Error en la subida de archivos"){
          toast.error("Error en la subida de archivos");
        } 
          toast.error("Error en el guardado de la configuración");
        dispatch(changeLoading({ loading: false }));

        //console.error('Error al editar configuración: ${error.message}');
      }
    } else {

      let fechaIni1 = generateDateTime(fechaIni, horaIni);
      let fechaFin1 = generateDateTime(fechaFin, horaFin);
      try {


        let datos = {
          "fecha_inicio": fechaIni1,
          "fecha_fin": fechaFin1,
          "depende_grupo": checkboxStateGrupos,
          "es_calificable": checkboxStateRubrica,
          "necesita_aprobacion":checkboxStateEmpleador,
          "titulo": entregableName,
          "descripcion": entregableDesc,
          
        }
        let archivos = new FormData()
        uploadedFileNames.forEach((arch:any) => (
          archivos.append('archivos', arch.file)
        ));
        archivos.append('datos', JSON.stringify(datos))
        response = await axiosClient().patch('/entregables/' + idEntregable + '/', archivos, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        dispatch(changeLoading({ loading: false }));
        toast.success("Configuración guardada correctamente");

      }
      catch (error:any) {
        if(error.mensaje === "Error en la subida de archivos"){
          toast.error("Error en la subida de archivos");
        } 
          toast.error("Error en el guardado de la configuración");
        dispatch(changeLoading({ loading: false }));

        //console.error('Error al editar configuración: ${error.message}');
      }
    }


  };


  const getGrupos = async () => {
    try {
      let response = await axiosClient().get("/grupos/", {params: {id_horario: idCurso}});
      const data = response.data;
      let modifiedData = data.map((item: any) => ({
        ...item,
        fechaIni: null,
        horaIni: null,
        fechaFin: null,
        horaFin: null,
        checked: false
      }));
      setGroups(modifiedData);
      //setGroups(response.data);
      setCheckboxStates(new Array(response.data.length).fill(false))
      return modifiedData
    } catch (error) {
      console.error("Error al obtener datos de la API:", error);

    }
  }

  const getArchivos = async () => {
    try {
      let filenames = archivosTemp;
      //console.log(filenames);
      if(filenames.length > 0){
        const fileResponses = await Promise.all(
          filenames.map(async (filename: any) => {
            const response = await axiosClientBlob().get('/archivos/' + filename.id_archivo);
            let response1 =  new Blob([response.data]);
            return response1;
          })
        );
        const archivos = fileResponses.map((filename,index) => {
          const fileName = archivosTemp[index].nombre+archivosTemp[index].tipo_archivo; 
          return new File([filename], fileName);
        });
        
         
        let fileInfo = archivos.map((arch,index) => ({
            file: arch,
            id: '',
            name: archivosTemp[index].nombre+archivosTemp[index].tipo_archivo,
            size: arch.size,
            type: archivosTemp[index].tipo_archivo,
            estado: '',
          }));
          //console.log(fileInfo[0].file)
          setUploadedFileNames(fileInfo);
      }

   
    
    } catch (error) {
      toast.error("Error al obtener archivos");
      //console.error("Error al obtener datos de la API:", error);
    }


  
  }

  const getEntSettings = async () => {
    try {
      let response;
      response = await axiosClient().get('/entregables/' + idEntregable);
      const data = response.data;
      console.log(data);

      archivosTemp = response.data.archivos;
      /*
      let filenames = response.data.archivos;
    const fileResponses = await Promise.all(
      filenames.map(async (filename: any) => {
        const response = await axiosClientBlob().get('/archivos/' + filename.id_archivo);
        let response1 =  new Blob([response.data]);
        return response1;
      })
    );
    const archivos = fileResponses.map((filename,index) => {
      const fileName = data.archivos[index].nombre; 
      return new File([filename], fileName);
    });
    */
  
      setEntregableName(data.titulo);
      setEntregableDesc(data.descripcion);
      if (data.depende_grupo === null) {
        setcheckboxStateGrupos(false);
      } else {
        setcheckboxStateGrupos(data.depende_grupo);
      }
      if (data.es_calificable === null) {
        setcheckboxStateRubrica(false);
      } else {
        //handleCheckboxRubricaChange(true);
        setcheckboxStateRubrica(data.es_calificable);
        dispatch(disableRubricTab({ rubricTabDisabled: !data.es_calificable }));
      }
      if (data.necesita_aprobacion === null) {
        setcheckboxStateEmpleador(false);
      } else {
        setcheckboxStateEmpleador(data.necesita_aprobacion);
      }

      if(data.fecha_inicio !== null){
        setFechaIni(dayjs(data.fecha_inicio));
        setFechaFin(dayjs(data.fecha_fin));
        setHoraIni(dayjs(data.fecha_inicio));
        setHoraFin(dayjs(data.fecha_fin));
      }
     
      setentreXgrupo(data.entregablexgrupos);

      /*
      let fileInfo = archivos.map((arch,index) => ({
        file: arch,
        id: data.id_archivo,
        name: data.archivos[index].nombre+data.archivos[index].tipo_archivo,
        size: arch.size,
        type: data.archivos[index].tipo_archivo,
        estado: '',
      }));
     
      setUploadedFileNames(fileInfo);*/

      return data.entregablexgrupos

    } catch (error) {
      console.error("Error al obtener datos de la API:", error);
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gruposResult, entSettingsResult] = await Promise.all([getGrupos(), getEntSettings()]);
        //console.log(gruposResult);
        //console.log(entSettingsResult);
        copiarGrupos(gruposResult, entSettingsResult);
        setLoadingGet(false);
        getArchivos()
        .then(() => {
          setLoadingArch(false);
        })
        .catch(error => {
          console.error("Error en la descarga:", error);
        });


      } catch (error) {
        console.error("FAIL", error);
      }
    };
    fetchData()

  }, []);



  const copiarGrupos = (datagrupos: any, gruposEnt: any) => {

    //hola

    datagrupos.forEach((group: any, groupIndex: any) => {
      gruposEnt.forEach((item2: any) => {
        if (group.id_grupo === item2.grupo) {
          datagrupos[groupIndex].checked = true
          datagrupos[groupIndex].fechaIni = dayjs(item2.fecha_inicio);
          datagrupos[groupIndex].horaIni = dayjs(item2.fecha_inicio);
          datagrupos[groupIndex].fechaFin = dayjs(item2.fecha_fin);
          datagrupos[groupIndex].horaFin = dayjs(item2.fecha_fin);
        }
      });
    });
    setGroups(datagrupos);
    //console.log(groups);
  };


  useEffect(() => {
  }, [checkboxStateGrupos])


  const GruposCheckBox = () => {
    if (checkboxStateGrupos) {
      return (
        <>
          <Paper elevation={3}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>

              <p style={{ marginLeft: "25px", marginRight: "150px", marginBottom: "10px" }}>
                Seleccione los grupos para los cuales aplicará el siguiente entregable
              </p>
              {checkboxStates.map((value: any, i: any) => (
                <FormControlLabel control={
                  <Checkbox1 id="rubricaCheckbox" checked={groups[i].checked} onChange={(e) => handleCheckboxChange2(i)} color="primary" />
                } label={groups[i].nombre_grupo}
                />
              ))}
            </div>
          </Paper>
          {checkboxStates.map((value: any, i: any) => (
            <ContentCheckBox checked={value} indice={i} />
          ))}
        </>
      );

    } else {
      return (
        <>
       <Paper elevation={3}>
      <Grid
        container
        sx={{
          border: 0,
          marginBottom: 2,
          paddingInlineStart: 3,
          paddingBlockEnd: 3,
          borderRadius: 0,
          color: "grey",
          boxShadow: "1",
        }}
      >
        <Grid item xs={12}>
          <h3 style={{ color: 'black' }}>Aplicable a todos los grupos</h3>
        </Grid>
        {/* Date Picker */}
        <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "flex-start" }}>
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <DatePicker sx={{ width: "90%" }} label="Fecha de Inicio" value={fechaIni} onChange={handlefechaIniChange} />
          </LocalizationProvider>
        </Grid>
        {/* Time Picker */}
        <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "flex-start" }}>
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <TimePicker sx={{ width: "90%" }} label="Hora de Inicio" value={horaIni} onChange={handlehoraIniChange} />
          </LocalizationProvider>
        </Grid>
        {/* Date Picker */}
        <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "flex-start" }}>
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <DatePicker sx={{ width: "90%" }} label="Fecha Fin" value={fechaFin} onChange={handlefechaFinChange} />
          </LocalizationProvider>
        </Grid>
        {/* Time Picker */}
        <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "center" }}>
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
            <TimePicker sx={{ width: "90%" }} label="Hora Fin" value={horaFin} onChange={handlehoraFinChange} />
          </LocalizationProvider>
        </Grid>
      </Grid>
    </Paper>
        </>

      );
    }
  };



  const ContentCheckBox = ({ checked, indice }:any) => {
    return (
      <>
        {!groups[indice].checked ? (
          <></>
        ) : (
          <Paper elevation={3}>
            <Grid
              container
              sx={{
                border: 0,
                marginBottom: 2,
                paddingInlineStart: 3,
                paddingBlockEnd: 3,
                borderRadius: 1,
                color: "grey",
                boxShadow: "1",
              }}
            >
              <Grid item xs={12}>
                <h3>{groups[indice].nombre_grupo}</h3>
              </Grid>

              <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "center" }}>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                  <DatePicker sx={{ width: "90%" }} label="Fecha de Inicio" value={groups[indice].fechaIni} onChange={(date) => handlefechaIniChangeGrupo(date, indice)} />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "center" }}>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                  <TimePicker sx={{ width: "90%" }} label="Hora de Inicio" value={groups[indice].horaIni} onChange={(date) => handlehoraIniChangeGrupo(date, indice)} />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "center" }}>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                  <DatePicker sx={{ width: "90%" }} label="Fecha Fin" value={groups[indice].fechaFin} onChange={(date) => handlefechaFinChangeGrupo(date, indice)} />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={3} sx={{ paddingRight: 1, paddingTop: 1, border: 0, display: "flex", alignItems: "center" }}>
                <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
                  <TimePicker sx={{ width: "90%" }} label="Hora Fin" value={groups[indice].horaFin} onChange={(date) => handlehoraFinChangeGrupo(date, indice)} />
                </LocalizationProvider>
              </Grid>
            </Grid>
          </Paper>

        )}
      </>
    );
  };

  return (
    <>
      
   
        {
      !loadingGet 
        ? (
      <>
      <TabLayout title={"Configuración inicial"} buttons={arrayButtons}>
        
          <div>
            <TextField
              onChange={(e) => setEntregableName(e.target?.value)}
              label="Nombre del entregable"
              value={entregableName}
              style={{ width: "100%", marginBottom: "16px" }}
            />
            <TextField
              onChange={(e) => setEntregableDesc(e.target?.value)}
              label="Descripción del entregable"
              multiline
              value={entregableDesc}
              rows={6}
              style={{ width: "100%" }}
            />
          </div>
        
      </TabLayout>

      <TabLayout title={"Parametros"}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <FormControlLabel control={
            <Checkbox1 id="rubricaCheckbox" checked={checkboxStateRubrica} onChange={handleCheckboxRubricaChange} color="primary" />
          } label="¿Tiene rúbrica?"
          />
          <FormControlLabel control={
            <Checkbox1 id="rubricaCheckbox" checked={checkboxStateGrupos} onChange={handleCheckboxGruposChange} color="primary" />
          } label="¿El plazo es diferente por grupo?"
          />
          {roleName == ROL_COORDINADOR ? (
          <FormControlLabel control={
            <Checkbox1 id="rubricaCheckbox" checked={checkboxStateEmpleador} onChange={handleCheckboxEmpleadorChange} color="primary" />
          } label="¿Requiere aprobación del empleador?"
          />) : <></>}
        </Box>
      </TabLayout>

      <TabLayout title={"Plazo de Entrega"}>
        {<GruposCheckBox />}

      </TabLayout>
      <TabLayout title={"Archivos"}>
        {
        !loadingArch 
        ? (
        <div>
          <FileUpload
            onFileUpload={(file) => {
              const fileInfo = {
                file: file,
                id: null,
                name: file.name,
                size: file.size,
                type: file.type,
                estado: '',
              };
              if (parseInt((fileInfo.size / (1024 * 1024)).toFixed(2)) > 3) {
                fileInfo.estado = "Error";
              }
              setarchActualizado(true);
              setUploadedFileNames([...uploadedFileNames, fileInfo]);
            }}
            uploadText="Arrastre o haga clic para subir archivos"
          />
          {uploadedFileNames.map((fileName: any) => (

            <Paper elevation={3} style={{ marginBottom: "20px", marginTop: "20px" }}>
              <div
                key={fileName.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center" }}>
                  {/* Image */}
                  <img src={fileName.estado === "Error" ? UploadFileError : UploadFileFilled} alt="Small Image" style={{ marginRight: '10px', marginBottom: '10' }} />
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <div>
                      <h3 style={{ margin: '0', marginBottom: '30', color: fileName.estado === "Error" ? "red" : "primary" }}>{fileName.name}</h3>
                    </div>
                    <div>
                      <p style={{ margin: 0, color: fileName.estado === "Error" ? "red" : "primary", fontSize: '14px' }}>{(fileName.size / (1024 * 1024)).toFixed(2)} MB</p>
                      <p style={{ margin: 0, color: fileName.estado === "Error" ? "red" : "primary", fontSize: '14px' }}>{fileName.estado}</p>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'right' }}>

                  <FaDownload
                    style={{ cursor: 'pointer', paddingRight: 10 }}
                    onClick={() => descargarArchivoPC(fileName)}
                  />

                  <FaRegTrashAlt
                    style={{ cursor: 'pointer', paddingRight: 10 }}
                    onClick={() => handleFileDelete(fileName.name)}
                  />
                </div>
              </div>
            </Paper>

          ))}
          
        </div>
        ) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}> <CircularProgress /> </Box>

        }
      </TabLayout>
      </>
       ) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}> <CircularProgress /> </Box>
      }
      
      
    </>
  );
};

