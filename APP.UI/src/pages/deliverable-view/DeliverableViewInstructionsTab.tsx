import React, { useEffect, useState } from "react";
import {
  Calendar,
  CalendarWeekFill,
  FileText,
  Files,
  Folder2,
} from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";
import { TabLayout } from "../TabLayout";
import { Box, Button, CircularProgress, Divider, Paper, Typography } from "@mui/material";
import colorConfigs from "../../configs/colorConfigs";
import { FiletypeDocx } from "react-bootstrap-icons";
import { axiosClient } from "../../services/axiosClient";
import { useNavigate, useParams } from "react-router-dom";
import { IUserData } from "../../context/slices/userSlice";
import { useSelector } from "react-redux";
import { REACT_APP_API_URL } from "../../constants";
import { ErrorPage } from "../ErrorPage";

interface GrupoInfo {
  id_grupo: number;
  nombre_grupo: string;
  minimo_horas: number;
  maximo_horas: number;
  cursoxsemestre: number;
}

interface EntregablePorGrupo {
  fecha_inicio: string;
  fecha_fin: string;
  entregable: number;
  grupo: number;
  grupo_info: GrupoInfo;
}

interface ObjetoRubro {
  activo: boolean;
  descripcion: string;
  entregable: number;
  id_rubro: number;
  puntaje: number;
  titulo: string;
}

interface rubricaForm {
  title: string;
  score: number;
  description: string;
}

interface Deliverable {
  id_entregable: number;
  fecha_inicio: string;
  fecha_fin: string;
  depende_grupo: boolean;
  es_calificable: boolean;
  tipo_archivo_aceptado: string;
  titulo: string;
  descripcion: string | null;
  es_formulario: boolean;
  puntaje_max: number;
  rubrica: string;
  acepta_avances: boolean;
  tipo_entregable: string;
  entregablexgrupos: EntregablePorGrupo[];
  archivos: Archivo[]; // Tipo de datos para los archivos, puedes ajustarlo según tus necesidades
  seccion_entregable: number;
  rubros: ObjetoRubro[];
}

interface Archivo {
  entregable_alumno: number | null;
  fecha_carga: string;
  id_archivo: number;
  nombre: string;
  respuesta_pregunta: string | null;
  tipo_archivo: string;
  token_verificacion: number | null;
}

interface countDeli {
  entregados: number;
  no_entregados: number;
  suma: number;
  grupo: string;
}

interface ApiResponse {
  [grupo: string]: countDeli;
}

interface FileData {
  entregados: number;
  no_entregados: number;
}

