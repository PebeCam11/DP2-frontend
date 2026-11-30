import {useEffect} from 'react'
import { Box, Button, Typography } from '@mui/material'
import { FaPlus } from 'react-icons/fa';
import { TabLayout } from '../TabLayout'
import { useState } from 'react';
import { Grid, TextField, Paper, CircularProgress } from '@mui/material';
import { useNavigate, useParams} from 'react-router-dom';
import { ErrorPage } from '../ErrorPage'
import { toast } from 'react-toastify';
import { axiosClient } from '../../services/axiosClient';
import { useDispatch } from 'react-redux'
import { changeLoading } from "../../context/slices/interfaceSlice";

interface IQuestion {
  id_pregunta_encuesta?: number;
  nombre: string;
  seccion_encuesta?: number;
}

export const SurveyQuestionsFormPage = () => {
  const [questions, setQuestions] = useState<IQuestion[]>([]);
  const dispatch = useDispatch();
  const[message, setMessage] = useState("");
  const[messageChecked, setMessageChecked] = useState("");
  const navigate = useNavigate();
  const { idSemestre, idSeccion } = useParams();
  if (!parseInt(idSemestre ?? "")) return (<ErrorPage />);
  if (!parseInt(idSeccion ?? "")) return (<ErrorPage />);

  const getQuestions = async() => { 
    try{
      let response;
      response = await axiosClient().get(`/encuesta/obtener_pregunta_encuesta/?id_seccion_encuesta=`+idSeccion);
      const _questions = response.data;
      if(_questions !== null) {
        setQuestions(_questions);
      }
      setLoading(false);
      setLoadSuccess(true);
      dispatch(changeLoading({ loading: false }))
    }
    catch(err){
      console.error(err);
    }
  }
  
  const sendQuestions = async() => {
    dispatch(changeLoading({ loading: true }));
    await axiosClient().post(`/encuesta/guardar_preguntas_encuesta/`, { id_seccion_encuesta: idSeccion, preguntas: questions.map((q) => ({ nombre: q.nombre })) }).then((response) => {
      toast.success('Las preguntas han sido guardadas correctamente');
      getQuestions();
    }).catch((error) => {
      dispatch(changeLoading({ loading: false }));
      console.log(error);
    });
  }

  useEffect(() => {
    getQuestions();
  },[]);

  const handleDelete = (indexToDelete: number) => {
    setQuestions((prevForms) =>
      prevForms.filter((_, index) => index !== indexToDelete)
    );
  };
  
  const handleAddQuestion = () => {
    const question = {
      nombre: ' ',
    };
    
    setQuestions((prevForms) => [question, ...prevForms]);
  };

  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(`/conf-encuestas/${idSemestre}/secciones/index`);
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
            textTransform: 'none',
          }}
          onClick={sendQuestions}
        >
          Guardar encuesta
        </Button>
      )
    }
  ]

  const handleTitleChange = (index: number, value: string) => {
    let updatedQuestions = [...questions];
    updatedQuestions[index].nombre = value;
    setQuestions(updatedQuestions);
  };

  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loadingForm, setLoadingForm ] = useState<boolean>(false);
  const [ loadSuccess, setLoadSuccess ] = useState<boolean>(true);
  
  return (
    <>
      { !loading ?
        ( loadSuccess ?
      <TabLayout title={"Registrar preguntas"} subtitle="Encuesta de retiro de cursos" buttons={arrayButtons}>
     
      <div
        style={{
          display: 'flex',
          width: '100%',
        }}
      >
        
        <div style={{ flex: '20%'}}>
          <Box sx={{ position: 'sticky', top: '130px', backgroundColor: 'white', zIndex: 100 }}>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize',
                width: '90%',
                height: '45px',
                marginRight: '20px',
                fontSize: '13px',
                marginTop: '9px',
              }}
              onClick={handleAddQuestion}
            ><FaPlus size={15} color="white" />
              &nbsp;&nbsp;Nueva pregunta
            </Button>
          </Box>
        </div>

        <div style={{ flex: '80%', overflowY: 'auto'  }}>
          {questions.map((question, index) => (
            <div key={index}>
              <Paper elevation={3} style={{ padding: '16px', marginBottom: '20px' }}>
                
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Pregunta"
                      variant="outlined"
                      value = {question.nombre}
                      onChange={(e) => {handleTitleChange(index, e.target.value)}}  
                      error={question.nombre === ""}
                      helperText={question.nombre === "" ? 'Debe llenar este campo' : ' '}
                      onClickCapture={() => {if(question.nombre === " "){handleTitleChange(index, "")}}}              
                    />
                  </Grid>
                </Grid>
                
                <Grid item xs={4}  sx={{ textAlign: 'right' }}>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => handleDelete(index)}
                    style={{ marginTop: '10px' }}
                  >
                  Eliminar Pregunta
                  </Button>
                </Grid>
            
              </Paper>
            </div>
          ))}
        </div>
        
      </div>
      
      </TabLayout>
      :
      <Box>
        <Typography variant={'h6'} sx={{ fontWeight: 600 }}>{ 'Las preguntas no se cargaron correctamente' }</Typography>
      </Box>
    ) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
  }
    </>
  )
}