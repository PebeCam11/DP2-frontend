import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Paper, Select, Typography } from "@mui/material"
import { FiletypeCsv } from "react-bootstrap-icons"
import { useNavigate, useParams} from 'react-router-dom';
import colorConfigs from "../../../configs/colorConfigs";
import FileUpload from "../../../components/customizableForm/formElements/FileUploadComponent";
import { FaDownload, FaRegTrashAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import UploadFileFilled from '../../../assets/UploadFileFilled.png'
import UploadFileError from '../../../assets/UploadIconError.png'
import { axiosClient } from "../../../services/axiosClient";
import { useDispatch } from 'react-redux'
import { changeLoading } from "../../../context/slices/interfaceSlice";
import { parse } from "uuid";

export const EnrollmentManagementAssignmentImportPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  let {idHorario,idRol}= useParams();
  const [idHorarioSemestre, setIdHorarioSemestre] = useState<number>(parseInt(idHorario ? idHorario : '0'));
  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(-1);
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          fullWidth
          size="large"
          sx={{
            textTransform: 'none',
            height: '90%',
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
        
      )
    },
    () => {
      const handleClick = () => {
        uploadedFileNames.map((fileName: any) => {
          if(fileName.estado === "Error"){
            toast.error("El archivo no se puede importar, por favor verifique que el archivo no supere los 3MB");
          }else{
            dispatch(changeLoading({ loading: true }));
            const file = new FormData();
            file.append(`archivo`, fileName.file);
            file.append(`horario`, idHorarioSemestre.toString());
            console.log(file.get('archivo'));
            axiosClient().post(nombreBuscado, file, {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }).then((response) => {
              dispatch(changeLoading({ loading: false }));
              toast.success(`Archivo de ${nombrePage} a matricular importado correctamente`);
              navigate(`/matricula/horarios/${idHorario}/roles/${idRol}/mgmt/enrolled`);
            }).catch((err) => {
              console.log(err);
              dispatch(changeLoading({ loading: true }));
              toast.error(`Error al importar el archivo de ${nombrePage} a matricular`);
            })
          }
        });
        
      }
      return (
        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          sx={{
            textTransform: 'none',
            height: '90%'
          }}
          onClick={() => handleClick()}
        >
          Importar
        </Button>
        
      )
    }
  ]
  const [archActualizado, setarchActualizado] = useState(false);
  const [uploadedFileNames, setUploadedFileNames] = useState<any>([]);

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


  const handleFileDelete = (fileNameToDelete: string) => {
    //setarchActualizado(true); //Si se elimino un archivo
    const updatedFileNames = uploadedFileNames.filter(
      (fileName:any) => fileName.name !== fileNameToDelete
    );
    setUploadedFileNames(updatedFileNames);
  };

  // Para la informacion del horario
  const [nombreHorario, setNombreHorario] = useState<string>('');
  const [nombreSemestre, setNombreSemestre] = useState<string>('');
  const [nombreCurso, setNombreCurso] = useState<string>('');
  const [nombrePage, setNombrePage] = useState<string>('');
  const [nombreBuscado, setNombreBuscado] = useState<string>('');
  
  const [nombreArchivo, setNombreArchivo] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Aqui obtenemos la info del horario semestre
        const response_2 = await axiosClient().get(`horarios/${idHorario}/`);
        setNombreHorario(response_2.data.nombre);
        setNombreSemestre(response_2.data.cursoxsemestre_info.semestre_info.nombre);
        setNombreCurso(response_2.data.cursoxsemestre_info.curso_info.descripcion);

        if (idRol === '29') {
          setNombrePage('supervisores');
          setNombreBuscado('/rolusuarioxhorarios/importar_supervisor/');
          setNombreArchivo('/templates/Plantilla_Matricula_Supervisores.csv');
          
        }

        if (idRol === '31') {
          setNombrePage('alumnos');
          setNombreBuscado('/rolusuarioxhorarios/importar_alumno/');
          setNombreArchivo('/templates/Plantilla_Matricula_Alumnos.csv');
        }
        setLoading(true);
      } catch (error) {
        // Manejar errores aquí si es necesario
        console.error('Error al obtener datos:', error);
      }
    };
  
    fetchData();
  }, [idRol]);
  
  return (
    <>
    {!loading ? <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box> 
    :
      <div>
      <Box sx={{ position: 'sticky', top: '50px', backgroundColor: 'white', zIndex: 100 }}>
              <Box sx={{ display:'flex'}}>
                
                <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between',  width:'100%'}}>
                  <Box>
                    <Typography variant={'h5'} sx={{ fontWeight: 600}}>Importar {nombrePage} a matricular</Typography>
                    <Typography variant={'body1'} >{nombreHorario} - {nombreSemestre} - {nombreCurso}
                  </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
                      {
                        arrayButtons.map((Button, index: number) => <Button key={index} />)
                      }
                  </Box>
                </Box>
              </Box>
              <Box sx={{ height: '4px', backgroundColor: colorConfigs.secondary, m: 3, mt: 0 }}></Box>
      </Box>
      <div style={{display:'flex', width:'100%'}}>
        <div style={{display:'flex', width:'35%',
        flexDirection: 'column', marginLeft: '30px'}}>
          
          <Typography variant={'h6'} sx={{ fontWeight: 600}}>Plantilla</Typography>
          <a href={nombreArchivo} style={{color: 'black',
            textDecoration: 'none'}} >
        <Button
            sx={{
              display: "flex",
              flexDirection: "row",
              width: "95%",
              border: "1px solid rgba(148, 155, 166, 0.50)",
              borderRadius: "var(--borderRadius, 4px)",
              padding: "5px",
              mt:1,
            }}
            
          >
          <div style={{ display: "flex"}}>
              <div style={{ display: "flex", alignItems:'center'}}>
                <FiletypeCsv size={'36px'}></FiletypeCsv>
              </div>
              <div style={{ display: "flex", flexDirection: "column"}}>
                <Typography sx={{ paddingLeft: '6px', marginBottom: '30', color: "secondary", textTransform: 'none', textAlign:'left' }}>Plantilla para la importación de {nombrePage} a matricular</Typography>
                <Typography variant={'body1'} sx={{ paddingLeft: '6px', fontWeight: 600, color: "secondary",textAlign:'left' }}>CSV</Typography>
              </div>
            </div>
        </Button>
          </a>
        </div>
        <div style={{display:'flex', width:'65%', justifyContent: 'space-between'}}>
          <Box style={{width:'100%'}}>
            <Typography variant={'h6'} sx={{ fontWeight: 600}}>Archivo a importar</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary, mr: 3, mt: 1, mb:4 }}></Box> 
            <div style={{marginRight: '25px' }}>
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
                uploadText="Selecciona los archivos o sueltalos aquí"
                maxFiles={1}
              />
              {uploadedFileNames.map((fileName: any) => (

                <Paper elevation={3} style={{ marginBottom: "20px", marginTop: "20px", padding: "12px" }}>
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
            </Box>
        </div>
      </div></div>}
    </>
  )
}