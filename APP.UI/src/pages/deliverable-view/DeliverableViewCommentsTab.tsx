import {useEffect, useState} from "react";
import { ChatSquareTextFill } from "react-bootstrap-icons";
import { courseStyle } from "../../styles/courseStyle";
import { Box, Button, TextField, CircularProgress } from "@mui/material";
import colorConfigs from "../../configs/colorConfigs";
import { PeopleFill, Send, ExclamationTriangle, PencilSquare, Trash3Fill} from "react-bootstrap-icons";
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { axiosClient } from '../../services/axiosClient';
import { ErrorPage } from '../ErrorPage'
import { useNavigate, useParams} from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux'
import { changeLoading } from "../../context/slices/interfaceSlice";

export default function DeliverableViewCommentsTab() {
  const { idCurso, idEntregable } = useParams();
  if (!parseInt(idEntregable ?? "")) return (<ErrorPage />);
  if (!parseInt(idCurso ?? "")) return (<ErrorPage />);
  const dispatch = useDispatch();
  const [textComment, setTextComment] = useState<string>("");
  //Comentarios padre e hijo para mostrarse en pantalla
  const [comments, setComments] = useState<Comentario[]>([]);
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

  //Funcion para obtener los comentarios de un entregable  
  const getComments = () => {
    
    axiosClient().get(`comentarios/entregable?id_entregable=${idEntregable}`).then((response) => {
      const comment = response.data;
      //comment.reverse();
      //Ordenar los comentarios por los que no tienen hijo primero y luego por fecha
      comment.sort((a: Comentario, b: Comentario) => {
        if(Object.keys(a.hijo).length === 0 && Object.keys(b.hijo).length !== 0){
          return -1;
        }
        else if(Object.keys(a.hijo).length !== 0 && Object.keys(b.hijo).length === 0){
          return 1;
        }
        else{
          if(a.padre.fecha_registro > b.padre.fecha_registro){
            return -1;
          }
          else{
            return 1;
          }
        }
      });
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
    axiosClient().get(`entregables/${idEntregable}/`).then((response) => {
      const data = response.data;
      setDeliverableName(data.titulo);
      axiosClient().get(`comentarios/entregable?id_entregable=${idEntregable}`).then((response) => {
        const comment = response.data;
        console.log('Comentarios leidos:');
        console.log(response.data);
        if(comment !== null) {
          
          comment.sort((a: Comentario, b: Comentario) => {
            if(Object.keys(a.hijo).length === 0 && Object.keys(b.hijo).length !== 0){
              return -1;
            }
            else if(Object.keys(a.hijo).length !== 0 && Object.keys(b.hijo).length === 0){
              return 1;
            }
            else{
              if(a.padre.fecha_registro > b.padre.fecha_registro){
                return -1;
              }
              else{
                return 1;
              }
            }
          });
          setComments(comment);
          if(comment.length === 1) setTextComment("comentario");
          else setTextComment("comentarios");
          setLoading(false);
          setLoadSuccess(true);
        }
      })
    }).catch((err) => {
      console.log(err);
    });
    
  }

  useEffect (() => {
    getData();
  }, []); 

  useEffect (() => {
    console.log(comments);
    let responsesNullAux = 0;
      if(comments !== null){
        comments.forEach(element => {
          if(Object.keys(element.hijo).length === 0){
            responsesNullAux = responsesNullAux + 1;
            setResponsesNull(responsesNullAux);
          }
        }); 
      }
      console.log(responsesNull);
  }, [comments]); 

  //De manera provisional se asigna esta imagen de perfil
  const avatar = "ruta/a/imagen.jpg";
  interface Comment {
    contenido: string;
    fecha_registro: string;
    padre: null | number;
    rol_usuario: number;
    entregable_alumno: number;
  };
  const[ idEntregableAlumnoPadre, setIdEntregableAlumnoPadre] = useState<number>(0);
  const [commentItem,setCommentItem] = useState<Comment>({
    "contenido": " ",
    "fecha_registro": "",
    "padre": null,
    "rol_usuario": 37,
    "entregable_alumno": idEntregableAlumnoPadre,
  });

  const [commentChangeItem,setCommentChangeItem] = useState<Comment>({
    "contenido": " ",
    "fecha_registro": "",
    "padre": null,
    "rol_usuario": 37,
    "entregable_alumno": idEntregableAlumnoPadre,
  });
 
  const saveComment = (comentario: string, idComentario: number) => {

    let updatedForms = comments;
    updatedForms.map((comment) => {
      if(comment.padre.id_comentario === idComentario){
        comment.hijo.id_comentario = 0;
        comment.hijo.contenido = comentario;
        setIdEntregableAlumnoPadre(comment.padre.entregable_alumno);
      }
    } );
    setComments(updatedForms);
    if(updatedForms.length === 1) setTextComment("comentario");
      else setTextComment("comentarios");

    setCommentItem({
      "contenido": comentario,
      "fecha_registro": new Date().toISOString(),
      "padre": idComentario,
      "rol_usuario": 37,
      "entregable_alumno": idEntregableAlumnoPadre,
    });
  }

  const [editableComment, setEditableComment] = useState<string>(" ");
  const saveChangeComment = (comentario: string, idComentario: number) => {

    let updatedForms = comments;
    updatedForms.map((comment) => {
      if(comment.hijo.id_comentario === idComentario){ 
        comment.hijo.contenido = comentario;
        setIdEntregableAlumnoPadre(comment.padre.entregable_alumno);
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
      "entregable_alumno": idEntregableAlumnoPadre,
    });
  }
 
  const insertComment = async() => {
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
        "entregable_alumno": idEntregableAlumnoPadre,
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

  const sendComment = async() => {
    console.log(commentItem);
    dispatch(changeLoading({ loading: true }));
    try{
      let response;
      response = await axiosClient().post('comentarios/', {
        "contenido": commentItem.contenido,
        "fecha_registro": commentItem.fecha_registro,
        "padre": commentItem.padre,
        "entregable_alumno": commentItem.entregable_alumno,
      });

      setCommentItem({
        "contenido": " ",
        "fecha_registro": "",
        "padre": null,
        "rol_usuario": 38,
        "entregable_alumno": idEntregableAlumnoPadre,
      });
      toast.success('El comentario ha sido registrado correctamente');
      let responsesNullAux = responsesNull - 1;
      setResponsesNull(responsesNullAux);
      getComments();
    }
    catch(error){
      console.error('Error sending comment: ${error.message}');
      toast.error('El comentario no ha sido registrado');
    }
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
  const [ editing, setEditing ] = useState<boolean>(false);
  const [editable, setEditable] = useState<number>(0);
  

  const editComment = (idComentario: number) => {
      setEditing(true);
      let updatedForms = comments;
      updatedForms.map((comment) => {
      if(comment.hijo.id_comentario === idComentario){
        setEditableComment(comment.hijo.contenido); 
      }
      } );
      console.log(comments);
      if(idComentario !== editable){
        let updatedForms = comments;
        updatedForms.map((comment) => {
        if(comment.hijo.id_comentario === editable){
          comment.hijo.contenido = editableComment;
        }
       });
        setComments(updatedForms);
        if(updatedForms.length === 1) setTextComment("comentario");
        else setTextComment("comentarios");
      }
      
      setEditable(idComentario);
      console.log(editable);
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
  const imageURL : string | null = localStorage.getItem('profile_photo') !== null ? localStorage.getItem('profile_photo') : '' 
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loadingForm, setLoadingForm ] = useState<boolean>(false);
  const [ loadSuccess, setLoadSuccess ] = useState<boolean>(true);
  const navigate = useNavigate();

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
                  marginLeft: "20px",
                  marginTop: "10px",
                }}
              >
                <ChatSquareTextFill fontSize="18px" color="#FFFFFF" />
              </div>
              <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between',  width:'100%' }}>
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
                marginBottom: "-50px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: "100%",
                }}
              >   
                <div
                        style={{
                          display: 'flex',
                          width: '100%',
                          alignItems: "center",
                        }}
                      >
                      
                      <PeopleFill fontSize="22px" color="#666666"/>
                      <Typography
                        
                        sx={{
                          fontWeight: 100,
                          fontSize: "15px",
                          marginLeft: "10px",
                          marginTop: "5px",
                        }}
                      >
                        {comments.length.toString() + " " + textComment}
                        {responsesNull > 0 ? 
                          "  |  ":
                        null}
                        
                      </Typography>
                      {responsesNull > 0 ? <ExclamationTriangle fontSize="22px" color="#666666" style={{paddingRight:"10px", paddingLeft:"8px"}}/>: null}
                      <Typography
                        
                        sx={{
                          fontWeight: 100,
                          fontSize: "15px",
                          marginTop: "5px",
                        }}
                      > 
                        {responsesNull > 1 ? 
                        (responsesNull) + " comentarios sin responder" : responsesNull === 1 ?
                        (responsesNull) + " comentario sin responder" :
                        null}
                        </Typography> 
                      
                </div>
                
                <div>
                  {comments === null ? null : (
                  comments.map((comment) => (
                    <div style={{padding: "20px 0px 0px 0px"}}>
                      
                      <Box
                      sx={{
                        padding: "5px",
                        border: "1px solid rgba(148, 155, 166, 0.50)",
                       
                        borderRadius: "8px 8px 0px 0px",
                        marginBottom: "20px",
                      }}
                    > 
                    <div style={{
                            display: 'flex',
                            width: '100%',
                          }}>
                    <div style={{
                            display: "flex",
                            flex: '8%',
                            marginTop: "12px",
                            
                            justifyContent: "center",              
                    }}>
                      <Avatar src={comment.padre.usuario.foto} />    
                    </div>
                      <div style={{
                          
                            flex: '92%',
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
                        </div>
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
                        </div>

                      </Box>
                    {Object.keys(comment.hijo).length === 0 || editable===comment.hijo.id_comentario ? (
                      <Box
                        sx={{
                          padding: "5px",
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
                              flex: '8%',
                              marginTop: "12px",
                              justifyContent: "center",              
                      }}>
                        <Avatar src={imageURL ? imageURL : ''} sx={{ width: 45, height: 45 }} />   
                      </div>
                      <div style={{
                              display: "flex",
                              flex: '88%',
                              padding: "5px", 
                              marginBottom: "5px", 
                              marginTop: "5px",
                            }}>
                        
                          {editing && editable === comment.hijo.id_comentario ? (
                            <TextField
                              variant="outlined"
                              multiline
                              rows={4}
                              label="Agrega tu respuesta"
                              value={comment.hijo.contenido}
                              onChange={(e) => {saveChangeComment(e.target.value,comment.hijo.id_comentario)}}
                              sx={{
                                width: "100%",
                                borderRadius: "var(--borderRadius, 6px)",
                              }}
                            />):(
                              <TextField
                              id="outlined-multiline-static"
                              multiline
                              rows={4}
                              label="Agrega tu respuesta"
                              
                              onChange={(e) => {saveComment(e.target.value,comment.padre.id_comentario)}}
                              sx={{
                                width: "100%",
                                borderRadius: "var(--borderRadius, 6px)",
                              }}
                            />


                            )}
                            
                          
                      </div>
                        <div
                              style={{
                                
                                display: "flex",
                                marginTop: '80px',
                                flex: '4%',
                              }}
                            >
                              <div style={{
                                ...courseStyle.iconSendCommentWhite,
                                alignItems: "center",
                                justifyContent: "center", 
                                display: "flex",
                                
                              }}>
                            {editing && editable === comment.hijo.id_comentario ? (  
                              <Button onClick={() => insertComment()}>
                                <Send fontSize="20px" color="#6365D9"/>
                              </Button>) : (
                                <Button onClick={() => sendComment()}>
                                <Send fontSize="20px" color="#6365D9"/>
                              </Button>

                              )}
                              </div>
                            </div>
                        </div>
                      </Box>
                      ) : comment.hijo.id_comentario === 0 ? null : (  
                      <Box
                        sx={{
                          padding: "5px",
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
                                      flex: '8%',
                                      marginTop: "12px",
                                      justifyContent: "center",              
                              }}>
                                <Avatar src={imageURL ? imageURL : ''} sx={{ width: 45, height: 45 }} />   
                          </div>
                          <div style={{
                                    
                                    flex: '86%',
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
                          <div style={{
                                display: 'flex',
                                marginTop: '15px',
                                width: '6%',
                                minWidth: '50px',
                                marginRight: '10px',
                              }} >
                                
                                    {/* Ícono de editar */}
                                    <PencilSquare size={'20px'} style={{ cursor: 'pointer' }} onClick={() => editComment(comment.hijo.id_comentario)}/>
                                    
                                    {/* Ícono de eliminar */}
                                    
                                      <Trash3Fill size={'20px'} color="red" style={{ marginLeft:'6px',cursor: 'pointer' }}  onClick={() => deleteComment(comment.hijo.id_comentario)}/>
                                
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
                    )}
                    </div>
                  )))}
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
