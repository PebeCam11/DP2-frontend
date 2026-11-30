import React from 'react';
import { Paper, Typography, Button } from '@mui/material';

const DeliverableViewNoteComponent = ({ delivery, editingMode, setEditingMode, handleSubmit, isMobile, totalScore }: 
    {
        delivery: any,
        editingMode: boolean,
        setEditingMode: React.Dispatch<React.SetStateAction<boolean>>,
        handleSubmit: (estado: string) => Promise<void>;
        isMobile: boolean,
        totalScore: number,
    }) => {
    return (
        <Paper 
            style={{ 
              width: "85%",
              padding: isMobile? "2px 5px 0px 0px":"2px 5px 0px 10px",
              margin: "20px 0",
              textAlign: "center",
              marginLeft: isMobile? "75px": "20px",
            }}
        >
            <Typography sx={{ fontSize: "18px", fontWeight: "bold", textDecoration: "underline", marginTop:'15px' }}>
                Nota Final
            </Typography>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "0 auto", maxWidth: "600px", marginTop: "15px" }}>
                {/*First column of content*/}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <Typography sx={{ fontSize: "15px"}}>
                        {delivery && delivery.alumno && delivery.alumno[0] ? delivery.alumno[0].nombre + " " + delivery.alumno[0].apellido_paterno + " " + delivery.alumno[0].apellido_materno : "Cargando..."}
                    </Typography>
                    <div style={{ fontSize: "25px", fontWeight: "600", margin: "5px" }}>
                        {(!editingMode) ? 
                            (totalScore % 1 !== 0 ? totalScore.toFixed(2) : totalScore) 
                            :
                            (delivery && delivery.nota_final !== null
                                ? (Number(delivery.nota_final) % 1 !== 0
                                    ? parseFloat(delivery.nota_final).toFixed(2)
                                    : delivery.nota_final)
                                : "--"
                            )
                        }
                        /20
                    </div>
                </div>
            </div>

            <div style={{ marginTop: "10px" }}>
                <Button 
                  variant="contained" 
                  color="primary" 
                  sx={{ textTransform: 'capitalize', width: "90%", maxWidth: "600px", padding: "10px 5px" , marginBottom:"10px"}} 
                  onClick={() => {
                    if(editingMode) {
                      setEditingMode(false);
                    } else {
                      handleSubmit("REVISADO");
                    }
                  }}
                >
                    {editingMode ? "Editar revisión" : "Enviar Calificación"}
                </Button>
            </div>
        </Paper>
    );
};

export default DeliverableViewNoteComponent;
