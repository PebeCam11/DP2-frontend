import {
  Box,
  Button,
  CircularProgress,
  Rating,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import colorConfigs from "../../configs/colorConfigs";
import { ErrorPage } from "../ErrorPage";
import { axiosClient } from "../../services/axiosClient";
import { TabLayout } from "../TabLayout";

interface Pregunta {
  id_pregunta_encuesta: number;
  nombre: string;
  seccion_encuesta: number;
  calificacion: number | null;
}

interface Seccion {
  id_seccion_encuesta: number;
  nombre: string;
  preguntas: Pregunta[];
}

interface Encuesta {
  id_encuesta: number;
  supervisor: string;
  secciones: Seccion[];
}

export const SurveyResultsStudentViewPage = () => {
  const { idSemestre, idHorario, idAlumno } = useParams();
  if (
    !parseInt(idSemestre ?? "") &&
    !parseInt(idHorario ?? "") &&
    !parseInt(idAlumno ?? "")
  )
    return <ErrorPage />;
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/conf-encuestas/${idSemestre}/resultados/${idHorario}/index`);
  };

  const [subtitulo, setSubtitulo] = useState<string>("");

  const [survey, setSurvey] = useState<Encuesta>();
  const [loadingArch2, setLoadingArch2] = useState<boolean>(true);

  const listSurvey = () => {
    setLoadingArch2(true);
    axiosClient()
      .get(
        `encuesta/obtener_promedio_pregunta_supervisor/?id_supervisor=${idAlumno}&id_horario=${idHorario}`
      )
      .then((response) => {
        const data = response.data;
        setSurvey(data);
        console.log(data);
        // const nombre = data?.supervisor;
        // if (nombre !== undefined && nombre !== null) {
        setSubtitulo(data.supervisor);
        // }
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setLoadingArch2(false);
      });
  };

  useEffect(() => {
    listSurvey();
  }, []);

  const arrayButtons = [
    () => {
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: "capitalize",
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
      );
    },
  ];

  return (
    <>
      {!loadingArch2 ? (
        <TabLayout
          title={"Consultar resultados - 2023-2"}
          subtitle={subtitulo}
          buttons={arrayButtons}
        >
          <>
            {survey?.secciones && survey.secciones.length > 0 ? (
              <>
                {survey.secciones.map((item) => (
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <Typography
                      sx={{
                        color: "var(--Primary, #1C2536)",
                        fontWeight: "700",
                        fontSize: "18px",
                        marginTop: "10px",
                      }}
                    >
                      {item.nombre}
                    </Typography>

                    <Box
                      sx={{
                        height: "2px",
                        backgroundColor: colorConfigs.secondary,
                        m: 0,
                        mt: 0,
                        marginBottom: "20px",
                      }}
                    ></Box>

                    {item.preguntas && item.preguntas.length > 0 ? (
                      <>
                        {item.preguntas.map((itemSecond, index) => (
                          <>
                            <Box
                              sx={{
                                padding:
                                  "var(--none, 15px) var(--none, 25px) var(--none, 10px) var(--none, 18px)",
                                gap: "var(--none, 1px)",
                                borderRadius: "var(--borderRadius, 4px)",
                                border: "1px solid rgba(148, 155, 166, 0.50)",
                                marginBottom: "10px"
                              }}
                            >
                              <Box
                                sx={{ display: "flex", flexDirection: "row" }}
                              >
                                <Typography sx={{ marginRight: "5px" }}>
                                  {index + 1}
                                  {"."}
                                </Typography>
                                <Typography>{itemSecond.nombre}</Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "flex-end",
                                  alignItems: "center",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    flexDirection: "row",
                                  }}
                                >
                                  <Typography
                                    variant="h6"
                                    sx={{
                                      fontSize: "1.2rem",
                                      color: "#5064F7",
                                      fontWeight: 600,
                                      mr: 1,
                                    }}
                                  >
                                    {itemSecond.calificacion
                                      ? itemSecond.calificacion
                                      : 0}
                                  </Typography>
                                  <Rating
                                    name="read-only"
                                    value={
                                      itemSecond.calificacion
                                        ? itemSecond.calificacion
                                        : 0
                                    }
                                    readOnly
                                    sx={{
                                      color: "#5064F7",
                                      borderRadius: "20px",
                                    }}
                                  />
                                </div>
                              </Box>
                            </Box>
                          </>
                        ))}
                      </>
                    ) : (
                      <></>
                    )}
                  </Box>
                ))}
              </>
            ) : (
              <></>
            )}
          </>
        </TabLayout>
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
    </>
  );
};
