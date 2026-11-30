import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {Calendar, CalendarWeekFill, FileText, Files, Folder } from "react-bootstrap-icons";
import { Box, Button,Paper, Typography, Grid, TextField, Divider, CircularProgress, Avatar} from '@mui/material';
import { axiosClient } from '../../services/axiosClient';
import { axiosClientBlob } from "../../services/axiosClientBlob";
import { ErrorPage } from '../ErrorPage'
import { TabLayout } from '../TabLayout'
import colorConfigs from "../../configs/colorConfigs";
import { courseStyle } from "../../styles/courseStyle";
import FileUpload from "../../components/customizableForm/formElements/FileUploadComponent";
import UploadFileFilled from  '../../assets/UploadFileFilled.png'
import UploadFileError from '../../assets/UploadIconError.png'
import  { FaRegTrashAlt, FaDownload } from "react-icons/fa";
import { IUserData } from '../../context/slices/userSlice';
import { toast } from 'react-toastify';
import { changeLoading } from "../../context/slices/interfaceSlice";
/* Components */
import DeliverableViewNoteComponent from "./components/DeliverableViewNoteComponent";
import DeliverableViewRubricFeedbackComponent from "./components/DeliverableViewRubricFeedbackComponent";
import DeliverableViewRevisionComponent from "./components/DeliverableViewRevisionComponent";

