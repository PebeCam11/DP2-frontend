import React, { useState } from "react";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
//import DeleteIcon from "@mui/icons-material/Delete";
//import AddIcon from "@mui/icons-material/Add";
//import EditIcon from "@mui/icons-material/Edit";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { courseStyle } from "../../../styles/courseStyle";
import { FaHome, FaFolder, FaBookmark, FaEdit, FaTrash } from "react-icons/fa";

export const NewSection = () => {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={8}>
        {/* Espacio que ocupa el 70% del ancho */}
        Indicaciones Generales
        <Button startIcon={<FaEdit />}> </Button>
        <Button startIcon={<FaTrash />}> </Button>
      </Grid>
      <Grid item xs={4}>
        {/* Espacio que ocupa el 30% del ancho */}

        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: "capitalize",
            marginTop: "16px",
          }}
          onClick={handleOpenMenu}
        >
          + Nuevo Entregable
        </Button>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleCloseMenu}
        >
          <MenuItem onClick={handleCloseMenu}>Entregable Normal</MenuItem>
          <MenuItem onClick={handleCloseMenu}>Formulario</MenuItem>
        </Menu>
      </Grid>
    </Grid>
  );
};
