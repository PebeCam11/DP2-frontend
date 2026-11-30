import {useState, useEffect} from "react";
import { ChatSquareTextFill } from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";
import { Box, Button, TextField, CircularProgress, useMediaQuery } from "@mui/material";
import colorConfigs from "../../configs/colorConfigs";
import { useNavigate, useParams} from 'react-router-dom';
import { PeopleFill, Send, PencilSquare, Trash3Fill } from "react-bootstrap-icons";
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { axiosClient } from '../../services/axiosClient';
import { ErrorPage } from '../ErrorPage'
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux'
import { changeLoading } from "../../context/slices/interfaceSlice";



export const DeliverableAssignCommentsTab = () => {
  const { idCurso, idEntregable } = useParams();
  if (!parseInt(idEntregable ?? "")) return (<ErrorPage />);
  if (!parseInt(idCurso ?? "")) return (<ErrorPage />);
  //Comentarios padre e hijo para mostrarse en pantalla
  // OJO PARA EL FUTURO: EL idEntregable que se pasa por parametro es el id
  // entregable alumno, ya que esta es la vista de alumno. Para el caso del supervisor
  // si es normal el idEntregable. Es por eso que se crea la variable idEntregableOriginal
  // que obtiene el idEntregable del idEntregableAlumno que se esta pasando por la url.
  const [idEntregableOriginal, setIdEntregableOriginal] = useState<number>(0);
  const [comments, setComments] = useState<Comentario[]>([]);
  const [textComment, setTextComment] = useState<string>("");
  const dispatch = useDispatch();
  const isPhoneSize = useMediaQuery('(max-width:600px)');
  const imageURL : string | null = localStorage.getItem('profile_photo') !== null ? localStorage.getItem('profile_photo') : '' 
  interface Comentario {
    padre: {
      id_comentario: number,
      contenido: string,
      fecha_registro: string,
      padre: null | number,
      rol_usuario: number,
      entregable_alumno: number,
      usuario: {
        id_usuario: number,
        correo: string,
        contrasenha: string,
        nombre: string,
        apellido_p: string,
        apellido_m: string,
        foto: string,
      }
    };
    hijo: {
      id_comentario: number,
      contenido: string,
      fecha_registro: string,
      padre: number,
      rol_usuario: number,
      entregable_alumno: number,
      usuario: {
        id_usuario: number,
        correo: string,
        contrasenha: string,
        nombre: string,
        apellido_p: string,
        apellido_m: string,
        foto: string,
      }
    }
  }
  const [responsesNull,setResponsesNull] = useState(0);

  // Funcion para obtener el entregable
  const getEntregableId = () => {
    axiosClient().get(`entregable_alumnos/${idEntregable}/`).then((response) => {
      const data = response.data;
      console.log(data);
      setIdEntregableOriginal(data.entregable);
    }).catch((err) => {
      console.log(err);
    });
  }
  //Funcion para obtener los comentarios de un entregable  
  
  const getComments = async() => {
    await axiosClient().get(`comentarios/entregable?id_entregable=${idEntregableOriginal}`).then((response) => {
      const comment = response.data;
      comment.reverse();
      setComments(comment);
      if(comment.length === 1) setTextComment("comentario");
      else setTextComment("comentarios");
      dispatch(changeLoading({ loading: false }));
    }).catch((err) => {
      console.log(err);
    });
  }

  const [deliverableName, setDeliverableName] = useState<string>("");

  //Funcion para obtener el nombre del entregable
  const getData = () => {
    axiosClient().get(`entregables/${idEntregableOriginal}/`).then((response) => {
      const data = response.data;
      setDeliverableName(data.titulo);
      axiosClient().get(`comentarios/entregable?id_entregable=${idEntregableOriginal}`).then((response) => {
        const comment = response.data;
        comment.reverse();
        setComments(comment);
        if(comment.length === 1) setTextComment("comentario");
        else setTextComment("comentarios");
        setLoading(false);
        setLoadSuccess(true);
      })
    }).catch((err) => {
      console.log(err);
    });
  }
  useEffect (() => {
    getEntregableId();
  }, []);
  useEffect(() => {
    if (idEntregableOriginal !== 0) { 
      getData();
    }
  }, [idEntregableOriginal]);

  useEffect (() => {
    console.log(comments);
    let responsesNullAux = 0;
      comments.forEach(element => {
        if(Object.keys(element.hijo).length === 0){
          responsesNullAux = responsesNullAux + 1;
          setResponsesNull(responsesNullAux);
        }
      }); 
      console.log(responsesNull);
  }, [comments]); 

  //De manera provisional se asigna esta imagen de perfil
  //const avatar = "ruta/a/imagen.jpg";
  interface Comment {
    contenido: string;
    fecha_registro: string;
    padre: null | number;
    rol_usuario: number;
    entregable_alumno: number;
  };
  const [id_entregable_alumno, setIdEntregableAlumno] = useState<number>(0);
  const [commentItem,setCommentItem] = useState<Comment>({
    "contenido": " ",
    "fecha_registro": "",
    "padre": null,
    "rol_usuario": 40,
    "entregable_alumno": parseInt(idEntregable ?? "0"),
  });

  const saveComment = (comment: string) => {
    
    setCommentItem({
      "contenido": comment,
      "fecha_registro": new Date().toISOString(),
      "padre": null,
      "rol_usuario": 40,
      "entregable_alumno": parseInt(idEntregable ?? "0"),
    });
  }
 
  const insertComment = async() => {
    dispatch(changeLoading({ loading: true }));
    try{
      let response;
      console.log(commentItem.fecha_registro);
      response = await axiosClient().post('comentarios/', {
        "contenido": commentItem.contenido,
        "fecha_registro": commentItem.fecha_registro,
        "entregable_alumno": commentItem.entregable_alumno
      });
      setCommentItem({
        "contenido": " ",
        "fecha_registro": "",
        "padre": null,
        "rol_usuario": 40,
        "entregable_alumno": parseInt(idEntregable ?? "0"),
      });
      
      toast.success('El comentario ha sido registrado correctamente');
      getComments();
    }
    catch(error){
      console.error('Error sending comment: ${error.message}');
      toast.error('El comentario no ha sido registrado');
    }
  }
  const [commentChangeItem,setCommentChangeItem] = useState<Comment>({
    "contenido": " ",
    "fecha_registro": "",
    "padre": null,
    "rol_usuario": 38,
    "entregable_alumno": parseInt(idEntregable ?? "0"),
  });
  
  const saveChangeComment = (comentario: string, idComentario: number) => {

    let updatedForms = comments;
    updatedForms.map((comment) => {
      if(comment.padre.id_comentario === idComentario){
        comment.padre.contenido = comentario;
      }
    } );
    setComments(updatedForms);
    if(updatedForms.length === 1) setTextComment("comentario");
    else setTextComment("comentarios");
    setCommentChangeItem({
      "contenido": comentario,
      "fecha_registro": new Date().toISOString(),
      "padre": idComentario,
      "rol_usuario": 38,
      "entregable_alumno": parseInt(idEntregable ?? "0"),
    });
  }

  const sendComment = async() => {
    dispatch(changeLoading({ loading: true }));
    try{
      let response;
      response = await axiosClient().patch('comentarios/updateComentario/?id_comentario='+commentChangeItem.padre, {
        "contenido": commentChangeItem.contenido,
      });
      setCommentChangeItem({
        "contenido": " ",
        "fecha_registro": "",
        "padre": null,
        "rol_usuario": 38,
        "entregable_alumno": parseInt(idEntregable ?? "0"),
      });
      toast.success('El comentario ha sido editado correctamente');

      setEditable(0);
      setEditing(false);
      getComments();
    }
    catch(error){
      console.error('Error sending comment: ${error.message}');
      toast.error('El comentario no ha sido editado');
    }
  }
 

  const [ editing, setEditing ] = useState<boolean>(false);
  const [editable, setEditable] = useState<number>(0);
  const [editableComment, setEditableComment] = useState<string>(" ");

  const editComment = (idComentario: number) => {
    setEditing(true);
    let updatedForms = comments;
    updatedForms.map((comment) => {
    if(comment.padre.id_comentario === idComentario){
      setEditableComment(comment.padre.contenido); 
    }
    } );
    if(idComentario !== editable){
      let updatedForms = comments;
      updatedForms.map((comment) => {
      if(comment.padre.id_comentario === editable){
        comment.padre.contenido = editableComment;
      }
     });
      setComments(updatedForms);
      if(updatedForms.length === 1) setTextComment("comentario");
      else setTextComment("comentarios");
    }
    
    setEditable(idComentario);
    console.log(editable);
  }

  const deleteComment = async(idComentario: number) => {
    dispatch(changeLoading({ loading: true }));
    try{
      let response;
      response = await axiosClient().delete(`comentarios/${idComentario}/`);
      toast.success('El comentario ha sido eliminado correctamente');
      getComments();
    }
    catch(error){
      console.error('Error deleting comment: ${error.message}');
      toast.error('El comentario no ha sido eliminado');
    }
  }

  function formatFecha(fechaOriginal: string) {
    const fecha = new Date(fechaOriginal);
    const opcionesDeFormato = {
      year: "numeric" as const,
      month: "long" as const,
      day: "2-digit" as const,
      hour: "2-digit" as const,
      minute: "2-digit" as const,
      hour12: false,
    };
  
    return fecha.toLocaleString("es-PE", opcionesDeFormato);
  }
  const navigate = useNavigate();
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loadingForm, setLoadingForm ] = useState<boolean>(false);
  const [ loadSuccess, setLoadSuccess ] = useState<boolean>(true);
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
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Volver a entregables
        </Button>
        
      )
    }
  ]
  

  return (
    <>
      { !loading ?
          ( loadSuccess ?
      <div>
        <Box sx={{ position: 'sticky', top: '50px', backgroundColor: 'white', zIndex: 100 }}>
          <Box sx={{ display:'flex'}}>
            <div
              style={{
                ...courseStyle.iconCourseInstructWhite, 
                alignItems: "center",
                justifyContent: "center",
                display: "flex",
                marginLeft: "25px",
                marginTop: "10px",
              }}
            >
              <ChatSquareTextFill fontSize="18px" color="#FFFFFF" />
            </div>
            <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between', width:'100%' }}>
              <Box>
                <Typography variant={'h6'} sx={{ fontWeight: 600}}>Comentarios - {deliverableName}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                {
                  arrayButtons.map((Button, index: number) => <Button key={index} />)
                }
              </Box>
            </Box>
          </Box>
          <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary, m: 3, mt: 0 }}></Box>
        </Box>
        <div style={{padding: "0px 50px 0px 50px"}}> 
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              width: "100%",
              alignContent: "center",
              justifyContent: "center",
            }}
          >
            
            
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                paddingRight: "20px",
                
              }}
            >
              <div
                style={{
                  display: 'flex',
                  width: '100%',
                  justifyContent: "space-between",
                  paddingLeft: "20px",
                }}
              >
              <div
                style={{
                  display: "flex",
                  flex: '5%',
                  justifyContent: "flex-start", // Alinear el ícono a la izquierda
                  marginRight: "10px", // Agregar margen a la derecha del ícono
                }}
              >
                <PeopleFill fontSize="22px" color="#666666" />
              </div>
              <div
                style={{
                  display: "flex",
                  flex: '95%',
                  justifyContent: "flex-start", // Alinear el ícono a la izquierda
                }}
              >
              <Typography
                
                sx={{
                  fontWeight: 100,
                  fontSize: "15px",
                  
                }}
              > {comments.length.toString() + " " + textComment}
                
              </Typography>
              </div>
              </div>

              <div 
                style={{
                  display: 'flex',
                  width: '100%',
                  padding: "40px 0px 0px 0px",
                }}
              >
                <div 
                  style={{
                    display: "flex",
                    flex: '9%',
                    marginTop: "2px",
                    justifyContent: "center",              
                  }}
                >
                  <Avatar src={imageURL ? imageURL : ''} sx={{ width: 43, height: 43 }} />
                </div>
                  <div 
                    style={{
                      display: "flex",
                      flex: '85%',
                      padding: "1px", 
                    }}
                  >
                    <TextField
                      multiline
                      label="Ingresa un comentario"
                      rows={4}
                      value = {commentItem.contenido}
                      helperText={commentItem.contenido === "" ? 'Debe llenar este campo' : ' '}
                      error={commentItem.contenido === ""}
                      onChange={(e) => {saveComment(e.target.value)}}
                      onClickCapture={() => {if(commentItem.contenido === " "){saveComment("")}}}
                      sx={{
                        width: "99%",
                        borderRadius: "2px",
                      }}
                    />
                        
                      
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      flex: '6%',
                      paddingTop: "72px",
                    }}
                  >
                    <div 
                      style={{
                        ...courseStyle.iconSendCommentWhite,
                        alignItems: "center",
                        justifyContent: "center", 
                        display: "flex",
                        
                      }}
                    >
                      <Button onClick={insertComment} >
                        <Send fontSize="20px" color="#6365D9"/>
                      </Button>
                    </div>
                  </div>
              </div>

              <div>
                {comments.map((comment) => (
                  <div style={{padding: "20px 20px 0px 20px"}}>
                    
                    <Box
                      sx={{
                      paddingTop: "10px",
                      border: "1px solid rgba(148, 155, 166, 0.50)",
                      borderRadius: "8px 8px 0px 0px",
                      marginBottom: "20px",
                      }}
                    > 
                      

                          {editing && editable === comment.padre.id_comentario ? (
                              <div style={{
                                display: 'flex',
                                width: '100%',
                              }}>
                              <div style={{
                                display: "flex",
                                flex: '9%',
                                marginTop: "12px",
                                justifyContent: "center",              
                              }}>
                                <Avatar alt={`${comment.padre.usuario.nombre}'s avatar`} src={comment.padre.usuario.foto} />
                              </div>
                              <div style={{
                                flex: '85%',
                                padding: "5px",
                                marginTop: "5px",
                                marginBottom: "5px",
                              }}>
                                  <TextField
                                    variant="outlined"
                                    multiline
                                    rows={4}
                                    label="Agrega tu respuesta"
                                    value={comment.padre.contenido}
                                    onChange={(e) => {saveChangeComment(e.target.value,comment.padre.id_comentario)}}
                                    sx={{
                                      width: "100%",
                                      borderRadius: "var(--borderRadius, 6px)",
                                    }}
                                  /> 
                              </div>
                              <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                marginTop: "80px",
                                flex: '6%',
                                }}
                              >
                                <div 
                                  style={{
                                    ...courseStyle.iconSendCommentWhite,
                                    alignItems: "center",
                                    justifyContent: "center", 
                                    display: "flex",
                                  }}
                                >
                                  <Button onClick={sendComment} >
                                    <Send fontSize="20px" color="#6365D9"/>
                                  </Button>
                                </div>
                              </div>
                              </div>
                            
                            ): Object.keys(comment.hijo).length === 0 ? (
                              <div style={{
                                display: 'flex', 
                                width: '100%',
                              }}>
                              <div style={{
                                display: "flex",
                                flex: '9%',
                                marginTop: "12px",   
                                justifyContent: "center", 
                                      
                              }}>
                                <Avatar alt={`${comment.padre.usuario.nombre}'s avatar`} src={comment.padre.usuario.foto} />
                              </div>
                              <div style={{
                                flex: '85%',
                                padding: "5px",
                              }}>
                              
                            <Typography
                              variant="subtitle1"
                              sx={{
                                textAlign: "justify",
                                fontSize: "14px",
                                
                                fontWeight: 450,
                                marginBottom: "5px",
                              }}
                            >
                              {comment.padre.usuario.nombre + " " + comment.padre.usuario.apellido_p + " " + comment.padre.usuario.apellido_m}
                            </Typography>
                            <Typography
                              variant="subtitle1"
                              sx={{
                                textAlign: "justify",
                                fontSize: "14px",
                                
                                fontWeight: 600,
                                marginBottom: "5px",
                              }}
                            >
                              Alumno
                            </Typography>
                            
                            <Typography
                              variant="body2"
                              sx={{
                                textAlign: "justify",
                                fontSize: "14px",
                                
                                fontWeight: 400,
                              }}
                            >
                              {comment.padre.contenido}
                            </Typography>
                              </div>
                              <div style={{
                                display: 'flex',
                                marginTop: '15px',
                                width: '6%',
                                marginRight: '10px',
                                minWidth: '50px',
                              }} >
                                          
                                {/* Ícono de editar */}
                                <PencilSquare style={{ cursor: 'pointer',width: '20px', height: '20px'  }} onClick={() => editComment(comment.padre.id_comentario)}/>
                                
                                {/* Ícono de eliminar */}
                                
                                <Trash3Fill color="red" style={{ marginLeft:'6px',cursor: 'pointer', width: '20px', height: '20px' }}  onClick={() => deleteComment(comment.padre.id_comentario)}/>
                                          
                              </div>
                              </div>
                          ) : (
                            <div style={{
                              display: 'flex',
                              width: '100%',
                            }}>
                            <div style={{
                              display: "flex",
                              flex: '9%',
                              marginTop: "12px",
                              justifyContent: "center",              
                            }}>
                              <Avatar alt={`${comment.padre.usuario.nombre}'s avatar`} src={comment.padre.usuario.foto} />
                            </div>
                          <div style={{
                            flex: '91%',
                            padding: "5px",
                          }}>
                          
                        <Typography
                          variant="subtitle1"
                          sx={{
                            textAlign: "justify",
                            fontSize: "14px",
                            
                            fontWeight: 450,
                            marginBottom: "5px",
                          }}
                        >
                          {comment.padre.usuario.nombre + " " + comment.padre.usuario.apellido_p + " " + comment.padre.usuario.apellido_m}
                        </Typography>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            textAlign: "justify",
                            fontSize: "14px",
                            
                            fontWeight: 600,
                            marginBottom: "5px",
                          }}
                        >
                          Alumno
                        </Typography>
                        
                        <Typography
                          variant="body2"
                          sx={{
                            textAlign: "justify",
                            fontSize: "14px",
                            
                            fontWeight: 400,
                          }}
                        >
                          {comment.padre.contenido}
                        </Typography>
                          </div>
                          </div>
                          )}
                        
                      
                       
                       
                      {editing && editable === comment.padre.id_comentario ? null : (
                        <div style={{ 
                          display: "flex", 
                          justifyContent: "flex-end",
                          marginBottom: "15px", 
                          marginRight: "20px",
                        }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            textAlign: "justify",
                            fontSize: "14px",
                            fontWeight: 500,
                          }}
                        >
                          {formatFecha(comment.padre.fecha_registro)}
                        </Typography>
                        </div>)}
                  
                  
                  
                    </Box>
                    {Object.keys(comment.hijo).length === 0 ? null : (
                      <div>
                        <Box
                      sx={{
                        paddingTop: "10px",
                        border: "1px solid rgba(148, 155, 166, 0.50)",
                        borderRadius: "0px 0px 8px 8px",
                        marginBottom: "20px",
                        marginTop: "-22px",
                        backgroundColor: "#F2F2F2",
                      }}
                    > 
                      <div style={{
                              display: 'flex',
                              width: '100%',
                            }}>
                      <div style={{
                              display: "flex",
                              flex: '9%',
                              marginTop: "12px",
                              justifyContent: "center",              
                      }}>
                        <Avatar alt={`${comment.hijo.usuario.nombre}'s avatar`} src={comment.hijo.usuario.foto} />    
                      </div>
                        <div style={{
                              
                              flex: '91%',
                              padding: "5px",  
                            }}>
                              <div>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              textAlign: "justify",
                              fontSize: "14px",
                              
                              fontWeight: 450,
                              marginBottom: "5px",
                            }}
                          >
                            {comment.hijo.usuario.nombre + " " + comment.hijo.usuario.apellido_p + " " + comment.hijo.usuario.apellido_m}
                          </Typography>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              textAlign: "justify",
                              fontSize: "14px",
                              
                              fontWeight: 600,
                              marginBottom: "5px",
                            }}
                          >
                            Supervisor
                          </Typography>
                          </div>
                        <Typography
                          variant="body2"
                          sx={{
                            textAlign: "justify",
                            fontSize: "14px",
                            
                            fontWeight: 400,
                          }}
                        >
                          {comment.hijo.contenido}
                        </Typography>
                        </div>
                        
                        </div>
                      
                      <div style={{ 
                        display: "flex", 
                        justifyContent: "flex-end", 
                        marginBottom: "15px", 
                          marginRight: "20px",
                        }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            textAlign: "justify",
                            fontSize: "14px",
                            
                            fontWeight: 500,
                          }}
                        >
                          {formatFecha(comment.hijo.fecha_registro)}
                        </Typography>
                        </div>
                      </Box>
                      </div>
                    )}
                  
                  
                  </div>
                ))}
              </div>
            </div>
                
          </div>
        </div>
      </div> 
      :
      <Box>
        <Typography variant={'h6'} sx={{ fontWeight: 600 }}>{ 'La rúbrica no se cargó correctamente' }</Typography>
      </Box>
        ) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
      }
    </>
  );
  
}
