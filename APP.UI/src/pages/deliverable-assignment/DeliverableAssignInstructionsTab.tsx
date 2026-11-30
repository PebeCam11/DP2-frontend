import {
  FileText,
  FiletypeDocx,
  Calendar3,
  HourglassSplit,
  CheckSquareFill,
  ExclamationTriangleFill,
  CalendarWeekFill,
  Calendar,
  Files,
  Folder2,
} from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Input,
  List,
  ListItem,
  Paper,
  Typography,
} from "@mui/material";
import { axiosClient } from "../../services/axiosClient";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import colorConfigs from "../../configs/colorConfigs";
import { IUserData } from "../../context/slices/userSlice";
import { useSelector } from "react-redux";
import { AxiosError, AxiosResponse } from "axios";
import { toast } from "react-toastify";
import { ErrorPage } from "../ErrorPage";
import { DeliverableAssignWorkRowComponents } from "./components/DeliverableAssignWorkRowComponents";
import DeliverableAssignInfoRowComponents from "./components/DeliverableAssignInfoRowComponents";
import { changeLoading } from "../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { axiosClientBlob } from "../../services/axiosClientBlob";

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
  archivos_retro: Archivo_Retro[];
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

interface Archivo_Retro{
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

interface Archivo {
  id_archivo: number;
  nombre: string;
  tipo: string;
}

interface FileData {
  id: number;
  modo: number;
  archivos: File[];
}

export const DeliverableAssignInstructionsTab = () => {
  const navigate = useNavigate();
  const [detailInstruc, setDetailInstruc] = useState<Entregable>();
  const { idCurso, idEntregable } = useParams();
  if(!parseInt(idEntregable ?? "") && !parseInt(idCurso ?? "")) return (<ErrorPage/>);
  // if (!parseInt(idEntregable ?? "")) return <ErrorPage />;
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const [archive, setArchive] = useState<FileData>();
  const [loadingDeliverable, setLoadingDeliverable] = useState<boolean>(true);
  const [optionDelivered, setOptionDelivered] = useState<boolean>(false);
  const [delivered, setDelivered] = useState<boolean>(false);
  const [changeState, setChangeState] = useState<boolean>(false);
  const dispatch = useDispatch();
  const [lastChangeState, setLastChangeState] = useState<any>(changeState);
  const [entryDeliverDocument, setEntryDeliverDocument] = useState<boolean>(false);

  const getDetailDeliverable = async (changeState:boolean) => {
    if(lastChangeState != changeState) dispatch(changeLoading({ loading: true }));
    else if(lastChangeState == changeState) setLoadingDeliverable(true);
    await axiosClient()
      .get(
        `entregable_alumnos/obtener_datos_completos/?id_entregable_alumno=${idEntregable}`
      )
      .then((response) => {
        const data = response.data;
        setDetailInstruc(data);
        console.log(data);
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        if(lastChangeState != changeState) dispatch(changeLoading({ loading: false }));
        else if(lastChangeState == changeState) setLoadingDeliverable(false);
        detailInstruc?.archivos_alumno && detailInstruc.archivos_alumno.length>0? setDelivered(true):"";
        if(detailInstruc?.estado=="ASIGNADO") setDelivered(false);
        else if(detailInstruc?.estado=="ENTREGADO") setDelivered(true);
      });
    if(lastChangeState != changeState) setLastChangeState(changeState);
  };

  const getArchivos = async () => {
    if(detailInstruc?.archivos_alumno && detailInstruc.archivos_alumno.length>0){
      try{
        let filenames = detailInstruc.archivos_alumno;

        console.log(filenames);

        const fileResponses = await Promise.all(
          filenames.map(async (filename: any) => {
            const response = await axiosClientBlob().get('/archivos/' + filename.id_archivo);
            let response1 =  new Blob([response.data]);
            return response1;
          })
        );

        console.log(fileResponses);

        const archivos = fileResponses.map(({ filename, index }: any) => {
          console.log(detailInstruc?.archivos_alumno[index]);
          const fileName = detailInstruc.archivos_alumno[index].nombre + detailInstruc.archivos_alumno[index].tipo;
          console.log(filename);
          return new File([filename], fileName);
        });
        console.log(archivos);
      
        let fileInfo = archivos.map((arch,index) => ({
          file: arch,
          id: '',
          name: detailInstruc?.archivos_alumno[index].nombre??''+detailInstruc?.archivos_alumno[index].tipo,
          size: arch.size,
          type: detailInstruc?.archivos_alumno[index].tipo,
          estado: '',
        }));
        console.log(fileInfo[0].file);
        setUploadedFileNames(fileInfo);
        console.log(fileInfo);
      } catch (error) {
        toast.error("Error al obtener archivos");
      }
    }
  }

  useEffect(()=>{
    getDetailDeliverable(changeState);
    // getArchivos();
    // getArchivosRetroalimentacion();
  },[changeState, entryDeliverDocument]);

  useEffect(() => {
    if (detailInstruc?.archivos_alumno && detailInstruc.archivos_alumno.length > 0) {
      setDelivered(true);
    } else {
      setDelivered(false);
    }
  
    if (detailInstruc?.estado === "ENTREGADO") {
      setDelivered(true);
    } else if (detailInstruc?.estado === "ASIGNADO") {
      setDelivered(false);
    }
  }, [detailInstruc]);

  useEffect(() => {
    functionAssignWork(delivered);
  }, [delivered]);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 680);
    };

    window.addEventListener("resize", checkIfMobile);
    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);

  const handleClick = () => {
    navigate(`/cursos/${idCurso}/view/entregables`);
  };

  const handleDownload = async (archivo: File) => {
    console.log(archivo);
    const blob = new Blob([archivo], { type: archivo.type });
    const url = window.URL.createObjectURL(blob);

    // Crea un elemento <a> para descargar el archivo
    const a = document.createElement("a");
    a.href = url;
    a.download = archivo.name;

    // Simula el clic en el elemento <a> para iniciar la descarga
    document.body.appendChild(a);
    a.click();

    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };
  const handleDownloadArchivo = async (archivo: Archivo) => {
    const archivoJSON = JSON.stringify(archivo);

    // Crea un Blob con la cadena JSON y establece el tipo de archivo
    const blob = new Blob([archivoJSON], { type: "application/json" });

    // Crea una URL para el Blob
    const url = window.URL.createObjectURL(blob);

    // Crea un elemento <a> para descargar el archivo
    const a = document.createElement("a");
    a.href = url;
    a.download = `${archivo.nombre}${archivo.tipo}`; // Establece un nombre de archivo para la descarga

    // Simula el clic en el elemento <a> para iniciar la descarga
    document.body.appendChild(a);
    a.click();

    // Limpia la URL del objeto
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const [uploadedFileNames, setUploadedFileNames] = useState<any>([]);

  const [uploadedFileNamesRetro, setUploadedFileNamesRetro] = useState<any>([]);

  function obtenerArchivosRetro(entregable: Entregable): Archivo_Retro[] {
    const archivosRetro: Archivo_Retro[] = entregable.retroalimentacion.flatMap(
      (retro) => retro.archivos_retro
    );
    return archivosRetro;
  }

  const archivosRetro: Archivo_Retro[] = detailInstruc? obtenerArchivosRetro(detailInstruc):[];

  const getArchivosRetroalimentacion = async () => {
    if(archivosRetro && archivosRetro.length>0){
      try{
        let filenames = archivosRetro;
        const fileResponses = filenames? await Promise.all(
          filenames.map(async (filename: Archivo_Retro) => {
            const response = await axiosClientBlob().get('/archivos/' + filename.id_archivo);
            let response1 =  new Blob([response.data]);
            return response1;
          })
        ):"";
        const archivos = Array.isArray(fileResponses)?
        fileResponses.map((filename, index) => {
          const archivoAlumno = archivosRetro[index];
          if (archivoAlumno && archivoAlumno.nombre && archivoAlumno.tipo) {
            const fileName = archivoAlumno.nombre + archivoAlumno.tipo;
            return new File([filename], fileName);
          }
          return null;
        }).filter(archivo => archivo !== null) as File[]:[];
        let fileInfo = archivos.map((arch,index) => ({
          file: arch,
          id: '',
          name: archivosRetro[index].nombre??''+archivosRetro[index].tipo,
          size: arch.size,
          type: archivosRetro[index].tipo,
          estado: '',
        }));
        setUploadedFileNamesRetro(fileInfo);
      } catch (error) {
        console.error(error);
      }
    }
  }

  const descargarArchivo = async(archivo:any) =>{
    try {
      console.log(archivo);
      const documento = new Blob([archivo.file]);
      const nombreArchivo = `${archivo.name}`;
      
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(documento);
      link.setAttribute('download', nombreArchivo);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error(error);
    }
  }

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

  function RenderDiv() {
    return detailInstruc?.archivos_recursos &&
      detailInstruc?.archivos_recursos.length > 0 ? (
      detailInstruc.archivos_recursos.map((arch) => (
        <Button
          sx={{
            display: "flex",
            flexDirection: "row",
            border: "1px solid rgba(148, 155, 166, 0.50)",
            borderRadius: "var(--borderRadius, 4px)",
            padding: "5px",
            height:"50px",
          }}
          onClick={() => {
            getDownloadArch(arch.id_archivo, arch.nombre, arch.tipo);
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
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              width: "70%",
            }}>
              {arch.nombre}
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
                textTransform: "none"
              }}
            >
              {arch.tipo}
            </Typography>
          </div>
        </Button>
      ))
    ) : (
      <div style={{ maxHeight: "0px", minHeight: "0px" }}></div>
    );
  }

  function formatDate(fechaString: string): string {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };

    const date = new Date(fechaString);
    date.setDate(date.getDate());
    const formatoFecha = new Intl.DateTimeFormat("es-ES", options).format(date);

    return formatoFecha;
  }

  const dateFormatFin = detailInstruc
    ? formatDate(detailInstruc?.fecha_fin)
    : "No tiene fecha fin";
  const dateFormatIni = detailInstruc
    ? formatDate(detailInstruc?.fecha_inicio)
    : "No tiene fecha inicio";

  // function convertirCadenaAObjeto(cadenaJson: string): ObjetoRubro[] {
  //   try {
  //       const objetosRubro: any[] = JSON.parse(cadenaJson);
  //       return objetosRubro;
  //   } catch (error) {
  //       console.error("Error al convertir la cadena JSON:", error);
  //       return [];
  //   }
  // }

  // const objetosRubro = detailInstruc? convertirCadenaAObjeto(detailInstruc?.rubrica): "";

  // if (!Array.isArray(objetosRubro)) {
  //   console.error("Error al obtener el arreglo de objetosRubro.");
  //   return null;
  // }

  const sumRubricScore: number | undefined = detailInstruc?.rubrica.reduce(
    (total: number, rubricaElemento) => total + rubricaElemento.rubro_nota,
    0
  );

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);
  const avatar = "ruta/a/imagen.jpg";
  type ContentDivFunction = () => JSX.Element[];

  const contentDiv: ContentDivFunction = () => {
    return (
      detailInstruc?.rubrica.map((objeto, index) => (
        <Box
          sx={{
            marginBottom: "20px",
            border: "1px solid rgba(148, 155, 166, 0.50)",
          }}
        >
          <div style={{ padding: "10px 10px 10px 10px" }}>
            <Typography
              variant="subtitle1"
              sx={{
                textAlign: "justify",
                fontSize: "14px",
                padding: "5px",
                fontWeight: 600,
                marginBottom: "5px",
              }}
            >
              {objeto.rubro_titulo}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                textAlign: "justify",
                fontSize: "14px",
                padding: "5px",
                fontWeight: 400,
              }}
            >
              {objeto.rubro_descripcion}
            </Typography>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Typography
                variant="subtitle1"
                sx={{
                  textAlign: "right",
                  fontSize: "14px",
                  fontWeight: 600,
                  width: "25%",
                  marginRight: "5px",
                }}
              >
                Puntaje: {objeto.rubro_nota ? objeto.rubro_nota : "-"}/
                {objeto.rubro_nota_maxima ? objeto.rubro_nota_maxima : "-"}
              </Typography>
            </div>
          </div>

          {detailInstruc.rubrica[index] && detailInstruc.retroalimentacion[0] ? (
            <>
              <Divider style={{ margin: "0px 0" }} />
              <div
                style={{
                  backgroundColor: "rgba(148, 155, 166, 0.15)",
                  padding: "10px",
                  borderRadius: "4px",
                }}
              >
                <Grid sx={{ display: "flex", flexDirection: "row" }}>
                  {/* Columna para el Avatar */}
                  <Box
                    sx={{
                      maxHeight: "100%",
                      minHeight: "100%",
                      width: "7%",
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      marginTop:"5px"
                    }}
                  >
                    {/* <Avatar
                      alt={`${detailInstruc.retroalimentacion[0].usuario.nombre}'s avatar`}
                      src={avatar}
                      sx={{
                        fontSize: "25px",
                        height: "50px",
                        width: "50px",
                        textAlign: "center",
                      }}
                    /> */}
                    <Avatar alt="Foto de perfil" src={detailInstruc.retroalimentacion[0].usuario.foto?.toString()}
                    sx={{fontSize:"25px", height: "30px", width: "30px", textAlign: "center",}}/>
                  </Box>

                  {/* Columna para el nombre, rol y comentario */}
                  <Grid
                    style={{
                      textAlign: "left",
                      marginLeft: isMobile ? "5px" : "5px",
                    }}
                  >
                    <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
                      {detailInstruc.retroalimentacion[0].usuario.nombre}{" "}
                      {
                        detailInstruc.retroalimentacion[0].usuario
                          .apellido_paterno
                      }{" "}
                      {
                        detailInstruc.retroalimentacion[0].usuario
                          .apellido_materno
                      }
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 600,
                        marginTop: "8px",
                      }}
                    >
                      {detailInstruc.retroalimentacion[0].usuario.rol}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 400,
                        marginTop: "8px",
                      }}
                    >
                      {detailInstruc.rubrica[index]
                        .rubro_obs
                        ? detailInstruc.rubrica[index]
                        .rubro_obs
                        : "Sin comentarios"}
                    </Typography>
                  </Grid>
                </Grid>
              </div>
            </>
          ) : (
            ""
          )}
        </Box>
      )) || []
    );
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File[]>([]);
  const [fileBd, setFileBd] = useState<boolean[]>([]);

  useEffect(() => {
    if (detailInstruc && detailInstruc.archivos_alumno && detailInstruc.archivos_alumno.length > 0) {
      const archivosFiles: File[] = detailInstruc.archivos_alumno.map((archivo) => {
        // Crea un nuevo objeto de tipo File para cada archivo del alumno
        const archivoBlob = new Blob([/* Contenido del archivo, si es necesario */], { type: archivo.tipo });
        const nombreArchivo = archivo.nombre + archivo.tipo;
        return new File([archivoBlob], nombreArchivo, { type: archivo.tipo });
      });

      const archivosBdStatus: boolean[] = archivosFiles.map(() => true);

      setFile(archivosFiles);
      setFileBd(archivosBdStatus);
    }
  }, [detailInstruc]);

  const handleChangeFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const listFile = event.target.files;
    if (listFile) {
      setFile((prevFiles) => {
        const newFile = Array.from(listFile);
        return [...prevFiles, ...newFile];
      });
    }
  };

  const handleDeleteFile = (nameFile: string, index:number) => {
    // Filtra la lista de archivos para excluir el archivo que se desea eliminar
    setFile((prevArchivos) =>
      prevArchivos.filter((archivo, idx) => idx !== index || archivo.name !== nameFile)
    );
    setFileBd((prevFileBd) => prevFileBd.filter((_, idx) => idx !== index));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClickButton = () => {
    if (fileInputRef.current) {
      setFileBd(prevFileBd => [...prevFileBd, false]);
      fileInputRef.current.click();
    }
  };

  const docNormal = () => {
    // if(!delivered){
      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            marginLeft: "0px",
            width: isMobile? "90%":"100%",
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            style={{ display: "none" }}
            onChange={handleChangeFile}
            multiple
          />
          {file && file.length > 0 && (
            <List sx={{ width: "100%" }}>
              {Array.from(file).map((archivo, index) => {
                const partesNombreArchivo = archivo.name.split(".");
                const nombreArchivo = partesNombreArchivo.slice(0, -1).join(".");
                const extensionArchivo = `.${partesNombreArchivo.slice(-1)[0]}`.toLowerCase();
                return (
                  <ListItem key={index}>
                    <Button
                      sx={{
                        marginLeft: "-15px",
                        maxWidth: !delivered && detailInstruc?.estado!="REVISADO" && !isFechaEntregaPasada()? "90%":"110%",
                        minWidth: !delivered && detailInstruc?.estado!="REVISADO" && !isFechaEntregaPasada()? "90%":"110%",
                        display: "flex",
                        flexDirection: "row",
                        textAlign: "left",
                        border: "1px solid rgba(148, 155, 166, 0.50)",
                        borderRadius: "var(--borderRadius, 4px)",
                        justifyContent:"flex-start"
                      }}
                      onClick={() => {
                        fileBd[index] && detailInstruc?.archivos_alumno[index]?.id_archivo !== undefined ?
                            getDownloadArch(
                                detailInstruc?.archivos_alumno[index]?.id_archivo || 0,
                                detailInstruc?.archivos_alumno[index]?.nombre || "",
                                detailInstruc?.archivos_alumno[index]?.tipo || ""
                            ) :
                            handleDownload(archivo);
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", marginLeft:"5px" }}>
                        <Files style={{ fontSize: "20px" }} />
                      </div>
                      <div style={{ width: "60%", marginLeft:"5px" }}>
                        <Typography
                          sx={{
                            marginRight: "0px",
                            textAlign: "left",
                            width: "80%",
                            marginLeft: "10px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <strong>{nombreArchivo}</strong>
                        </Typography>
                        <Typography
                          sx={{
                            marginRight: "15px",
                            textAlign: "left",
                            marginLeft: "10px",
                            width: "50%",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            textTransform: "none"
                          }}
                        >
                          <strong>{extensionArchivo.toLowerCase()}</strong>
                        </Typography>
                      </div>
                    </Button>
  
                    {
                      !delivered && detailInstruc?.estado!="REVISADO" && !isFechaEntregaPasada()?
                      (
                        <Button
                          onClick={() => handleDeleteFile(archivo.name, index)}
                          sx={{
                            minWidth: "18%",
                            backgroundColor: "#D9D9D9",
                            marginLeft: "10px",
                            borderRadius: "100px",
                            minHeight: "30px",
                            maxHeight: "30px",
                            fontSize: "14px",
                            marginRight: "-10px",
                            "&:hover": { backgroundColor: "#D9D9D9" },
                          }}
                        >
                          X
                        </Button>
                      )
                      :
                      <>
  
                      </>
                    }
                  </ListItem>
                );
              })}
            </List>
          )}
          {
            !delivered && detailInstruc?.estado!="REVISADO" && !isFechaEntregaPasada()?
            (
              <Button
                variant="outlined"
                onClick={handleClickButton}
                sx={{ fontSize: "10px" }}
              >
                + Adjuntar entrega
              </Button>
            ):
            ""
          }
        </Box>
      );
    // }else{
    //   return(
    //     <Typography sx={{fontSize:"12.5px", fontWeight:"500"}}>
    //       No se tiene archivos adjuntos
    //     </Typography>
    //   )
    // }
  };

  const DeliverDocument = async () => {
    if(!detailInstruc?.es_form){
      if (idEntregable !== undefined) {
        try{
          let response;
          let archivos = new FormData();
  
          archivos.append('id', idEntregable);
          archivos.append('modo', "1");
  
          file.forEach((arch) => (
            archivos.append('archivos', arch)
          ));
  
          if(detailInstruc?.estado==="ASIGNADO"){
            dispatch(changeLoading({ loading: true }));
            response = await axiosClient().post('/archivos/', archivos, {
              headers: {
                'Content-Type': 'multipart/form-data'
              }
            });
            dispatch(changeLoading({ loading: false }));
            setDelivered(!delivered);
            toast.success("Se guardó correctamente");
            localStorage.setItem("successMessage", "Se guardó correctamente");
            await new Promise(resolve => setTimeout(resolve, 1000));
            setEntryDeliverDocument(!entryDeliverDocument);
            // window.location.replace('');
          }else{
            if(detailInstruc?.estado==="ENTREGADO"){
              setDelivered(false);
              if(optionDelivered){
                dispatch(changeLoading({ loading: true }));
                setOptionDelivered(!optionDelivered);
                response = await axiosClient().patch('/archivos/actualizar_entregables_de_alumno/', archivos, {
                  headers: {
                    'Content-Type': 'multipart/form-data'
                  }
                });
                dispatch(changeLoading({ loading: false }));
                toast.success("Se guardó correctamente");
                localStorage.setItem("successMessage", "Se guardó correctamente");
                await new Promise(resolve => setTimeout(resolve, 1000));
                setEntryDeliverDocument(!entryDeliverDocument);
                // window.location.replace('');
              }else{
                setOptionDelivered(!optionDelivered);
              }
            }
          }
        } catch (error) {
          toast.error("Error en el guardado");
          dispatch(changeLoading({ loading: false }));
        }
      }
    }else{
      dispatch(changeLoading({ loading: true }));
      if(detailInstruc?.estado==="ASIGNADO"){
        let response;
        response = await axiosClient().patch(`entregable_alumnos/actualizar_estado/?id_entregable_alumno=${idEntregable}&nuevo_estado=${"ENTREGADO"}`);
        dispatch(changeLoading({ loading: false }));
        setTimeout(() => {
          setOptionDelivered(false);
        }, 1000);
      }else{
        if(detailInstruc.estado === "ENTREGADO"){
          
          let response;
          response = await axiosClient().patch(`entregable_alumnos/actualizar_estado/?id_entregable_alumno=${idEntregable}&nuevo_estado=${"ASIGNADO"}`);
          dispatch(changeLoading({ loading: false }));
          setTimeout(() => {
            setOptionDelivered(true);
          }, 2000);
        }
      }
      setChangeState(!changeState);
    }
  };

  const formNavigate = () => {
    navigate(`/cursos/${idCurso}/entregable/${idEntregable}/assign/form`);
  };

  const isFechaEntregaPasada = () => {
    const fecha = detailInstruc ? detailInstruc.fecha_fin : "";
    const fechaEntrega = new Date(fecha);
    const fechaActual = new Date();

    // Compara las fechas para determinar si la fecha de entrega ya ha pasado
    return fechaEntrega < fechaActual;
  };

  const functionAssignWork = (value:boolean) =>{
    return detailInstruc ? (
      <DeliverableAssignWorkRowComponents
        isMobile={isMobile}
        dateFormatFin={dateFormatFin}
        dateFormatIni={dateFormatIni}
        delivered={value}
        setDelivered={setDelivered}
        detailInstruc={detailInstruc}
        sumRubricScore={sumRubricScore}
        docNormal={docNormal}
        formNavigate={formNavigate}
        DeliverDocument={DeliverDocument}
        optionDelivered={optionDelivered}
      />
    ) : null;
  }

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
                  {detailInstruc?.es_form? <FileText fontSize="18px" color="white" /> 
                  : <Folder2 fontSize="18px" color="white"/>}
                </div>
                <Typography
                  variant={"h6"}
                  sx={{ fontWeight: 600, color: "#6365D9", fontSize: "8px" }}
                >
                  {detailInstruc?.es_form? "FORMULARIO" : "ENTREGABLE"}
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
                        width:"146px",
                        height:"30px",
                        fontSize:"11px"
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
            }}
          >
            {detailInstruc ? (
              <DeliverableAssignInfoRowComponents
                isMobile={isMobile}
                detailInstruc={detailInstruc}
                RenderDiv={RenderDiv}
                sumRubricScore={sumRubricScore}
                getDownloadArch={getDownloadArch}
                contentDiv={contentDiv}
                uploadedFileNamesRetro={uploadedFileNamesRetro}
              />
            ) : (
              ""
            )}

            {functionAssignWork(delivered)}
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
};