export default function DeliverableViewInstructionsTab() {
  const navigate = useNavigate();
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);
  const [countDeliverableTotal, setCountDeliverableTotal] = useState<FileData>();

  const { idCurso, idEntregable } = useParams();
  if(!parseInt(idEntregable ?? "") && !parseInt(idCurso ?? "")) return (<ErrorPage/>);
  // if (!parseInt(idEntregable ?? "")) return <ErrorPage />;

  const [detailInstruc, setDetailInstruc] = useState<Deliverable>();
  const [countDeliverable, setCountDeliverable] = useState<countDeli[]>([]);
  const [loadingDeliverable, setLoadingDeliverable] = useState<boolean>(true);

  const getDetailDeliverable = async () => {
    await axiosClient()
      .get(`entregables/${idEntregable}/`)
      .then((response) => {
        const data = response.data;
        setDetailInstruc(data);
        console.log(data);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  
  const getCountDeliverable = async () => {
    if(detailInstruc){
      setLoadingDeliverable(true);
      console.log(detailInstruc);
      if(detailInstruc?.entregablexgrupos && detailInstruc.entregablexgrupos.length>0){
        await axiosClient()
        .get<ApiResponse>(
          `/entregables/mostrar_entregas/?id_entregable=${idEntregable}`
        )
        .then((response) => {
          const data: ApiResponse = response.data;

          const transformedData = Object.entries(data).map(([grupo, valores]) => {
            const { entregados, no_entregados } = valores;
            const suma = entregados + no_entregados;
            return {
              grupo,
              entregados: valores.entregados,
              no_entregados: valores.no_entregados,
              suma,
            };
          });
          console.log(transformedData)

          setCountDeliverable((prevCountDeliverable) => {
            const newElements = transformedData.filter((newElement) => {
              // Filtrar elementos que ya existen en el estado
              return !prevCountDeliverable.some((existingElement) => existingElement.grupo === newElement.grupo);
            });
          
            // Clonar el array existente y agregar los nuevos elementos al final
            return [...prevCountDeliverable, ...newElements];
          });

          // setCountDeliverable(transformedData);
          console.log(data);
        })
        .catch((error) => {
          console.log(error);
        })
        .finally(() => {
          setLoadingDeliverable(false);
          console.log(countDeliverable);
        });
      }else{
        await axiosClient()
        .get(
          `/entregables/mostrar_entregas/?id_entregable=${idEntregable}`
        )
        .then((response) => {
          const data: FileData = response.data;
          setCountDeliverableTotal(data);
          console.log(data);
        })
        .catch((error) => {
          console.log(error);
        })
        .finally(() => {
          setLoadingDeliverable(false);
        });
      }
    }
  };

  useEffect(() => {
    getDetailDeliverable();
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 680);
    };

    window.addEventListener("resize", checkIfMobile);
    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);

  useEffect(()=>{
    setCountDeliverable([]);
    getCountDeliverable();
  },[detailInstruc]);

  const getDownloadArch = async (
    id_archivo: number,
    nombre: string,
    tipo: string
  ) => {
    try {
      const response = await axiosClient().get(`archivos/${id_archivo}/`, {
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

  const formatDate = (isoDateString: string) => {
    const fechaHora = new Date(isoDateString);
    fechaHora.setDate(fechaHora.getDate());
    const dia = fechaHora.getDate();
    const mes = fechaHora.toLocaleString("es", { month: "long" });

    return `${dia} de ${mes},`;
  };

  const formatHours = (isoDateString: string) => {
    const fechaHora = new Date(isoDateString);
    fechaHora.setHours(fechaHora.getHours());
    const horas = String(fechaHora.getHours()).padStart(2, "0");
    const minutos = String(fechaHora.getMinutes()).padStart(2, "0");
    const segundos = String(fechaHora.getSeconds()).padStart(2, "0");

    return `${horas}:${minutos}:${segundos}`;
  };

  const handleClick = () => {
    console.log(countDeliverable);
    navigate(`/cursos/${idCurso}/view/entregables`);
  };

  const handleDownload = (archivo: Archivo) => {
    const archivoJSON = JSON.stringify(archivo);

    // Crea un Blob con la cadena JSON y establece el tipo de archivo
    const blob = new Blob([archivoJSON], { type: "application/json" });

    // Crea una URL para el Blob
    const url = window.URL.createObjectURL(blob);

    // Crea un elemento <a> para descargar el archivo
    const a = document.createElement("a");
    a.href = url;
    a.download = `${archivo.nombre}${archivo.tipo_archivo}`; // Establece un nombre de archivo para la descarga

    // Simula el clic en el elemento <a> para iniciar la descarga
    document.body.appendChild(a);
    a.click();

    // Limpia la URL del objeto
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  function RenderDiv() {
    return detailInstruc?.archivos && detailInstruc?.archivos.length > 0
      ? detailInstruc.archivos.map((arch) => (
          <Button
            sx={{
              display: "flex",
              flexDirection: "row",
              border: "1px solid rgba(148, 155, 166, 0.50)",
              borderRadius: "var(--borderRadius, 4px)",
              padding: "5px",
            }}
            onClick={() => {
              getDownloadArch(arch.id_archivo, arch.nombre, arch.tipo_archivo);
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
              <Typography variant="body1" sx={{
                textAlign: "left",
                width: "70%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {arch.nombre}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: "14px", textAlign: "left",
                  width: "50%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {arch.tipo_archivo}
              </Typography>
            </div>
          </Button>
        ))
      : "";
  }

  // function convertirCadenaAObjeto(cadenaJson: string): rubricaForm[] {
  //   try {
  //     const objetosRubro: any[] = JSON.parse(cadenaJson);
  //     return objetosRubro;
  //   } catch (error) {
  //     console.error("Error al convertir la cadena JSON:", error);
  //     return [];
  //   }
  // }

  // const objetosRubro = detailInstruc
  //   ? convertirCadenaAObjeto(detailInstruc?.rubrica)
  //   : "";
  //   // console.log(detailInstruc?.entregablexgrupos);

  // if (!Array.isArray(objetosRubro)) {
  //   console.error("Error al obtener el arreglo de objetosRubro.");
  //   return null;
  // }

  const contenidoDiv = detailInstruc?.rubros.map((objeto) => (
    <Box
      sx={{
        padding: "20px 20px 20px 20px",
        border: "1px solid rgba(148, 155, 166, 0.50)",
        borderRadius: "var(--borderRadius, 4px)",
        marginBottom: "20px",
      }}
    >
      <Typography
        variant="subtitle1"
        sx={{
          textAlign: "justify",
          fontSize: "14px",

          fontWeight: 600,
          marginBottom: "5px",
        }}
      >
        {objeto.titulo}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          textAlign: "justify",
          fontSize: "14px",
          fontWeight: 400,
        }}
      >
        {objeto.descripcion}
      </Typography>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Typography
          variant="subtitle1"
          sx={{
            textAlign: "justify",
            fontSize: "14px",

            fontWeight: 600,
          }}
        >
          Puntaje: {objeto.puntaje ? Math.floor(objeto.puntaje) : "-"} puntos
        </Typography>
      </div>
    </Box>
  ));

  return (
    <>
      {!loadingDeliverable ? (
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
                  {detailInstruc?.es_formulario? <FileText fontSize="18px" color="white" /> 
                  : <Folder2 fontSize="18px" color="white"/>}
                </div>
                <Typography
                  variant={"h6"}
                  sx={{ fontWeight: 600, color: "#6365D9", fontSize: "8px" }}
                >
                  {detailInstruc?.es_formulario? "FORMULARIO" : "ENTREGABLE"}
                </Typography>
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
                  }}
                >
                  <Box>
                    <Typography variant={"h6"} sx={{ fontWeight: 600, fontSize:"18px" }}>
                      {detailInstruc ? detailInstruc.titulo : "Cargando..."}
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
                        textTransform: "none",
                      }}
                      onClick={() => {
                        handleClick();
                      }}
                    >
                      Volver a entregables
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
              marginTop: "10px",
              maxWidth: "100%",
              minWidth: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: isMobile ? "100%" : "70%",
                marginRight: "10px",
                marginLeft: "5%",
              }}
            >
              {detailInstruc?.descripcion?
              <>
                <Box
                sx={{ px: 3, py: 2, marginTop: "-10px", marginBottom: "10px" }}
              >
                {/* <Typography variant="h6">PRESENTACIÓN FINAL</Typography> */}
                <Typography variant="body1" sx={{ textAlign: "justify", fontSize:"16px" }}>
                  {detailInstruc
                    ? detailInstruc.descripcion
                    : "No se tiene descripción"}
                </Typography>
              </Box>
              </>
              :
              <></>
            }

              <Box
                sx={{
                  px: 3,
                  py: 0,
                  marginTop: "0px",
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 2,
                }}
              >
                <RenderDiv />
              </Box>

              <Box
                sx={{
                  top: detailInstruc?.descripcion? "50px":"0px",
                  backgroundColor: "white",
                  zIndex: 100,
                }}
              >
                <Box
                  sx={{
                    px: 3,
                    py: detailInstruc?.descripcion? 2 : 0,
                    display: "flex",
                    flexDirection: "column",
                    marginBottom: detailInstruc?.descripcion? "-15px" : "0px",
                  }}
                >
                  <Box>
                    <Typography
                      variant={"h6"}
                      sx={{
                        fontWeight: 600,
                        fontSize: "16px",
                      }}
                    >
                      {"Rúbrica"}
                    </Typography>
                  </Box>

                  <Box sx={{ marginTop: "-15px" }}>
                    <Typography
                      sx={{
                        fontWeight: 400,
                        fontSize: "15px",

                        display: "flex",
                        justifyContent: "flex-end",
                      }}
                    >
                      {detailInstruc?.puntaje_max} puntos
                    </Typography>
                  </Box>
                </Box>
                <Box
                  sx={{
                    height: "2px",
                    backgroundColor: colorConfigs.secondary,
                    m: 3,
                    mt: 0,
                  }}
                ></Box>
              </Box>

              <Box
                sx={{
                  px: 3,
                  py: 0,
                  maxHeight: "auto",
                  minHeight: "auto",
                }}
              >
                {
                  detailInstruc?.rubros && detailInstruc?.rubros.length>0?
                  (
                    contenidoDiv
                  )
                  :
                  (
                    <div style={{fontSize:"15px"}}>
                      No se tiene rúbrica disponible.
                    </div>
                  )
                }
              </Box>
            </div>

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                width: isMobile ? "95%" : "25%",
                alignItems: "flex-end",
                marginRight: "8px",
                marginTop: isMobile ? "0px" : "5px",
              }}
            >
              {
                detailInstruc?.entregablexgrupos && detailInstruc?.entregablexgrupos.length>0?
                (
                  detailInstruc?.entregablexgrupos.map((entrGroup, index) => (
                    <Paper
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        padding: "15px 21px 5px 21px",
                        maxHeight: "227px",
                        minHeight: "227px",
                        width: "85%",
                        marginBottom: "10px",
                      }}
                    >
                      <Typography sx={{ fontSize: "16px", fontWeight: "500" }}>
                        {entrGroup.grupo_info.nombre_grupo}
                      </Typography>
      
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "center",
                          marginTop: "20px",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            width: "50%",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            marginRight: "10px",
                          }}
                        >
                          <CalendarWeekFill style={{ fontSize: "30px" }} />
                          <Typography
                            style={{
                              color: "var(--Primary, #1C2536)",
                              fontSize: "12px",
                              fontWeight: "800",
                              marginTop: "5px",
                              marginBottom: "8px",
                            }}
                          >
                            INICIO
                          </Typography>
                          <Typography>
                            {formatDate(entrGroup.fecha_inicio)}
                          </Typography>
                          <Typography>
                            {formatHours(entrGroup.fecha_inicio)}
                          </Typography>
                        </Box>
      
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            width: "50%",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                          }}
                        >
                          <Calendar style={{ fontSize: "30px" }} />
                          <Typography
                            style={{
                              color: "var(--Primary, #1C2536)",
                              fontSize: "12px",
                              fontWeight: "800",
                              marginTop: "5px",
                              marginBottom: "8px",
                            }}
                          >
                            FIN
                          </Typography>
                          <Typography>
                            {formatDate(entrGroup.fecha_fin)}
                          </Typography>
                          <Typography>
                            {formatHours(entrGroup.fecha_fin)}
                          </Typography>
                        </Box>
                      </Box>
      
                      <Divider
                        sx={{
                          border: "1px solid black",
                          marginTop: "10px",
                          marginBottom: "10px",
                        }}
                      />
      
                      <Box sx={{ display: "flex", flexDirection: "row" }}>
                        <Typography
                          sx={{
                            color: "rgba(0, 0, 0, 0.70)",
                            fontSize: "30px",
                            fontWeight: "400",
                            width: "50%",
                            textAlign: "center",
                          }}
                        >
                          {countDeliverable.find(item => item.grupo == entrGroup.grupo_info.nombre_grupo)?.entregados || 0 }/
                          {countDeliverable.find(item => item.grupo == entrGroup.grupo_info.nombre_grupo)?.suma || 0 }
                        </Typography>
                        <Typography
                          sx={{
                            width: "50%",
                            textAlign: "center",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          ENTREGAS REALIZADAS
                        </Typography>
                      </Box>
                    </Paper>
                  ))
                )
                :
                (
                  <Paper
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        padding: "15px 21px 5px 21px",
                        maxHeight: "227px",
                        minHeight: "227px",
                        width: "85%",
                        marginBottom: "10px",
                      }}
                    >
                      <Typography sx={{ fontSize: "16px", fontWeight: "500" }}>
                        Todos los grupos
                      </Typography>
                      
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "center",
                          marginTop: "20px",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            width: "50%",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                            marginRight: "10px",
                          }}
                        >
                          <CalendarWeekFill style={{ fontSize: "30px" }} />
                          <Typography
                            style={{
                              color: "var(--Primary, #1C2536)",
                              fontSize: "12px",
                              fontWeight: "800",
                              marginTop: "5px",
                              marginBottom: "8px",
                            }}
                          >
                            INICIO
                          </Typography>
                          <Typography>
                            {detailInstruc?.fecha_inicio?formatDate(detailInstruc?.fecha_inicio):"No tiene fecha inicio"}
                          </Typography>
                          <Typography>
                            {detailInstruc?.fecha_inicio?formatHours(detailInstruc?.fecha_inicio):""}
                          </Typography>
                        </Box>
      
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            width: "50%",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                          }}
                        >
                          <Calendar style={{ fontSize: "30px" }} />
                          <Typography
                            style={{
                              color: "var(--Primary, #1C2536)",
                              fontSize: "12px",
                              fontWeight: "800",
                              marginTop: "5px",
                              marginBottom: "8px",
                            }}
                          >
                            FIN
                          </Typography>
                          <Typography>
                            {detailInstruc?.fecha_fin?formatDate(detailInstruc?.fecha_fin):"No tiene fecha fin"}
                          </Typography>
                          <Typography>
                            {detailInstruc?.fecha_fin?formatHours(detailInstruc?.fecha_fin):""}
                          </Typography>
                        </Box>
                      </Box>

                      <Divider
                        sx={{
                          border: "1px solid black",
                          marginTop: "10px",
                          marginBottom: "10px",
                        }}
                      />

                      <Box sx={{ display: "flex", flexDirection: "row" }}>
                        <Typography
                          sx={{
                            color: "rgba(0, 0, 0, 0.70)",
                            fontSize: "30px",
                            fontWeight: "400",
                            width: "50%",
                            textAlign: "center",
                          }}
                        >
                          {countDeliverableTotal?.entregados??0}
                          /
                          {((countDeliverableTotal?.entregados ?? 0) + (countDeliverableTotal?.no_entregados ?? 0))}
                        </Typography>
                        <Typography
                          sx={{
                            width: "50%",
                            textAlign: "center",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          ENTREGAS REALIZADAS
                        </Typography>
                      </Box>
                    </Paper>
                )
              }
            </Box>
          </div>
        </>
      ) : (
        <Box
          sx={{ display: "flex", justifyContent: "center", marginTop: "100px" }}
        >
          <CircularProgress />
        </Box>
      )}
    </>
  );
}
