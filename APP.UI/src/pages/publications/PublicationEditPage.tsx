import React, { useState } from "react";
import { FaRegTrashAlt, FaDownload } from "react-icons/fa";
import { Box, Button,Paper, TextField, Typography, FormControlLabel, Radio, RadioGroup } from "@mui/material";
import { TabLayout } from "../TabLayout";
import { useNavigate } from "react-router-dom";
import FileUpload from "../../components/customizableForm/formElements/FileUploadComponent";
import { axiosClient } from "../../services/axiosClient";
import Checkbox1 from '@mui/material/Checkbox';
import "dayjs/locale/es";
import UploadFileFilled from '../../assets/UploadFileFilled.png'
import UploadFileError from '../../assets/UploadIconError.png'
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import {CircularProgress} from "@mui/material";

interface archType {
  file: File,
  id: null,
  name: string,
  size: number,
  type: string,
  estado: string
}

export const PublicationEditPage = () => {
  const navigate = useNavigate()
  const [theme, setTheme] = useState<string>('')
  const [tittle, setTittle] = useState<string>('')
  const [subtittle, setSubtittle] = useState<string>('')
  const [checkboxPSP, setCheckboxPSP] = useState<boolean>(false)
  const [richValue, setRichValue] = useState<string>('');
  const [profileSelected, setProfileSelected] = useState<number>()
  const [uploadedImagesNames, setUploadedImagesNames] = useState<archType[]>([]);
  const [uptImagesNames, setUptImagesNames] = useState<archType[]>([]);
  const [imagesDelete, setImagesDelete] = useState<number[]>([]);
  const [uploadedResourcesNames, setUploadedResourcesNames] = useState<archType[]>([]);
  const [uptResourcesNames, setUptResourcesNames] = useState<archType[]>([]);
  const [resourcesDelete, setResourcesDelete] = useState<number[]>([]);
  const [loadingPublication, setLoadingPublication] = useState<boolean>(false)
  const {idPublication} = useParams()

  const getPublication = () => {
    setLoadingPublication(true)
    axiosClient().get(`/publicaciones/${idPublication}`).then((response) => {
        console.log(response.data)
        setTheme(response.data.tema)
        setTittle(response.data.titulo)
        setSubtittle(response.data.subtitulo)
        setCheckboxPSP(response.data.es_sobre_el_proceso)
        setRichValue(response.data.contenido)
        setProfileSelected(response.data.habilitado_para_rol.id_rol)
        setUploadedImagesNames(response.data.imagenes.map((image)=>{
          const fileInfo = {
            file: null,
            id: image.id_archivo,
            name: image.nombre,
            size: -1,
            type: image.tipo_archivo,
            estado: '',
          };

          return fileInfo
        }))
        setUploadedResourcesNames(response.data.archivos.map((arch)=>{
          const fileInfo = {
            file: null,
            id: arch.id_archivo,
            name: arch.nombre,
            size: -1,
            type: arch.tipo_archivo,
            estado: '',
          };

          return fileInfo
        }))
      }).catch((err) => {
      console.log(err);
    
  }).finally(()=>{setLoadingPublication(false)})
  }

  const handleCheckboxPSPChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCheckboxPSP(event.target.checked);
  };

  const descargarImagenPC = async (filename: archType) => {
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
      toast.error("Error en la descarga de la imagen");
    }
  };

  const handleImageDelete = (fileNameToDelete: string, fileIDToDelete: number) => {
    //setarchActualizado(true); //Si se elimino un archivo
    const updatedImageNames = uploadedImagesNames.filter(
      (fileName:archType) => fileName.name !== fileNameToDelete
    );
    setUploadedImagesNames(updatedImageNames);

    if(fileIDToDelete !== -1) setImagesDelete([...imagesDelete, fileIDToDelete])
  };

  const descargarRecursoPC = async (filename: archType) => {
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
      toast.error("Error en la descarga del recurso");
    }
  };

  const handleResourceDelete = (fileNameToDelete: string, fileIDToDelete: number) => {
    //setarchActualizado(true); //Si se elimino un archivo
    const updatedResourceNames = uploadedImagesNames.filter(
      (fileName:archType) => fileName.name !== fileNameToDelete
    );
    setUploadedResourcesNames(updatedResourceNames);

    if(fileIDToDelete !== -1) setResourcesDelete([...resourcesDelete, fileIDToDelete])
  };

  const handleEdit = () => {
    const newForm = new FormData()
    newForm.append('tema', theme)
    newForm.append('titulo', tittle)
    newForm.append('subtitulo', subtittle)
    newForm.append('contenido', richValue)
    newForm.append('es_sobre_el_proceso', checkboxPSP.toString())
    newForm.append('habilitado_para_rol', profileSelected ? profileSelected.toString() : '')
    uploadedImagesNames.length > 0 ? 
      uploadedImagesNames.forEach((img)=>( newForm.append('imagenes', img.file) )) : newForm.append('imagenes', JSON.stringify([]))
    uploadedResourcesNames.length > 0 ? 
      uploadedResourcesNames.forEach((res)=>( newForm.append('recursos', res.file) )) : newForm.append('recursos', JSON.stringify([]))

    newForm.append('archivos_borrar', JSON.stringify([...imagesDelete, ...resourcesDelete]))

    axiosClient().put(`/publicaciones/${idPublication}/`, newForm, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }).then(() => {
      toast.success('La publicación se editó correctamente');
    }).catch((err) => {
      toast.error('Hubo un error al intentar editar la publicación');
      console.log(err);
      }).finally(() => {
    })
  }

  useEffect(() => {
    getPublication();
  }, [])

  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(`/conf-publicaciones/mgmt`);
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
          Regresar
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
          onClick={handleEdit}
        >
          Guardar
        </Button>
      )
    }
  ]

  return (
    <>

    <TabLayout title={"Editar publicación"} buttons={arrayButtons}>
      {loadingPublication ? <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box> : 
        <div>
        <TextField
          onChange={(e) => setTheme(e.target?.value)}
          label="Tema"
          value={theme}
          style={{ width: "100%", marginBottom: "16px" }}
        />
        <TextField
          onChange={(e) => setTittle(e.target?.value)}
          label="Título"
          multiline
          value={tittle}
          rows={2}
          style={{ width: "100%", marginBottom: "16px" }}
        />
        <TextField
          onChange={(e) => setSubtittle(e.target?.value)}
          label="Subtítulo"
          multiline
          value={subtittle}
          rows={6}
          style={{ width: "100%", marginBottom: "16px" }}
        /> 

        <ReactQuill theme={'snow'} value={ richValue } onChange={ setRichValue } readOnly={false} />

        </div>
      }
    </TabLayout>

    {loadingPublication ? <></> : 
      <>
        <TabLayout title={"Parametros"}>
          <Box>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <FormControlLabel control={
                <Checkbox1 id="PSPCheckbox" checked={checkboxPSP} onChange={handleCheckboxPSPChange} color="primary" />
              } label="Esta publicación es acerca del proceso de los cursos de PSP?"
              />
            </Box>
            <Box>
              <Typography sx={{ marginTop: '1%',}}>
                Seleccione el perfil al cual irá asociada la publicación
              </Typography>
              <RadioGroup onChange={
                (e) => {
                  setProfileSelected(parseInt(e.target.value));
                }}
                value={profileSelected}
              >
                  <FormControlLabel
                    name="alumno"
                    value={1}
                    control={<Radio />}
                    label= "Alumno"
                    checked={profileSelected===31}
                  />

                  <FormControlLabel
                    name="supervisor"
                    value={29}
                    control={<Radio />}
                    label= "Supervisor"
                    checked={profileSelected===29}
                  />
              </RadioGroup>
            </Box>
          </Box>
        </TabLayout>

        <TabLayout title={"Imágenes"}>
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
                // setarchActualizado(true);
                setUploadedImagesNames([...uploadedImagesNames, fileInfo]);
                setUptImagesNames([...uptImagesNames, fileInfo]);
              }}
              uploadText="Arrastre o haga clic para subir imágenes"
            />
            {uploadedImagesNames.map((fileName: archType) => (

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
                      onClick={() => descargarImagenPC(fileName)}
                    />

                    <FaRegTrashAlt
                      style={{ cursor: 'pointer', paddingRight: 10 }}
                      onClick={() => handleImageDelete(fileName.name, fileName.id ? fileName.id : -1)}
                    />
                  </div>
                </div>
              </Paper>

            ))}
            
          </div>
        </TabLayout>

        <TabLayout title={"Recursos"}>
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
                // setarchActualizado(true);
                setUploadedResourcesNames([...uploadedResourcesNames, fileInfo]);
                setUptResourcesNames([...uptResourcesNames, fileInfo]);
              }}
              uploadText="Arrastre o haga clic para subir recursos"
            />
            {uploadedResourcesNames.map((fileName: archType) => (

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
                      onClick={() => descargarRecursoPC(fileName)}
                    />

                    <FaRegTrashAlt
                      style={{ cursor: 'pointer', paddingRight: 10 }}
                      onClick={() => handleResourceDelete(fileName.name, fileName.id ? fileName.id : -1)}
                    />
                  </div>
                </div>
              </Paper>

            ))}
            
          </div>
        </TabLayout>
      </>
    }
   
    </>
  )
}