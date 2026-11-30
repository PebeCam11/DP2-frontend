import { Box, CircularProgress, Paper, Typography } from "@mui/material";
import { courseStyle } from "../../styles/courseStyle";
import { useEffect } from "react";
import { axiosClient } from "../../services/axiosClient";
import { toast } from "react-toastify";

interface Props {
  setModalLoading: React.Dispatch<React.SetStateAction<boolean>>;
  alumno: any;
  horario: any;
  entregableAlumno: any;
}

interface ISection {
  alumno: number | any;
  horario: number | any;
  entregable_alumno: number | any;
}

export default function ModalLoading({
  setModalLoading,
  alumno,
  horario,
  entregableAlumno,
}: Props) {
  const handleDownloadAll = async () => {
    let newSection: ISection = {
      alumno: alumno,
      horario: horario,
      entregable_alumno: entregableAlumno,
    };
    axiosClient()
      .post("/entregable_alumnos/generar_zip_entregables/", newSection, {
        responseType: "blob",
      })
      .then((response) => {
        const blob = new Blob([response.data], {
          type: "application/x-zip-compressed",
        });
        // remove " from filename
        const filename = response.headers["content-disposition"]
          .split("filename=")[1]
          .replace(/"/g, "");
        console.log(filename);

        // Create a temporary URL for the Blob
        const url = window.URL.createObjectURL(blob);

        // Create an anchor element to trigger the download
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.style.display = "none";

        // Add the anchor element to the document and trigger the click event
        document.body.appendChild(a);
        a.click();

        // Remove the anchor element and revoke the Blob URL
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        setModalLoading(false);
      });
  };

  useEffect(() => {
    // const timer = setTimeout(() => {
    //   setModalLoading(false); // Cambia setModalLoading a false después de 2 segundos
    // }, 2000);

    handleDownloadAll();
    

    // Limpiar el temporizador si el componente se desmonta antes de que se complete
    // return () => clearTimeout(timer);
  }, []);

  return (
    <Box sx={{ ...courseStyle.modalGround }}>
      <Paper
        elevation={3}
        sx={{ ...courseStyle.modalTextGround, maxWidth: "430px" }}
      >
        <Typography
          sx={{
            color: "var(--modal-text, #0F0F0F)",
            fontSize: "16px",
            fontWeight: "700",
            marginBottom: "5px",
          }}
        >
          Descargando archivos
        </Typography>
        <Typography
          sx={{
            color: "var(--modal-text, #0F0F0F)",
            fontSize: "15px",
            fontWeight: "500",
            marginBottom: "5px",
          }}
        >
          Documentos descargando. Espere un momento.
        </Typography>
        <Box
          sx={{ display: "flex", justifyContent: "center", marginTop: "10px" }}
        >
          <CircularProgress />
        </Box>
      </Paper>
    </Box>
  );
}
