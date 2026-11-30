import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { axiosClient } from "../../services/axiosClient";
import { Box, Button, CircularProgress, Link, Paper, Typography } from "@mui/material";
import { FileText, Files } from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";
import colorConfigs from "../../configs/colorConfigs";
import ModalAuthorization from "./ModalAuthorization";
import { IUserData } from "../../context/slices/userSlice";
import { useSelector } from "react-redux";
import { ErrorPage } from "../ErrorPage";
import { useDispatch } from "react-redux";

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
  firmado: boolean;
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

export const StudentApprovePage = () => {
  const { idAlumno, idSemestre, idHorario, idEntregableAlumno} = useParams();
    const navigate = useNavigate();
    const [modalApproved, setModalApproved] = useState<boolean>(false);
  const handleClick = () => {
    navigate(`/alumnos/${idAlumno}/semestre/${idSemestre}/horario/${idHorario}/view`);
  };
  const handleClickExhibit = () =>{
    navigate(`/alumnos/alumno/${idAlumno}/semestre/${idSemestre}/horario/${idHorario}/entregable/${idEntregableAlumno}/files`);
  }
  const handleClickObservation = () =>{
    navigate(`/alumnos/alumno/${idAlumno}/semestre/${idSemestre}/horario/${idHorario}/entregable/${idEntregableAlumno}/observation`);
  }
  const handleClickApproved = () =>{
    setModalApproved(true);
  }

    const [detailDelivery, setDetailDelivery] = useState<Entregable>();
    // if(!parseInt(idEntregableAlumno ?? "") ) return (<ErrorPage/>);
    // if (!parseInt(idEntregable ?? "")) return <ErrorPage />;
    const { roleName }: IUserData = useSelector((state: any) => state.user);
    const [loadingDeliverable, setLoadingDeliverable] = useState<boolean>(true);
    const dispatch = useDispatch();
    const [cambioFirmado, setCambioFirmado] = useState<boolean>(false);
  
    const getDetailDeliverable = async () => {
      setLoadingDeliverable(true);
      await axiosClient()
        .get(
          `entregable_alumnos/obtener_datos_completos/?id_entregable_alumno=${idEntregableAlumno}`
        )
        .then((response) => {
          const data = response.data;
          setDetailDelivery(data);
          console.log(data);
        })
        .catch((error) => {
          console.log(error);
        });
      setLoadingDeliverable(false);
    };

    useEffect(()=>{
      getDetailDeliverable();
    },[cambioFirmado]);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 600);
    };

    window.addEventListener("resize", checkIfMobile);
    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);

  const getDownloadArch = async (
    id_archivo: number,
    nombre: string,
    tipo: string
  ) => {
    try {
      // console.log(id_archivo, nombre);
      const response = await axiosClient().get(`/archivos/${id_archivo}`, {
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

  function RenderDoc() {
    return (
      detailDelivery?.archivos_recursos &&
      detailDelivery?.archivos_recursos.length > 0 ? (
      detailDelivery?.archivos_recursos.map((item) =>(
        <>
          <Button
            sx={{
              display: "flex",
              flexDirection: "row",
              border: "1px solid rgba(148, 155, 166, 0.50)",
              borderRadius: "var(--borderRadius, 4px)",
              padding: "5px",
            }}
            onClick={() => {
              getDownloadArch(item.id_archivo, item.nombre, item.tipo);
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
                  textTransform: "none"
                }}
              >
                {item.tipo}
              </Typography>
            </div>
        </Button>
        </>
      ))):
      <></>
    );
  }

  const handleCloseModal = () => {
    setModalApproved(false);
  };

  return (
    <>
      {!loadingDeliverable ?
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
                py: 2,
                display: "flex",
                flexDirection: "row",
                marginBottom: "-15px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "6%",
                  marginRight: "10px",
                }}
              >
                <div
                  style={{
                    ...courseStyle.iconCourseInstruct,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <FileText fontSize="18px" color="white" />
                </div>
              </div>

              <Box
                sx={{ marginTop: "0px", backgroundColor: "white", width: "100%" }}
              >
                <Box
                  sx={{
                    px: 0,
                    py: 2,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems:"center"
                  }}
                >
                  <Box>
                    <Typography variant={"h6"} sx={{ fontWeight: 600 }}>
                      {detailDelivery?.titulo}
                    </Typography>
                    <Typography sx={{color:"var(--Primary, #1C2536)", fontSize:"13px", fontWeight:"500"}}>
                      {detailDelivery?.alumno[0].nombre + ' ' + detailDelivery?.alumno[0].apellido_paterno+
                      ' ' + detailDelivery?.alumno[0].apellido_materno}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Button
                      variant="outlined"
                      color="primary"
                      sx={{
                        textTransform: 'capitalize'
                      }}
                      onClick={() => {
                        handleClick();
                      }}
                    >
                      Regresar
                    </Button>
                  </Box>
                </Box>
              </Box>
            </Box>

            <Box
              sx={{
                height: "2px",
                backgroundColor: colorConfigs.secondary,
                m: 1,
                mt: 0,
              }}
            ></Box>
          </Box>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              width: isMobile ? "92%" : "70%",
              marginRight: "0px",
              marginLeft: "5%",
              maxHeight: "auto",
              minHeight: "auto",
            }}
          >
            <Box sx={{ px: 3, py: 2, marginTop: "-10px" }}>
              <div>
                <Typography
                  variant={"h6"}
                  sx={{ fontWeight: 600, marginTop: "10px", marginBottom:"10px" }}
                >
                  Información del documento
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
              </div>

              {detailDelivery?.descripcion?
              <>
                <Typography
                  variant="body1"
                  sx={{
                    textAlign: "justify",
                    marginTop: "15px",
                    fontSize: "14px",
                    marginBottom:"10px"
                  }}
                >
                  {detailDelivery?.descripcion}
                </Typography>
              </>
              :
              <></>
              }
            </Box>

            <Box
              sx={{
                px: 3,
                py: 0,
                marginTop: "0px",
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 2,
                marginBottom: "20px",
              }}
            >
              {RenderDoc()}
            </Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              flex: isMobile ? "none" : 1,
              flexDirection: "column",
              alignItems: isMobile ? "center" : "flex-end",
              justifyContent: isMobile ? "center" : "flex-start",
              width: isMobile ? "99%" : "24%",
              marginLeft: isMobile ? "10px" : "2px",
              marginRight: isMobile ? "0px" : "8px",
              marginTop: "18px",
            }}
          >
            <Paper
              elevation={3}
              style={{
                padding: "16px",
                marginBottom: "16px",
                marginRight: "0px",
                display: "flex",
                flexDirection: "column",
                width: "80%",
                alignItems: "center",
                marginTop: isMobile ? "0px" : "0px",
              }}
            >
              <Box sx={{ width: "100%", display:"flex", flexDirection:"row", justifyContent:"space-between", alignItems:"center",
              marginBottom:"10px", }}>
                <Typography
                  style={{
                    fontSize: "16px",
                    fontWeight: "400",
                    textAlign: "left",
                  }}
                >
                  Entrega
                </Typography>
                {detailDelivery?.estado?
                  detailDelivery.estado==="APROBADO" || detailDelivery.estado==="REVISADO"?
                  <Typography sx={{width: "76px", height:"4px", padding:"10px", borderRadius:"var(--borderRadius, 4px)",
                  background:"var(--Success, #19AF66)", display:"flex", alignItems:"center", justifyContent:"center",
                  color:"var(--Wnite, #FFF)", fontSize:"11px", fontWeight:"600"}}>
                    {detailDelivery.estado}
                  </Typography>
                  :
                  detailDelivery.estado==="ASIGNADO"?
                    <Typography sx={{width: "76px", height:"4px", padding:"10px", borderRadius:"var(--borderRadius, 4px)",
                    background:"#F0AE19", display:"flex", alignItems:"center", justifyContent:"center",
                    color:"var(--Wnite, #FFF)", fontSize:"11px", fontWeight:"600"}}>
                      {detailDelivery.estado}
                    </Typography>
                    :
                    detailDelivery.estado==="ENTREGADO"?
                      <Typography sx={{width: "76px", height:"4px", padding:"10px", borderRadius:"var(--borderRadius, 4px)",
                      background:"#0A819B", display:"flex", alignItems:"center", justifyContent:"center",
                      color:"var(--Wnite, #FFF)", fontSize:"11px", fontWeight:"600"}}>
                        {detailDelivery.estado}
                      </Typography>
                      :
                      detailDelivery.estado==="OBSERVADO"?
                      <Typography sx={{width: "76px", height:"4px", padding:"10px", borderRadius:"var(--borderRadius, 4px)",
                      background:"var(--Danger, #C11D1D)", display:"flex", alignItems:"center", justifyContent:"center",
                      color:"var(--Wnite, #FFF)", fontSize:"11px", fontWeight:"600"}}>
                        {detailDelivery.estado}
                      </Typography>
                      :<></>
                :
                <></>
                }
                
              </Box>

              {detailDelivery?.archivos_alumno && detailDelivery.archivos_alumno.length>0?
              detailDelivery.archivos_alumno.map((item)=>(
                <>
                <Box
                sx={{marginTop: "5px", width:"100%", display:"flex"}}
                >
                  <Button
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      border: "1px solid rgba(148, 155, 166, 0.50)",
                      borderRadius: "var(--borderRadius, 4px)",
                      padding: "5px",
                      width:"100%",
                    }}
                    onClick={() => {
                      getDownloadArch(item.id_archivo, item.nombre, item.tipo);
                    }}
                  >
                    <div style={{display:"flex", flexDirection:"row", width:"100%"}}>
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <Files style={{ fontSize: "20px" }} />
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          marginLeft: "10px",
                          minWidth:"80%",
                          maxWidth:"80%",
                        }}
                      >
                        <Typography
                          variant="body1"
                          sx={{
                            textAlign: "left",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            width: "100%",
                          }}
                        >
                          {item.nombre}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: "14px",
                            textAlign: "left",
                            width: "100%",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.tipo}
                        </Typography>
                      </div>
                    </div>
                    {detailDelivery.firmado?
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
                </Box>
              </>
              ))
              :
              <></>
              }

              {detailDelivery?.estado != "ASIGNADO"?
              <>
                <Box sx={{display:"flex", justifyContent:"flex-end", width:"98%", }}>
                  <Link onClick={handleClickExhibit} style={{ textDecoration: 'underline', cursor: 'pointer', color:"#000",marginTop:"10px",
                  marginBottom:"10px", fontSize:"14px", fontWeight:"600" }}>
                      Ver documentos
                  </Link>
                </Box>
                {!(detailDelivery?.estado === "APROBADO" || detailDelivery?.estado === "REVISADO")?
                <>
                  <Box sx={{marginTop:"0px", marginBottom:"10px", width:"90%"}}>
                    <Button sx={{width:"100%", height:"40px", textAlign:"center",
                    color:"#FFF", backgroundColor:"var(--Primary, #1C2536)", border:"1px solid var(--Primary, #1C2536)",
                    borderRadius:"var(--borderRadius, 4px)", fontWeight: "500", fontSize:"14px", marginBottom:"12px",
                    '&:hover': { backgroundColor: 'var(--Primary, #1C2536)'}}}
                    onClick={handleClickApproved}
                    >
                        Aprobar
                    </Button>
                    <Button
                    sx={{width:"100%", height:"40px",textAlign:"center", color:"var(--Danger, #C11D1D)",
                    borderRadius: "var(--borderRadius, 4px)", border:"1px solid var(--Danger, #C11D1D)",
                    fontWeight: "500", fontSize:"14px"}}
                    onClick={handleClickObservation}
                    >
                        Observar
                    </Button>
                  </Box>
                </>
                :
                <></>}
              </>
              :
              <></>}
            </Paper>
          </Box>
          {modalApproved && <ModalAuthorization setModalApproved={setModalApproved} entregableAlumno={idEntregableAlumno}
          estado={detailDelivery?.estado?detailDelivery?.estado:""} onCloseOutside={handleCloseModal} 
          cambioFirmado={cambioFirmado} setCambioFirmado={setCambioFirmado}/>}
        </div>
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
  )
}

// toast.success("Se guardó correctamente");
// localStorage.setItem("successMessage", "Se guardó correctamente");