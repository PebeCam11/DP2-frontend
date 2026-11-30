import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorPage } from "../ErrorPage";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import colorConfigs from "../../configs/colorConfigs";
import { courseStyle } from "../../styles/courseStyle";
import { axiosClient } from "../../services/axiosClient";
import { TabLayout } from "../TabLayout";
import ModalComponent from "../ModalComponent";

interface Horario {
  id_horario: number;
  codigo: string;
  color: string;
  nombre: string;
  cursoxsemestre_info: CursoxSemestreInfo;
}

interface CursoxSemestreInfo {
  id: number;
  nombre: string;
  habilitado: boolean;
  curso_info: CursoInfo;
}

interface CursoInfo {
  id_curso: number;
  nombre: string;
  codigo: string;
  descripcion: string;
  especialidad: number;
}

export const SurveyResultsMainPage = () => {
  const { idSemestre } = useParams();
  const [modalComponent, setModalComponent] = useState<boolean>(false);
  if (!parseInt(idSemestre ?? "")) return <ErrorPage />;
  const navigate = useNavigate();

  const handleButtonClick = (idHorario: number) => {
    navigate(`/conf-encuestas/${idSemestre}/resultados/${idHorario}/index`);
  };

  const handleClick = () => {
    navigate(`/conf-encuestas/main`);
    // setModalComponent(true);
  };

  const [listSelectCourse, setListSelectCourse] = useState<Horario[]>([]);
  const [loadingArch2, setLoadingArch2] = useState<boolean>(true);

  const getCourse = async () => {
    setLoadingArch2(true);
    try {
      const response = await axiosClient().get(
        `rolusuarios/obtener_horarios_por_semestre/?id_semestre=${idSemestre}`
      );
      const data = response.data;
      setListSelectCourse(data);
      console.log(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingArch2(false);
    }
  };

  useEffect(() => {
    getCourse();
  }, []);

  const [subtitulo, setSubtitulo] = useState<string>(
    "Encuesta de retiro de curso"
  );

  const arrayButtons = [
    () => {
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'capitalize',
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
      );
    },
  ];
  // const arrayButtons2 = [
  //   () => {
  //     const handleClick2 = () => {
        
  //     }
  //     return (
  //       <Button
  //         variant="outlined"
  //         color="primary"
  //         sx={{
  //           textTransform: 'capitalize',
  //           marginRight:"10px"
  //         }}
  //         onClick={() => handleClick2()}
  //       >
  //         Regresar
  //       </Button>
  //     );
  //   },
  //   () => {
  //     const handleClick3 = () => {
        
  //     }
  //     return (
  //       <Button
  //         variant="contained"
  //         color="primary"
  //         sx={{
  //           textTransform: 'capitalize'
  //         }}
  //         onClick={() => handleClick3()}
  //       >
  //         Guardar
  //       </Button>
  //     )
  //   }
  // ];

  return (
    <TabLayout
      title={"Consultar resultados - 2023-2"}
      subtitle={subtitulo}
      buttons={arrayButtons}
    >
      {!loadingArch2 ? (
        <>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                marginTop: "30px",
                flexWrap: "wrap",
              }}
            >
              {listSelectCourse && listSelectCourse.length > 0 ? (
                listSelectCourse.map((item, index) => (
                  <Button
                    sx={{
                      marginRight: "10px",
                      padding: "0px 0px 0px 0px",
                      borderRadius: "9px 9px var(--none, 0px) var(--none, 0px)",
                      maxWidth: "276px",
                      minWidth: "276px",
                      marginBottom: "10px",
                    }}
                    onClick={() => handleButtonClick(item.id_horario)}
                  >
                    <Paper
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        minHeight: "227px",
                        maxHeight: "227px",
                        borderRadius:
                          "9px 9px var(--none, 0px) var(--none, 0px)",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "row",
                          minHeight: "100%",
                          maxHeight: "100%",
                        }}
                      >
                        <div
                          style={{
                            ...courseStyle.subCard,
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          <div
                            style={{
                              ...courseStyle.subCardTitle,
                              display: "flex",
                              flexDirection: "column",
                              backgroundColor: item.color,
                            }}
                          >
                            <Typography
                              variant="h6"
                              sx={courseStyle.subCardTitle1}
                            >
                              {item.cursoxsemestre_info.curso_info.nombre}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={courseStyle.subCardTitle2}
                            >
                              {item.cursoxsemestre_info.curso_info.codigo}
                            </Typography>
                          </div>

                          <Box
                            sx={{
                              ...courseStyle.subCardGroundDescription,
                              textAlign: "justify",
                            }}
                          >
                            <Typography>
                              {item.cursoxsemestre_info.curso_info.descripcion}
                            </Typography>
                          </Box>

                          <Box sx={{ marginTop: "0px", marginBottom: "5px" }}>
                            <Divider sx={{ borderBottom: "1px solid" }} />
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              marginRight: "10px",
                              fontSize: "13px",
                              fontWeight: "600",
                            }}
                          >
                            {item.nombre}
                          </Box>
                        </div>
                      </Box>
                    </Paper>
                  </Button>
                ))
              ) : (
                <></>
              )}
            </Box>
            {/* {modalComponent && 
            <ModalComponent titulo={"Hola"} descripcion={"¿Estás seguro de liberar la encuesta para los alumnos que se han retirado del curso?"}
            buttons={arrayButtons2}/>} */}
        </>
      ) : (
        <Box
          sx={{
            marginTop: "20px",
            fontSize: "20px",
            fontWeight: "600",
            marginLeft: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress />
        </Box>
      )}
    </TabLayout>
  );
};
