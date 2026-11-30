import React, { useEffect, useState } from "react";
import { Box, Button, Paper, Select, Typography } from "@mui/material"
import { FiletypeCsv } from "react-bootstrap-icons"
import { useNavigate} from 'react-router-dom';
import colorConfigs from "../../../configs/colorConfigs";
import FileUpload from "../../../components/customizableForm/formElements/FileUploadComponent";
import { FaDownload, FaRegTrashAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import UploadFileFilled from '../../../assets/UploadFileFilled.png'
import UploadFileError from '../../../assets/UploadIconError.png'
import { axiosClient } from "../../../services/axiosClient";
import { parse } from "uuid";
import { useDispatch } from 'react-redux'
import { changeLoading } from "../../../context/slices/interfaceSlice";
import { TabLayout } from "../../TabLayout";

interface Rol{
  id_rol: number;
  codigo: string;
  nombre: string;
}

export const RolesManagementImportPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [roles, setRoles] = useState<Rol[]>([]);
  const [ loading, setLoading ] = useState<boolean>(true);
  const [flag, setFlag] = useState<boolean>(false);
  const getRoles = async() => {
    await axiosClient().get(`/roles/`).then((response) => {
      const rolDelete = 'ADMINISTRADOR';
      setRoles(response.data);
      console.log(roles);
      setFlag(true);
    }).catch((err) => {
      console.log(err);
    })
  }
  useEffect(() => {
    const filteredRoles = roles.filter((rol) => rol.nombre === 'Supervisor' || rol.nombre === 'Alumno');
    setRoles(filteredRoles);
  }, [flag])
  useEffect(() => {
    getRoles();
  }, []);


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
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
        
      )
    },
    () => {
      const handleClick = () => {
        const allRoles = roles.map((rol) => rol.id_rol);
        console.log(allRoles.toString());
        if(uploadedFileNames.length === 0) toast.warning("Debes seleccionar un archivo");
        uploadedFileNames.map((fileName: any) => {
          if(fileName.estado === "Error"){
            toast.error("El archivo no se puede importar, por favor verifique que el archivo no supere los 3MB");
          }else if(selectedRol === 0) toast.warning("Debes seleccionar un rol");
          else{
            dispatch(changeLoading({ loading: true }));
            const file = new FormData();
            file.append(`archivo`, fileName.file);
            file.append(`roles`, '['+selectedRol.toString()+']');
            console.log(file.get('roles'));
            axiosClient().post(`/rolusuarios/asignar_roles_usuarios_archivo/`, file, {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }).then((response) => {
              dispatch(changeLoading({ loading: false }));
              toast.success("Archivo de asignación de roles importado correctamente");
              navigate('/conf-roles/mgmt');
            }).catch((err) => {
              dispatch(changeLoading({ loading: false }));
              console.log(err);
              toast.error("Error al importar el archivo de asignación de roles");
            })
          }
        });
        setarchActualizado(false);
        
      }
      return (
        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          sx={{
            textTransform: 'none',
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
  const seleccionarRol = (rol: any) => {
    setSelectedRol(parseInt(rol));
  }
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

  const [selectedRol, setSelectedRol] = useState<number>(0);
  return (
    <>
    <TabLayout buttons={arrayButtons} title="Importar roles" >
      <div style={{display:'flex', width:'100%'}}>
        <div style={{display:'flex', width:'35%', height: '68%',
        flexDirection: 'column'}}>
          <Typography variant={'h6'} sx={{ fontWeight: 600}}>Rol</Typography>        
          <Select 
                native
                sx={{
                  width: '86%',
                  height: '35px',
                  marginTop: '10px',
                  marginBottom: '20px',
                }}
                value={selectedRol}
                onChange={(e) => seleccionarRol(e.target.value)}
              >
                <option value=''>Selecciona un rol</option>
                {
                  roles.map((rol) => (
                    <option key={rol.id_rol} value={rol.id_rol} >{rol.nombre}</option>
                  ))
                }
          </Select>
          <Typography variant={'h6'} sx={{ fontWeight: 600}}>Plantilla</Typography>
          <a href="/templates/Plantilla_Asignacion_Roles.csv" style={{color: 'black',
              textDecoration: 'none'}} >
          <Button
              sx={{
                display: "flex",
                flexDirection: "row",
                width: "85%",
                border: "1px solid rgba(148, 155, 166, 0.50)",
                borderRadius: "var(--borderRadius, 4px)",
                padding: "5px",
                mt:1,
              }}
              
            >
            <div
              style={{
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems:'center'}}>
                <FiletypeCsv size={'40px'}></FiletypeCsv>
                </div>
                <div style={{ display: "flex", flexDirection: "column"}}>
                  <Typography sx={{ paddingLeft: '6px', marginBottom: '30', color: "secondary", textTransform: 'none', textAlign:'left' }}>Plantilla para la importación de roles</Typography>
                  <Typography variant={'body1'} sx={{ paddingLeft: '6px', fontWeight: 600, color: "secondary",textAlign:'left' }}>CSV</Typography>
                </div>
              </div>

                  
            </div>
          </Button>
          </a>
        </div>
        <div style={{display:'flex', width:'65%', justifyContent: 'space-between'}}>
          <Box style={{width:'100%'}}>
            <Typography variant={'h6'} sx={{ fontWeight: 600}}>Archivo a importar</Typography>       
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary, mt: 0, mb:4 }}></Box> 
            <div >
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
      </div>
    </TabLayout>
    </>
  )
}