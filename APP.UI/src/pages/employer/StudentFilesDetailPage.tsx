import { useNavigate, useParams } from "react-router-dom";
import { axiosClient } from "../../services/axiosClient";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { courseStyle } from "../../styles/courseStyle";
import { FileText, Files } from "react-bootstrap-icons";
import colorConfigs from "../../configs/colorConfigs";
import { useEffect, useState } from "react";
import ModalLoading from "./ModalLoading";
import { ErrorPage } from "../ErrorPage";

interface Entregable {
  alumno: {
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
  }[];
  aprobacion: boolean;
  archivos_alumno: Archivo[]; // Tipo de archivos_alumno no especificado
  archivos_recursos: Archivo[];
  descripcion: string;
  es_form: boolean;
  estado: string;
  estado_rev_sup: string | null;
  fecha_fin: string;
  fecha_inicio: string;
  id_entregable: number;
  necesita_aprobacion: boolean;
  nota_final: null | number;
  puntaje_max: number;
  retroalimentacion: Retroalimentacion[];
  rubrica: Rubrica[];
  titulo: string;
}

interface Retroalimentacion{
  archivos_retro: Archivo[];
  comentarios_usuario: string;
  id_retro: number;
  nota_parcial: number | null;
  usuario: Usuario;
}

interface Usuario{
  apellido_materno: string;
  apellido_paterno: string;
  foto: string | null;
  nombre: string;
  rol: string;  
}

interface Archivo{
  id_archivo: number;
  nombre: string;
  tipo: string;
}

interface Rubrica{
  id_rubro: number;
  id_rubro_calificacion: number;
  rubro_descripcion: string;
  rubro_nota: number;
  rubro_nota_maxima: number;
  rubro_obs: string;
  rubro_titulo: string;  
}

interface Documents{
  nombre_entregable:string;
  nombre_alumno:string;
  firmado:boolean;
  principal: Principal[];
  anexos: Anexos[];
}

interface Principal{
  nombre: string;
  extension: string;
  id_archivo:number;
}

interface Anexos{
  nombre_seccion: string;
  preguntas: Pregunta[];
}

interface Pregunta{
  nombre_pregunta: string;
  archivos: ArchivoPregunta[];
}

interface ArchivoPregunta{
  nombre: string;
  tipo_archivo: string;
  id_archivo:number;
}

