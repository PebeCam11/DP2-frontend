import {
    Box,
    Button,
    Typography,
    Paper,
    Grid,
  } from "@mui/material";
import { courseStyle } from "../../../styles/courseStyle";
import {Checkbox} from "@mui/material";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";

interface CourseModalProps {
    exit: () => void, // Una función que se ejecutará al cerrar el modal
    deliverablesDownload: DeliverableDownload[],
    setModalLoading: (modalLoading: boolean) => void
    handleCheckBoxChange: (idArch: number) => void
}  

interface DeliverableDownload {
    nombre_entregable: string,
    id_entregablealumno: number
}

export default function DownloadModal ({exit, deliverablesDownload, setModalLoading, handleCheckBoxChange} : CourseModalProps) {


    return(
        <>

            <Box sx={{...courseStyle.modalGround}}>
            <Paper elevation={3} sx={courseStyle.modalTextGround}>
                <Grid container direction="column">
                <Grid item>
                    <div style={{...courseStyle.modalTitleCourse, marginBottom:"1rem"}}>
                    <Typography variant="h6" sx={{fontWeight: "700"}}>Seleccionar entregables</Typography>
                    <Typography sx={{}}>Seleccione los entregables que desee descargar</Typography>
                    </div>
                </Grid>

                <Grid item sx={{marginBottom: '5%'}}>
                <FormControl component="fieldset">
                    <FormGroup aria-label="position">
                        { deliverablesDownload.length !== 0 ? (
                        deliverablesDownload.map((deliverableDownload)=>{
                            return (
                                <FormControlLabel
                                    value={deliverableDownload.id_entregablealumno}
                                    control={<Checkbox color="primary" onChange={()=>{handleCheckBoxChange(deliverableDownload.id_entregablealumno)}}/>}
                                    label={deliverableDownload.nombre_entregable}
                                    labelPlacement="end"
                                />
                            )
                        })):(<><Typography sx={{my: '5%'}}>No hay entregables disponibles</Typography></>)}
                       
                    </FormGroup>
                </FormControl>
                </Grid>

                <Grid item style={{...courseStyle.modalButtonCourse}}>
                    <Button
                    variant="outlined"
                    onClick={() => {
                        exit();
                    }}
                    sx={{
                        // ...courseStyle.modalCancelledCourse,
                        height: '2.5rem',
                        width: '9rem',
                        marginRight: '1rem',
                        '&:hover': { backgroundColor: 'white' },
                    }}
                    >
                    Cancelar
                    </Button>
                    <Button
                    variant="contained"
                    color="primary"
                    onClick={() => {
                        // downloadDeliverables();
                        setModalLoading(true);
                        exit();
                    }}
                    sx={{
                        // ...courseStyle.modalSavedCourse,
                        height: '2.5rem',
                        width: '9rem',
                    }}
                    >
                    Descargar
                    </Button>
                </Grid>

                </Grid>
            </Paper>
            </Box>    

        </>
    )
}