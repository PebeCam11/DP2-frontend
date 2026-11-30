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

interface archType {
  file: File,
  id: null,
  name: string,
  size: number,
  type: string,
  estado: string
}

export const PublicationCreatePage = () => {
  const navigate = useNavigate()
  const [theme, setTheme] = useState<string>('')
  const [tittle, setTittle] = useState<string>('')
  const [subtittle, setSubtittle] = useState<string>('')
  const [checkboxPSP, setCheckboxPSP] = useState<boolean>(false)
  const [richValue, setRichValue] = useState<string>('');
  const [profileSelected, setProfileSelected] = useState<number>()
  const [uploadedImagesNames, setUploadedImagesNames] = useState<archType[]>([]);
  const [uploadedResourcesNames, setUploadedResourcesNames] = useState<archType[]>([]);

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

  const handleImageDelete = (fileNameToDelete: string) => {
    //setarchActualizado(true); //Si se elimino un archivo
    const updatedImageNames = uploadedImagesNames.filter(
      (fileName:archType) => fileName.name !== fileNameToDelete
    );
    setUploadedImagesNames(updatedImageNames);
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

  const handleResourceDelete = (fileNameToDelete: string) => {
    //setarchActualizado(true); //Si se elimino un archivo
    const updatedResourceNames = uploadedImagesNames.filter(
      (fileName:archType) => fileName.name !== fileNameToDelete
    );
    setUploadedResourcesNames(updatedResourceNames);
  };

  const handleCreate = () => {
    const newForm = new FormData()
    newForm.append('tema', theme)
    newForm.append('titulo', tittle)
    newForm.append('subtitulo', subtittle)
    newForm.append('contenido', richValue)
    newForm.append('es_sobre_el_proceso', checkboxPSP.toString())
    newForm.append('habilitado_para_rol', profileSelected ? profileSelected.toString() : '')
    uploadedImagesNames.forEach((img)=>( newForm.append('imagenes', img.file) ))
    uploadedResourcesNames.forEach((res)=>( newForm.append('recursos', res.file) ))

    axiosClient().post('/publicaciones/', newForm, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }).then(() => {
      toast.success('La publicación se creó correctamente');
    }).catch((err) => {
      toast.error('Hubo un error al intentar crear la publicación');
      console.log(err);
      }).finally(() => {
    })
  }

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
          onClick={handleCreate}
        >
          Guardar
        </Button>
      )
    }
  ]

  return (
    <>

    <TabLayout title={"Nueva publicación"} buttons={arrayButtons}>
        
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
      
    </TabLayout>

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
                value={31}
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
                  onClick={() => handleImageDelete(fileName.name)}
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
                  onClick={() => handleResourceDelete(fileName.name)}
                />
              </div>
            </div>
          </Paper>

        ))}
        
      </div>
    </TabLayout>

    </>
  )
}