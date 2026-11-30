import { Box, Paper, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { courseStyle } from "../styles/courseStyle";

interface Props {
  titulo: string | any;
  descripcion: string | any;
  buttons?: (() => JSX.Element)[];
  onCloseOutside: () => void;
}

export default function ModalComponent({
  titulo,
  descripcion,
  buttons = [],
  onCloseOutside,
}: Props) {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 680);
  const [isMobileGround, setIsMobileGround] = useState(window.innerWidth <= 500);
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 680);
      setIsMobileGround(window.innerWidth <= 500);
    };

    window.addEventListener("resize", checkIfMobile);
    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);

  const handleModalClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
        onCloseOutside(); // Cerrar el modal
    }
  };

  return (
    <Box
      id="modal-paper"
      sx={{ ...courseStyle.modalGround, minHeight: "100%", position: "fixed",}}
      onClick={handleModalClick}
    >
      <Paper
        elevation={3}
        id="modal-paper-content"
        sx={{
          ...courseStyle.modalTextGround,
          maxWidth: isMobile? "60%": "30%",
          minWidth: isMobile? "60%":"30%",
          marginLeft:"0px",
        }}
      >
        <Typography
          sx={{
            color: "var(--modal-text, #0F0F0F)",
            fontSize: "16px",
            fontWeight: "700",
            marginBottom: "10px",
            width: "90%",
          }}
        >
          {titulo}
        </Typography>
        <Typography
          sx={{
            color: "var(--modal-text, #0F0F0F)",
            fontSize: "15px",
            fontWeight: "400",
            marginBottom: "16px",
            width: "90%",
          }}
        >
          {descripcion}
        </Typography>
        <Box
          sx={{
            width: "90%",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: isMobileGround ? "center" : "flex-end",
          }}
        >
          {buttons.map((Button, index: number) => (
            <div key={index} style={{ marginLeft: isMobile? "10px" : "10px" }}>
              <Button />
            </div>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