export const DeliverableViewSentTabDetail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const { idCurso, idEntregable, idEntrega } = useParams();
  if(!parseInt(idEntregable ?? "") || !parseInt(idEntrega ?? "") || !parseInt(idCurso ?? "")) return (<ErrorPage/>);

  /* These variables help me as flags */
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingFile, setLoadingFile] = useState<boolean>(true);

  const [editingMode, setEditingMode] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);
  const [isRubric, setIsRubric] = useState<boolean>(false);
  const [isEditingState, setIsEditingState] = useState<boolean>(false);
  const [isQualify, setIsQualify] = useState<boolean>(false);
  const [isFileUpdated, setIsFileUpdated] = useState<boolean>(false);
  const [isRetro, setIsRetro] = useState<boolean>(false);
  const student_deliverable = idEntrega ? parseInt(idEntrega) : undefined;
  const [pos, setPos] = useState<number>(0);
  let hayRetro = false;

  /* These is the initial state */
  const initialState = {
    id_entregable: null,
    es_form: null,
    es_calificable: null,
    titulo: null,
    descripcion: null,
    fecha_inicio: null,
    fecha_fin: null,
    estado: null,
    estado_rev_sup: null,
    alumno: [],
    necesita_aprobacion: null,
    nota_final: null,
    puntaje_max: null,
    archivos_recursos: [],
    archivos_alumno: [],
    rubrica: [],
    retroalimentacion: [{
        id_retro: null,
        comentarios_usuario: null,
        archivos_retro: [],
        nota_parcial: null,
        usuario: {
            foto: null,
            nombre: null,
            apellido_paterno: null,
            apellido_materno: null,
            rol: null
        }
    }]
  };
  const [delivery, setDelivery] = useState(initialState);
  const [comments, setComments]= React.useState<string>("");
  const [localValue, setLocalValue]= React.useState<string>("");
  const [state, setState] = React.useState<string>("");
  const [scores, setScores] = React.useState<number[]>([]);
  const [totalScore, setTotalScore] = React.useState<number>(0);

  /*This profile image is provisionally assigned*/
  const [avatar, setAvatar] = React.useState<string>("ruta/a/imagen.jpg");
  let archivosTemp: any;
  const [uploadedFileNames, setUploadedFileNames] = useState<any>([]);

  /* Functions */
  const handleClick = () => {
    navigate(`/cursos/${idCurso}/entregable/${idEntregable}/view/entregas`);
  }

  const getDeliveryDetailDeliverable = async () => { 
    try {
        const response = await axiosClient().get(`entregable_alumnos/obtener_datos_completos?id_entregable_alumno=`+idEntrega);
        if(response){
          const data = response.data;
          if(data.retroalimentacion.length > 0){
            hayRetro = true;
            setIsRetro(true);
          }
          setDelivery(data);
          console.log("data de entregable_alumno", data);
          setLoading(true);
        }
    } catch (error) {
      setLoading(true);
      console.log(error); 
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=>{
    getDeliveryDetailDeliverable();

    /*This detects the window resize*/
    const checkIfMobile = () =>{
      setIsMobile(window.innerWidth <= 680);
    };

    window.addEventListener('resize',checkIfMobile);
    return ()=>{
      window.removeEventListener('resize',checkIfMobile);
    }
  },[]);

  useEffect(()=>{
    if (delivery && delivery.nota_final !== null && delivery.es_calificable===true) {
      setEditingMode(true);
    }

    if (delivery && delivery.es_form !==null && !(delivery.es_form)) {
      setIsRubric(true);
    }

    if(delivery && delivery.es_calificable !== null && (delivery.es_calificable===true)){
      setIsQualify(true);
    }

    if(delivery && delivery.estado_rev_sup !== null){
      setState(delivery.estado_rev_sup);
      setIsEditingState(true);
    }


    if(delivery && delivery.retroalimentacion !== null && delivery.retroalimentacion.length !== 0){
      const comentarios = delivery.retroalimentacion[0].comentarios_usuario;
      setComments(comentarios || '');
      setLocalValue(comentarios || '');
      setPos(0);      
    }
    
    if (delivery.rubrica && Array.isArray(delivery.rubrica)) {
      const initialScores = delivery.rubrica.map((rubro: any) => rubro.rubro_nota || 0);
      setScores(initialScores);
    }

    if(delivery?.retroalimentacion?.[0]?.archivos_retro?.length > 0) {
      archivosTemp = delivery.retroalimentacion[0].archivos_retro;
      getFeedbackFiles()
      .then(()=>{
        setLoadingFile(false);
      });
    }else{
      setLoadingFile(false);
    }
  
  },[delivery]);

  const handleTextChange = (event: string) =>{
    setLocalValue(event);
  }

  const handleBlur = () =>{
    setComments(localValue);
  }

  const handleFileDelete = (fileNameToDelete: string) => {
    const updatedFileNames = uploadedFileNames.filter(
      (fileName: any) => fileName.name !== fileNameToDelete
    );
    setUploadedFileNames(updatedFileNames);
  };

  const getFeedbackFiles = async () =>{
    try {
    
      let filenames = archivosTemp;
      const fileResponses = await Promise.all(
        filenames.map(async (filename: any) => {
          const response = await axiosClientBlob().get('/archivos/' + filename.id_archivo);
          let response1 =  new Blob([response.data]);
          return response1;
        })
      );
      const archivos = fileResponses.map((filename,index) => {
        const fileName = archivosTemp[index].nombre+archivosTemp[index].tipo; 
        return new File([filename], fileName);
      });
  
     
      let fileInfo = archivos.map((arch,index) => ({
        file: arch,
        id: '',
        name: archivosTemp[index].nombre+archivosTemp[index].tipo,
        size: arch.size,
        type: archivosTemp[index].tipo,
        estado: '',
      }));
    
      setUploadedFileNames(fileInfo);
    } catch (error) {
      console.error("Error al obtener archivos");
    }
  }

  const handleDownloadFile = async (filename:any) =>{
    try {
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
  }

  const getDownloadFile = async (id_archivo:number, nombre:string, tipo:string) => {
    try {
      const response = await axiosClient().get(`archivos/${id_archivo}/`, {
        responseType: "blob", 
      });

      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nombre}${tipo}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error(error);
    }
  };

  const validateScoreFinal = (score: number, maxScore: number) => {
    const value = Number(score);
    
    if (isNaN(value) || value < 0 || value > maxScore) {
      return false;
    }
  
    return true;
  }
  
  const updateScoreAtIndex = (index: number, score: number) => {
    const newScores = [...scores];
    newScores[index] = score;
    setScores(newScores);
  };

  async function handleSubmit(estado: string) {
    dispatch(changeLoading({ loading: true }));
    
    const commentsFromRefs = delivery.rubrica.map((_: any, index: number) => 
      (document.getElementById(`comment-${index}`) as HTMLInputElement)?.value || ''
    );

    const scoresFromRefs = delivery.rubrica.map((_: any, index: number) => 
      (document.getElementById(`score-${index}`) as HTMLInputElement)?.value || ''
    );

    // Validate that all scores are valid
    let allScoresValid = true;
    if (delivery && delivery.rubrica) {
      allScoresValid = delivery.rubrica.every((rubric: any, index: number) => 
          validateScoreFinal(Number(scoresFromRefs[index]), rubric.rubro_nota_maxima)
      );
    }

    // Verify that partialScore is between 0 and 20
    const partialScore = scoresFromRefs.reduce((acc: number, score: string) => acc + parseFloat(score || '0'), 0);
    let validPartialScore = partialScore >= 0 && partialScore <= 20;

    // Direct access to the item id, since the data structure has changed.
    const rubric_feedback = {
      rubros: delivery.rubrica.map((rubric:any, index:number) => ({
          id_rubro: rubric.id_rubro, 
          puntaje_obtenido: parseFloat(scoresFromRefs[index] || '0'),
          observaciones: commentsFromRefs[index] || ''
      }))
    };
    const feedback = new FormData();
    feedback.append('observaciones', comments.toString());
    feedback.append('nota_parcial', partialScore.toString());
    if(student_deliverable !== undefined){
      feedback.append('entregable_alumno', student_deliverable.toString());
    }
    feedback.append('estado', estado.toString());
    uploadedFileNames.forEach((file: any, index: number) => {
      feedback.append(`archivos`, file.file);
    });
    if (isQualify) {
      feedback.append('rubrica_retroalimentacion', JSON.stringify(rubric_feedback));
    }

    if((!isQualify && !isEditingState) || (validPartialScore && allScoresValid)){
      console.log("RETROOOO HAY ?", isRetro);
      if(!isRetro){
        console.log("entra aqui cuando no hay retro");
      try {
        const result = await axiosClient().post('retroalimentaciones/', feedback, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        dispatch(changeLoading({ loading: false }));
        navigate(`/cursos/${idCurso}/entregable/${idEntregable}/view/entregas`);
        toast.success("La entrega realizada ha sido revisada correctamente");
      } catch (error) {
          dispatch(changeLoading({ loading: false }));
          toast.error("Error al registrar la calificación");
          console.error("Error realizando el request:", error);
      }
      }else{
        console.log("entra aqui cuando hay retro");
        try {
          const result = await axiosClient().patch(`retroalimentaciones/${delivery.retroalimentacion[0].id_retro}/`, feedback, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
          dispatch(changeLoading({ loading: false }));
          navigate(`/cursos/${idCurso}/entregable/${idEntregable}/view/entregas`);
          toast.success("La entrega realizada ha sido modificada correctamente");
        } catch (error) {
            toast.error("Error al editar la calificación");
            console.error("Error realizando el request:", error);
            dispatch(changeLoading({ loading: false }));
        }
      }
    }else{
      toast.warn("Error en los puntajes de la rubrica");
      dispatch(changeLoading({ loading: false }));
    }
  }

  const hasDeliveryResources = delivery?.retroalimentacion?.[0]?.archivos_retro?.length > 0;

  let shouldDisplay = false;
  
  if (isQualify) {
      shouldDisplay = editingMode && hasDeliveryResources;
  } else {
      shouldDisplay = isEditingState && hasDeliveryResources;
  }
  
  useEffect(() => {
    const newTotal = scores.reduce((total, score) => total + score, 0);
    setTotalScore(newTotal);
}, [scores]);
  
  return (
    <>
    {loading ? (
      <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <CircularProgress />
      </Box>
    ) : (
      <>
      {/* Top: Icon, Title, and Back Button */}
      <div style={{ display: "flex" }}>
      <Box sx={{ backgroundColor: "white", width: '100%', padding: "0px 10px 10px 10px"}}>
          <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
              <div style={{ ...courseStyle.iconCourseInstruct,display: "flex",alignItems: "center",justifyContent: "center",marginLeft: '1%'}}>
                {delivery.es_form ? <FileText fontSize="18px" color="white"/>
                  :<Folder fontSize="20px" color="white" />
                }

              </div>
              <Typography variant={"h6"} sx={{ fontWeight: 600, marginLeft:"10px"}}>
                {delivery ? delivery.titulo : "Cargando..."}
              </Typography>
              <Button variant="outlined" color="primary" sx={{ textTransform: "none",  marginLeft: 'auto', marginRight:"6px"}} onClick={() => { handleClick()}}>
                    Volver a entregas
              </Button>
          </Box>
          <Box
            sx={{
              height: "4px",
              backgroundColor: colorConfigs.secondary,
              m: 1,
              mt: 0,
            }}
          ></Box>
        </Box>
      </div>
      
        {/* Bottom: Attached Documents, Rubric and Final Note */}
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", padding: "0px 10px 10px 10px", marginTop:"-10px" }}>
          {/* Left Column (Attached Documents, Rubric, etc.) */}
          <div style={{ flex: 3, padding: "0", marginLeft:"50px"}}>
          <div style={{ padding: isMobile? "10px 0px 10px 15px": "10px 15px 10px 15px"}}>
            <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
                <Typography variant={"h6"} sx={{ fontWeight: 600, marginLeft:"10px"}}>
                  Documentos Adjuntos
                </Typography>
            </Box>
            <Box sx={{height: "2px",backgroundColor: colorConfigs.secondary, m: 1,mt: 0}}/>
          </div>
          
            {((!editingMode) || (!isQualify && !isEditingState)) && (
                <>
                {!loadingFile ?(
                  <div style={{ marginLeft: '25px', marginRight: '25px' }}>
                    <FileUpload
                      onFileUpload={(file) => {
                        const fileInfo = {
                          file: file,
                          id:null,
                          name: file.name,
                          size: file.size,
                          type: file.type,
                          estado: '',
                        };
                        if (parseInt((fileInfo.size / (1024 * 1024)).toFixed(2)) > 3) {
                          fileInfo.estado = "Error";
                        }
                        setIsFileUpdated(true);
                        setUploadedFileNames([...uploadedFileNames, fileInfo]);
                      }}
                      uploadText="Arrastre o haga clic para subir archivos"
                    />

                    {uploadedFileNames.map((fileName: any) => (
                      <Paper elevation={3} style={{ marginBottom: "10px", marginTop: "10px" }}>
                        <div 
                          key={fileName.name} 
                          style={{ 
                            display: "flex", 
                            alignItems: "center", 
                            justifyContent: "space-between" 
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <img src={fileName.estado === "Error" ? UploadFileError : UploadFileFilled} alt="Small Image" style={{ marginRight: '10px' }} />
                            <div style={{ display: "flex", flexDirection: "column" }}>
                              <div>
                                <h3 style={{ margin: '0', marginBottom: '0', color: fileName.estado === "Error" ? "red" : "primary" }}>{fileName.name}</h3>
                              </div>
                              <div>
                                <p style={{ margin: '0', color: fileName.estado === "Error" ? "red" : "primary" }}>
                                  {(parseFloat(fileName.size) / (1024 * 1024)).toFixed(2)} MB
                                </p>
                                <p style={{ margin: '0', color: fileName.estado === "Error" ? "red" : "primary" }}>{fileName.estado}</p>
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'right' }}>
                            <FaDownload style={{ cursor: 'pointer', paddingRight: 10 }} onClick={() => handleDownloadFile(fileName)}/>
                            <FaRegTrashAlt style={{ cursor: "pointer", paddingRight: 10 }} onClick={() => handleFileDelete(fileName.name)} />
                          </div>
                          
                        </div>
                      </Paper>
                    ))}
                    </div>
                  ):(
                    <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}> <CircularProgress /> </Box>
                  )
                  }
                  </>
                )}
          {
            shouldDisplay && (
                delivery.retroalimentacion[0].archivos_retro.map((arch: any) => {
                    return (
                        <Button
                            sx={{
                                display: "flex",
                                flexDirection: "row",
                                border: "1px solid rgba(148, 155, 166, 0.50)",
                                borderRadius: "var(--borderRadius, 4px)",
                                padding: "5px",
                                marginLeft:"25px",
                                marginBottom:"5px",
                            }}
                            onClick={()=>{getDownloadFile(arch.id_archivo, arch.nombre, arch.tipo);}}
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
                                <Typography variant="body1" sx={{textAlign:"left"}}>{arch.nombre}</Typography>
                                <Typography variant="body2" sx={{ fontSize: "14px", textAlign:"left"}}>
                                    {arch.tipo}
                                </Typography>
                            </div>
                        </Button>
                    );
                })
            )
        }

            <div style={{ padding: isMobile? "10px 0px 10px 15px": "10px 15px 10px 15px"}}>
              <Box sx={{ display: "flex", flexDirection: "row", alignItems: 'center', py: '1%', width: '100%'}}>
                  <Typography variant={"h6"} sx={{ fontWeight: 600, marginLeft:"10px"}}>
                    {isQualify?"Rúbrica":"Observaciones"}
                  </Typography>
              </Box>
              <Box sx={{height: "2px",backgroundColor: colorConfigs.secondary, m: 1,mt: 0}}/>
            </div>
              {delivery && delivery.rubrica && delivery.rubrica.map((rubro: any, index: number) => (
                <DeliverableViewRubricFeedbackComponent 
                  key={rubro.id_rubro} 
                  rubroData={rubro} 
                  index={index} 
                  editingMode={editingMode}
                  delivery={delivery}
                  isMobile={isMobile}
                  avatar={avatar}
                  updateScoreAtIndex={updateScoreAtIndex}
                  pos = {pos}
                />
              ))}

              {
                !isQualify ? (
                  !isEditingState ? (
                    <TextField
                      label="Observación"
                      variant="outlined"
                      multiline
                      rows={5}
                      value={localValue}
                      onChange={(event: React.ChangeEvent<HTMLInputElement>) => handleTextChange(event.target.value)}
                      onBlur={handleBlur}
                      InputLabelProps={{
                        style: { left: "25px" }
                      }}
                      style={{width: "calc(100% - 50px)", paddingLeft: "25px"}}
                    />
                  ) : (
                    <Typography
                      variant="body2"
                      sx={{
                        textAlign: "justify",
                        fontSize: "14px",
                        fontWeight: 400,
                      }}
                      style={{width: "calc(100% - 50px)", paddingLeft: "25px"}}
                    >
                      {localValue}
                    </Typography>
                  )
                ) : null
              }
          </div>
        
          {/* Right Column (End Note) */}
          <div style={{ flex: isMobile ? "none" : 1, width:  isMobile ? "100%" : "auto",display: 'flex', flexDirection: 'column', alignItems: 'flex-start',marginRight: isMobile ? '0px' : '10px'}}>
          {isQualify? (
            <DeliverableViewNoteComponent
              delivery={delivery} 
              editingMode={editingMode} 
              setEditingMode={setEditingMode} 
              handleSubmit={handleSubmit} 
              isMobile={isMobile}
              totalScore={totalScore}  
            />
            ) : (
            <DeliverableViewRevisionComponent
              delivery={delivery} 
              editingMode={isEditingState} 
              setEditingMode={setIsEditingState} 
              handleSubmit={handleSubmit} 
              isMobile={isMobile} 
              setState={setState}
            />
            )}
          </div>
        </div>
    </>
  )}
  </>
  );
}
