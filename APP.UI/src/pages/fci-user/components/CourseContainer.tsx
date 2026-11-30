import { courseStyle } from "../../../styles/courseStyle";
// import { PencilSquare } from "react-bootstrap-icons";
import {
  Box,
  Button,
//   CardMedia,
  CircularProgress,
  Divider,
//   Grid,
//   IconButton,
  Paper,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

interface CursoInfo {
  id_curso: number;
  nombre: string;
  codigo: string;
  descripcion: string;
  especialidad: number;
}

interface CursoxSemestreInfo {
  id: number;
  nombre: string;
  habilitado: boolean;
  curso_info: CursoInfo;
}

interface Horario {
  id_horario: number;
  codigo: string;
  nombre: string;
//   color: string;
  cursoxsemestre_info: CursoxSemestreInfo;
}

interface Props {
  courses: Array<Horario>;
  loadingArch2: boolean;
}

export default function CourseContainer({ courses, loadingArch2 }: Props) {
  const navigate = useNavigate();

  const [courseColors, setCourseColors] = useState<string[]>([]);
  
  const handleButtonClick = (horario: number) => {
    navigate(`/cursos/fci/${horario}/entregas/index`);
  };

  useEffect(() => {
    const colors: string[] = [];
    for (let i = 0; i < courses.length; i++) {
      colors.push(getRandomColor());
    }
    setCourseColors(colors);
  }, [courses]);

  function getRandomColor() {
    const letters = '123456789A';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 8)]; // Usar solo las primeras 8 letras del rango
    }
    return color;
  }
  
  return (
    !loadingArch2?
    (
      <>
      {courses.length > 0 ? (
        <>
          {courses.map((cur, index) => {
            // const randomColor = courseColors[index];
            return (
              <Button 
              sx={{marginLeft: index === 0 ? "0px" : "0px", padding: "0px 0px 0px 0px",
              borderRadius: "9px 9px var(--none, 0px) var(--none, 0px)", }}
              onClick={() => handleButtonClick(cur.id_horario)}
              >
                <Paper
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    minHeight:"227px",
                    maxHeight:"227px",
                    borderRadius: "9px 9px var(--none, 0px) var(--none, 0px)",
                  }}
                >
                  <Box sx={{ display: "flex", flexDirection: "row", minHeight:"100%", maxHeight:"100%" }}>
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
                          backgroundColor: courseColors[index]
                        }}
                      >
                        <Typography variant="h6" sx={courseStyle.subCardTitle1}>
                          {cur.cursoxsemestre_info.curso_info.nombre}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={courseStyle.subCardTitle2}
                        >
                          {cur.cursoxsemestre_info.curso_info.codigo}
                        </Typography>
                      </div>

                      <Box
                        sx={{
                          ...courseStyle.subCardGroundDescription,
                          textAlign: "justify",
                        }}
                      >
                        <Typography>
                          {cur.cursoxsemestre_info.curso_info.descripcion}
                        </Typography>
                      </Box>

                      <Box sx={{ marginTop: "0px", marginBottom: "5px" }}>
                        <Divider sx={{ borderBottom: "1px solid" }} />
                      </Box>

                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems:"center",
                          marginRight: "10px",
                          fontSize: "13px",
                          fontWeight: "600",
                        }}
                      >
                        {cur.nombre}
                      </Box>
                    </div>
                  </Box>
                </Paper>
              </Button>
            );
          })}
        </>
      ) : (
        <div
          style={{
            marginTop: "20px",
            fontSize: "20px",
            fontWeight: "600",
            marginLeft: "30px",
          }}
        >
          No se encontró cursos
        </div>
      )}
    </>
    )
    :
    (
      <Box sx={{ 
      marginTop: "20px",
      fontSize: "20px",
      fontWeight: "600",
      marginLeft: "10px", }}> 
        <CircularProgress /> 
      </Box>
      )
  );
}