export const StudentFilesDetailPage = () => {
  const { idAlumno, idSemestre, idHorario, idEntregableAlumno } = useParams();
  // if(!parseInt(idEntregableAlumno ?? "") && )) return (<ErrorPage/>);
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(
      `/alumnos/alumno/${idAlumno}/semestre/${idSemestre}/horario/${idHorario}/entregable/${idEntregableAlumno}/approve`
    );
  };
  const [alumno,setAlumno] = useState<any>(idAlumno);
  const [horario,setHorario] = useState<any>(idHorario);
  const [entregableAlumno,setEntregableAlumno] = useState<any>(idEntregableAlumno);

  const [modalLoading, setModalLoading] = useState<boolean>(false);
  const [loadingDeliverable, setLoadingDeliverable] = useState<boolean>(true);

  const [documentPrincipalAnexo, setDocumentPrincipalAnexo] = useState<Documents>();

  const getDocumentPrincipalAnexo = async () => {
    setLoadingDeliverable(true);
    await axiosClient()
      .get(
        `entregable_alumnos/obtener_documentos_principal_y_anexos/?id_entregablealumno=${idEntregableAlumno}`
      )
      .then((response) => {
        const data = response.data;
        setDocumentPrincipalAnexo(data);
        console.log(data);
      })
      .catch((error) => {
        console.log(error);
      });
    setLoadingDeliverable(false);
  };

  useEffect(()=>{
    getDocumentPrincipalAnexo();
  },[]);

  const getDownloadArch = async (
    id_archivo: number,
    nombre: string,
    tipo: string
  ) => {
    try {
      // console.log(id_archivo, nombre);
      const response = await axiosClient().get(`/archivos/${id_archivo}/`, {
        responseType: "blob", // Especifica el tipo de respuesta como un blob
      });

      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nombre}${tipo}`; // Especifica el nombre de descarga deseado
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error(error);
    }
  };

  function AnexoRender() {
    return (
      documentPrincipalAnexo?.anexos && documentPrincipalAnexo.anexos.length>0?
      <>
        {documentPrincipalAnexo.anexos.map((item, index)=>(
          <>
            <Box>
              <Typography
                sx={{
                  color: "var(--Primary, #1C2536)",
                  fontWeight: "700",
                  fontSize: "14px",
                  marginBottom: "10px"
                }}
              >
                <span style={{ textDecoration: "underline" }}>Sección {index+1}:</span>{" "}
                {item.nombre_seccion}
              </Typography>
              {documentPrincipalAnexo.anexos[index].preguntas && documentPrincipalAnexo.anexos[index].preguntas.length>0?
              <>
                {documentPrincipalAnexo.anexos[index].preguntas.map((itemSecond, indexSecond)=>(
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      marginTop: "20px",
                      marginBottom: "20px",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: "700",
                        marginBottom: "5px",
                      }}
                    >
                      {itemSecond.nombre_pregunta}
                    </Typography>
                    {itemSecond.archivos && itemSecond.archivos.length>0?
                    <>
                      <Box
                          sx={{
                            px: 0,
                            py: 0,
                            marginTop: "0px",
                            display: "flex",
                            flexDirection: "row",
                            flexWrap: "wrap",
                            gap: 2,
                            marginRight: "10px",
                          }}
                        >
                      {itemSecond.archivos.map((itemArchivo, indexArchivo)=>(
                        
                          <Button
                            sx={{
                              display: "flex",
                              flexDirection: "row",
                              border: "1px solid rgba(148, 155, 166, 0.50)",
                              borderRadius: "var(--borderRadius, 4px)",
                              padding: "5px",
                              width: "220px",
                            }}
                            onClick={() => {
                              getDownloadArch(itemArchivo.id_archivo, itemArchivo.nombre, itemArchivo.tipo_archivo);
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center" }}>
                              <Files style={{ fontSize: "20px" }} />
                            </div>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                marginLeft: "10px",
                                minWidth: "178px",
                                maxWidth: "178px",
                              }}
                            >
                              <Typography
                                variant="body1"
                                sx={{
                                  textAlign: "left",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  width: "90%",
                                }}
                              >
                                {itemArchivo.nombre}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontSize: "14px",
                                  textAlign: "left",
                                  width: "50%",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {itemArchivo.tipo_archivo}
                              </Typography>
                            </div>
                          </Button>
                      ))}
                      </Box>
                    </>
                    :
                    <>
                      <Box sx={{marginTop:"10px"}}>
                        <Typography sx={{fontSize:"14px", fontWeight:"500"}}>
                          Sin archivos subidos
                        </Typography>
                      </Box>
                    </>
                    }
                  </Box>
                ))}
              </>
              :
              <>
                <Box sx={{marginTop:"10px"}}>
                  <Typography sx={{fontSize:"14px", fontWeight:"500"}}>
                    Sin anexos
                  </Typography>
                </Box>
              </>
              }
            </Box>
          </>
        ))}
      </>
      :
      <></>
    );
  }
  const handleClickDowloand = () =>{
    console.log("Ingresa modal");
    setModalLoading(true);
  }
  return (
    <>
      {!loadingDeliverable?
      (
        <>
          <div style={{ display: "flex" }}>
            <Box
              sx={{
                backgroundColor: "white",
                width: "100%",
                marginTop: "0px",
              }}
            >
              <Box
                sx={{
                  px: 1,
                  py: 1,
                  display: "flex",
                  flexDirection: "row",
                  marginBottom: "0px",
                }}
              >
                <Box
                  sx={{ marginTop: "0px", backgroundColor: "white", width: "100%", marginBottom:"0px" }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 0,
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom:"0px",
                    }}
                  >
                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                      <Typography
                        variant={"h6"}
                        sx={{ fontWeight: 600, fontSize: "18px" }}
                      >
                        {documentPrincipalAnexo?.nombre_entregable}
                      </Typography>
                      <Typography sx={{color:"var(--Primary, #1C2536)", fontSize:"13px", fontWeight:"500"}}>
                        {documentPrincipalAnexo?.nombre_alumno}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        gap: 2,
                        marginBottom:"0px",
                        alignItems:"center"
                      }}
                    >
                      <Button
                        variant="outlined"
                        color="primary"
                        sx={{
                          height: "30px",
                          textTransform: 'capitalize'
                        }}
                        onClick={() => {
                          handleClick();
                        }}
                      >
                        Regresar
                      </Button>

                      <Button
                        variant="outlined"
                        color="primary"
                        sx={{
                          color: "#FFF",
                          textTransform: 'capitalize',
                          fontWeight: "500",
                          height: "30px",
                          borderRadius: "var(--borderRadius, 4px)",
                          border: "1px solid var(--Primary, #1C2536)",
                          backgroundColor: "var(--Primary, #1C2536)",
                          "&:hover": { backgroundColor: "var(--Primary, #1C2536)" },
                        }}
                        onClick={()=>{handleClickDowloand();}}
                      >
                        Descargar todo
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </Box>

              <Box
                sx={{
                  height: "2px",
                  backgroundColor: colorConfigs.secondary,
                  m: 3,
                  mt: 0,
                  width:"96%",
                  marginBottom:"0px",
                  marginTop:"0px",
                }}
              ></Box>
            </Box>
          </div>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "96%",
              paddingLeft:"4px",
              marginLeft: "2%",
              maxHeight: "auto",
              minHeight: "auto",
            }}
          >
            <Box
              sx={{ display: "flex", flexDirection: "column", marginBottom: "10px" }}
            >
              <Typography
                variant={"h6"}
                sx={{ fontWeight: 600, marginTop: "10px" }}
              >
                Documento principal
              </Typography>
              <Box
                sx={{
                  height: "2px",
                  backgroundColor: colorConfigs.secondary,
                  m: 0,
                  mt: 0,
                  width: "100%",
                }}
              ></Box>
            </Box>

            <Box
              sx={{
                px: 0,
                py: 0,
                marginTop: "0px",
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 2,
                marginRight: "10px",
              }}
            >
              {documentPrincipalAnexo?.principal && documentPrincipalAnexo.principal.length>0?
              documentPrincipalAnexo.principal.map((item)=>(
                <>
                  <Button
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      border: "1px solid rgba(148, 155, 166, 0.50)",
                      borderRadius: "var(--borderRadius, 4px)",
                      padding: "5px",
                      width: "220px",
                    }}
                    onClick={() => {
                      getDownloadArch(item.id_archivo, item.nombre, item.extension);
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "row" }}>
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <Files style={{ fontSize: "20px" }} />
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          marginLeft: "10px",
                          minWidth: "178px",
                          maxWidth: "178px",
                        }}
                      >
                        <Typography
                          variant="body1"
                          sx={{
                            textAlign: "left",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            width: "90%",
                          }}
                        >
                          {item.nombre}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: "14px",
                            textAlign: "left",
                            width: "90%",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.extension}
                        </Typography>
                      </div>
                    </div>
                    {documentPrincipalAnexo.firmado?
                    <>
                      <Typography
                        sx={{
                          width: "100%",
                          display: "flex",
                          justifyContent: "flex-end",
                          fontSize: "14px",
                          color: "var(--Primary, #1C2536)",
                          fontWeight: "600",
                          fontStyle: "italic",
                        }}
                      >
                        FIRMADO
                      </Typography>
                    </>
                    :
                    <></>}
                  </Button>
                </>
              ))  
              :
              <></>
              }
            </Box>

            <Box
              sx={{ display: "flex", flexDirection: "column", marginTop: "15px" }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  marginBottom: "8px",
                }}
              >
                <Typography
                  variant={"h6"}
                  sx={{ fontWeight: 600, marginTop: "0px" }}
                >
                  Anexos
                </Typography>
                <Box
                  sx={{
                    height: "2px",
                    backgroundColor: colorConfigs.secondary,
                    m: 0,
                    mt: 0,
                    width: "100%",
                  }}
                ></Box>
              </Box>

              {AnexoRender()}

            </Box>
          </Box>
          { modalLoading && <ModalLoading setModalLoading={setModalLoading}
          alumno={alumno} horario={horario} entregableAlumno={entregableAlumno}/>}
        </>
      )
      :
      (
        <Box
          sx={{ display: "flex", justifyContent: "center", marginTop: "100px" }}
        >
          <CircularProgress />
        </Box>
      )}
    </>
  );
};
