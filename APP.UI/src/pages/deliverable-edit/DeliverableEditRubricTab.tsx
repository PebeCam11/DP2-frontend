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

export const DeliverableEditRubricTab = () => {
  const [rubricData, setRubricData] = useState([{
    title: ' ',
    score: 0,
    description: ' ',
    }
  ]);
  const dispatch = useDispatch();
  const[message, setMessage] = useState("");
  const[messageChecked, setMessageChecked] = useState("");
  const navigate = useNavigate();
  const { idCurso, idEntregable } = useParams();
  //const { roleName }: IUserData = useSelector((state: any) => state.user);
  if (!parseInt(idEntregable ?? "")) return (<ErrorPage />);
  if (!parseInt(idCurso ?? "")) return (<ErrorPage />);


  const getRubric = async() => { 
    try{
      let response;
      response = await axiosClient().get(`/entregables/${idEntregable}`);
      const rubrica = JSON.parse(response.data.rubrica);
      if(rubrica !== null) {
        setRubricData(rubrica);
      }
      setLoading(false);
      setLoadSuccess(true);
    }
    catch(error){
      console.error('Error getting rubric: ${error.message}');
    }
  }
  
  const sendRubric = async() => {
    let response;
    if(rubricData.reduce((a, b) => a + b.score, 0) !== 20) 
      toast.warn(`La suma del puntaje debe ser 20`);
    else{
      dispatch(changeLoading({ loading: true }));
      await axiosClient().put(`/entregables/${idEntregable}/`, { rubrica: JSON.stringify(rubricData) }).then((response) => {
        console.log(response);
        dispatch(changeLoading({ loading: false }));
        toast.success('La rúbrica ha sido registrada correctamente');
      }).catch((error) => {
        dispatch(changeLoading({ loading: false }));
        console.log(error);
      });
    }
  }

  useEffect(() => {
    getRubric();
  },[]);
  
  const handleSendData = () => { 
    let flag = 0;
    // Map over the rubricForms and send each form's data individually
    for (let i = 0; i < rubricData.length; i++) {
      const title = rubricData[i].title;
      const score = rubricData[i].score;
      const description = rubricData[i].description;

      //if the form is empty
      if (title === "" || score === 0 || description === "") {
        setMessage("Debe llenar todos los campos del rubro "+ ++i);
      }
      //if the form is not empty
      else {
        //if the score is not a number
        if (isNaN(score)) {
          setMessage("El puntaje del rubro "+ ++i + " debe ser un número");
          
        }
        //if the score is a number
        else {
          //if the score is not between 0 and 20
          if (score < 0 || score > 20) {
            setMessage("El puntaje del rubro "+ ++i + " debe estar entre 0 y 20");
          }
          //if the score is between 0 and 20
          else {
            //if the form is valid
            setMessageChecked("Formulario válido");
            flag = 1;
          }
        }
      }
    };
    if (flag === 1) sendRubric();
    console.log(rubricData);
  };

  const handleDelete = (indexToDelete: number) => {
    // Remove the component and corresponding values
    console.log(indexToDelete);
    setRubricData((prevForms) =>
      prevForms.filter((_, index) => index !== indexToDelete)
    );
  };
  
  const handleAddRubric = () => {
    const rubric = {
      title: ' ',
      score: 0,
      description: ' ',
      };
    
    setRubricData((prevForms) => [rubric, ...prevForms]);
  };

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
    },
    () => {
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={handleSendData}
        >
          Guardar rúbrica
        </Button>
      )
    }
  ]

  //Función que actualice el valor del titulo de acuerdo al valor del index del arreglo y el nuevo valor
  const handleTitleChange = (index: number, value: string) => {
    let updatedForms = [...rubricData];
    updatedForms[index].title = value;
    setRubricData(updatedForms);
  };
  const handleScoreChange = (index: number, value: string) => {
    let updatedForms = [...rubricData];
    updatedForms[index].score = parseInt(value);
    setRubricData(updatedForms);
  };
  const handleDescriptionChange = (index: number, value: string) => {
    let updatedForms = [...rubricData];
    updatedForms[index].description = value;
    setRubricData(updatedForms);
  };

  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loadingForm, setLoadingForm ] = useState<boolean>(false);
  const [ loadSuccess, setLoadSuccess ] = useState<boolean>(true);
  
  return (
    <>
      { !loading ?
        ( loadSuccess ?
      <TabLayout title={"Rúbrica"} buttons={arrayButtons}>
     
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
            onClick={handleAddRubric}
          ><FaPlus size={15} color="white" />
            &nbsp;&nbsp;Nuevo Rubro
          </Button>

          <div style={{ marginTop: '16px', width: '90%'}}>
          <Paper elevation={3} style={{ padding: '16px', marginBottom: '16px', marginRight: "2px", position: 'sticky'}}
          >
            <Typography
              variant={"h6"}
              sx={{
                fontWeight: 500,
                fontSize: '14px',
                display: 'inline', // Para mostrar todo el contenido en la misma línea
                whiteSpace: 'nowrap', // Para evitar el ajuste de línea automático
              }}
            >
              Suma de Puntaje:              
              {!rubricData || (Array.isArray(rubricData) && rubricData.length === 0) ? (
                <Typography
                  variant={"h6"}
                  sx={{
                    fontWeight: 700,
                    fontSize: '14px',
                    color: 'black',
                    display: 'inline',
                    whiteSpace: 'nowrap',
                  }}
                >
                  &nbsp;&nbsp;0
                </Typography>
              ): Number.isNaN(rubricData.reduce((a, b) => a + b.score, 0)) ? (
                <Typography
                  variant={"h6"}
                  sx={{
                    fontWeight: 700,
                    fontSize: '14px',
                    color: 'black',
                    display: 'inline', // Para mostrar todo el contenido en la misma línea
                  whiteSpace: 'nowrap', // Para evitar el ajuste de línea automático
                  }}
                >
                &nbsp;&nbsp;0
                </Typography>
              ) : 
              //Si la suma es 20, se muestra en verde
              rubricData.reduce((a, b) => a + b.score, 0) === 20 ? (
                <Typography
                  variant={"h6"}
                  sx={{
                    fontWeight: 500,
                    fontSize: '14px',
                    color: 'green',
                    display: 'inline', // Para mostrar todo el contenido en la misma línea
                    whiteSpace: 'nowrap', // Para evitar el ajuste de línea automático
                  }}
                >
                &nbsp;&nbsp;{rubricData.reduce((a, b) => a + b.score, 0)}
                </Typography>
              ) :
              (
                <Typography
                  variant={"h6"}
                  sx={{
                    fontWeight: 500,
                    fontSize: '14px',
                    color: 'red',
                    display: 'inline', // Para mostrar todo el contenido en la misma línea
                    whiteSpace: 'nowrap', // Para evitar el ajuste de línea automático
                  }}
                >
                &nbsp;&nbsp;{rubricData.reduce((a, b) => a + b.score, 0)}
                </Typography>
              )}
              
            </Typography>
            
            {!rubricData || (Array.isArray(rubricData) && rubricData.length === 0) ? (
                <Typography
                  variant={"h6"}
                  sx={{
                    fontWeight: 700,
                    fontSize: '14px',
                    color: 'black',
                    display: 'inline',
                    whiteSpace: 'nowrap',
                  }}
                >
                  &nbsp;&nbsp;0
                </Typography>
              ) : rubricData.reduce((a, b) => a + b.score, 0) !== 20 && (
              <Typography
                variant={"h6"}
                sx={{
                  fontWeight: 500,
                  fontSize: '14px',
                  color: 'red',
                }}
              >
              La suma de puntaje debe ser 20
              </Typography>
            )}

          </Paper>
          </div>
          </Box>
        </div>

        <div style={{ flex: '80%', overflowY: 'auto'  }}>
          {rubricData.map((rubric, index) => (
            <div key={index}>
              <Paper elevation={3} style={{ padding: '16px', marginBottom: '20px' }}>
                
                <Grid container spacing={2}>
                  <Grid item xs={9}>
                    <TextField
                      fullWidth
                      label="Título del Rubro (requerido)"
                      variant="outlined"
                      value = {rubric.title}
                      onChange={(e) => {handleTitleChange(index, e.target.value)}}  
                      error={rubric.title === ""}
                      helperText={rubric.title === "" ? 'Debe llenar este campo' : ' '}
                      onClickCapture={() => {if(rubric.title === " "){handleTitleChange(index, "")}}}
                                        
                    />
                  </Grid>
                  <Grid item xs={3}>
                    <TextField
                      fullWidth
                      label="Puntaje (requerido)"
                      type="number"
                      inputProps={{ min: 0, max: 20 }}
                      value = {rubric.score}
                      onChange={(e) => {handleScoreChange(index, e.target.value)}}
                      error={rubric.score.toString() === NaN.toString()}
                      helperText={rubric.score.toString() === NaN.toString() ? 'Debe tener puntaje' : ' '}
                      onClick={() => {if(rubric.score === 0){handleScoreChange(index, "")}}}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Descripción del Rubro"
                      variant="outlined"
                      multiline
                      rows={4}
                      value = {rubric.description}
                      onChange={(e) => {handleDescriptionChange(index, e.target.value)}}
                      error={rubric.description === ""}
                      helperText={rubric.description === "" ? 'Debe llenar este campo' : ' '}
                      onClickCapture={() => {if(rubric.description === " "){handleDescriptionChange(index, "")}}}  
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
                  Eliminar Rubro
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
        <Typography variant={'h6'} sx={{ fontWeight: 600 }}>{ 'La rúbrica no se cargó correctamente' }</Typography>
      </Box>
    ) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
  }
    </>
  )
}