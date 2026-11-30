import React from 'react';
import { Paper, Typography, Button } from '@mui/material';

const DeliverableViewRevisionComponent = ({delivery,editingMode,setEditingMode,handleSubmit,isMobile,setState }: {
    delivery: any, 
    editingMode: boolean,
    setEditingMode: React.Dispatch<React.SetStateAction<boolean>>, 
    handleSubmit: (estado: string) => Promise<void>;
    isMobile: boolean,
    setState: React.Dispatch<React.SetStateAction<string>>, 
  }) =>  {
    return (
        <Paper 
            style={{ 
                width: "85%",
                padding: isMobile? "2px 5px 0px 0px":"2px 5px 0px 10px",
                margin: "20px 0",
                textAlign: "center",
                marginLeft: isMobile? "75px": "15px",
            }}
        >
            <Typography sx={{ fontSize: "18px", fontWeight: "bold", textDecoration: "underline", marginTop:'15px' }}>
                Revisión
            </Typography>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "0 auto", maxWidth: "600px", marginTop: "15px" }}>
                {/*First column of content*/}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <Typography sx={{ fontSize: "15px"}}>
                        {delivery && delivery.alumno && delivery.alumno[0] ? delivery.alumno[0].nombre + " " + delivery.alumno[0].apellido_paterno + " " + delivery.alumno[0].apellido_materno : "Cargando..."}
                    </Typography>
                </div>
            </div>

            <div style={{ marginTop: "13px", marginBottom: "10px"  }}>
                {editingMode ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' , alignItems: 'center' }}>
                        <Typography sx={{
                            border: 2, 
                            borderRadius: 1,
                            marginTop: "0%", 
                            display: 'flex', 
                            justifyContent: 'center', 
                            width: '50%',
                            color: delivery.estado_rev_sup === "OBSERVADO" ? "red" : (delivery.estado_rev_sup === "APROBADO" ? "green" : "blue"),
                            fontWeight: 'bold',
                            fontSize: 10
                        }}>
                            {delivery.estado_rev_sup}
                        </Typography>

                        <Button 
                            variant="contained" 
                            color="primary" 
                            sx={{ 
                                textTransform: 'capitalize', 
                                width: "90%", 
                                maxWidth: "600px", 
                                padding: "10px 5px",
                                fontSize: 'larger'
                            }}
                            onClick={() =>  setEditingMode(false)}
                        >
                            Editar revisión
                        </Button>
                    </div>

                ):(
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' , alignItems: 'center' }}>
                        <Button 
                            variant="outlined" 
                            color="primary" 
                            sx={{ 
                                textTransform: 'capitalize', 
                                width: "90%", 
                                maxWidth: "600px", 
                                padding: "10px 5px",
                                fontSize: '12px'
                            }}
                            onClick={()=>{
                                handleSubmit("APROBADO");
                            }} 
                        >
                            Aprobar
                        </Button>

                        <Button
                            variant="outlined"
                            color="error"
                            sx={{ 
                                textTransform: 'capitalize', 
                                width: "90%", 
                                maxWidth: "600px", 
                                padding: "10px 5px", 
                                fontSize: '12px'
                            }}
                            onClick={()=>{
                                handleSubmit("OBSERVADO");
                            }}  
                        >
                            Observar
                        </Button>
                    </div>
                )}
            </div>
        </Paper>
    );
};

export default DeliverableViewRevisionComponent;
