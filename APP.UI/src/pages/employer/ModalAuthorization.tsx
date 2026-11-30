import { useEffect, useState } from "react";
import { courseStyle } from "../../styles/courseStyle";
import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import { axiosClient } from "../../services/axiosClient";
import { toast } from "react-toastify";

interface Props{
    setModalApproved: React.Dispatch<React.SetStateAction<boolean>>;
    entregableAlumno:any;
    estado: string;
    onCloseOutside: () => void;
    cambioFirmado: boolean;
    setCambioFirmado: React.Dispatch<React.SetStateAction<boolean>>;
}

interface ISection {
  observacion:string;
  nota_parcial:number;
  entregable_alumno:number|any;
  archivos:any[];
  estado:string;
  dni:number|any;
  password:string;
}

export default function ModalAuthorization(
  {setModalApproved,entregableAlumno, estado, onCloseOutside,cambioFirmado,setCambioFirmado}:Props)
  {
  const [dni, setDni] = useState('');
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 680);
  const handleInputChangeDNI = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const inputValue = event.target.value;
  
    const soloNumeros = /^[0-9]*$/;
    
    if (inputValue==='' || soloNumeros.test(inputValue)) {
      setDni(inputValue);
      setError(false);
    }else{
      setError(true);
    }
  };
  const handleInputChangePassword = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setPassword(event.target.value.toString());
  };

  const handleDownloadAll = () => {
    let newSection: ISection = {
      observacion:"",
      nota_parcial:0,
      entregable_alumno:entregableAlumno,
      archivos:[],
      estado:"APROBADO",
      dni:dni,
      password:password,
    }
    axiosClient().post('/retroalimentaciones/', newSection).then((response) => {
      toast.success('Firma exitosa. Su firma ha sido registrada correctamente.');
      setModalApproved(false);
      setCambioFirmado(!cambioFirmado);
    }).catch((err) => {
      console.log(err);
      toast.error('Hubo un error en el firmado. Inténtelo de nuevo');
    });
  }

  const signDocument = () =>{
    handleDownloadAll();
  }

  const handleModalClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
        onCloseOutside(); // Cerrar el modal
    }
  };

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 680);
    };

    window.addEventListener("resize", checkIfMobile);
    return () => {
      window.removeEventListener("resize", checkIfMobile);
    };
  }, []);
  
  return (
    <Box sx={{ ...courseStyle.modalGround, minHeight: "100%", position: "fixed" }} onClick={handleModalClick}>
      <Paper elevation={3} 
      sx={{ ...courseStyle.modalTextGround, 
      maxWidth: isMobile? "60%": "40%",
      minWidth: isMobile? "60%":"40%",
      marginLeft:"0px",}}>
        <Typography
          sx={{
            color: "var(--modal-text, #0F0F0F)",
            fontSize: "16px",
            fontWeight: "700",
            marginBottom: "10px",
          }}
        >
          Acuerdo de validación y aprobación
        </Typography>

        <Typography
          sx={{
            color: "var(--modal-text, #0F0F0F)",
            textAlign: "justify",
            fontSize: "15px",
            fontWeight: "400",
            marginBottom: "5px",
            width:"90%"
          }}
        >
          Al aprobar este documento, usted está validando la conformidad con el
          contenido del mismo, asumiendo la responsabilidad de su revisión por
          los revisores del curso en el cual se encuentra matriculado el alumno
          y cumplimiento en los términos acordados. Además, se procederá a
          añadir su firma digital al documento actual como constancia de su
          aprobación y acuerdo con lo estipulado en el mismo.
        </Typography>

        <Typography
          sx={{
            color: "var(--modal-text, #0F0F0F)",
            textAlign: "justify",
            fontSize: "15px",
            fontWeight: "400",
            marginBottom: "5px",
            width:"90%"
          }}
        >
          Para confirmar su identidad, por favor ingrese su DNI y la contraseña
          que se le fue otorgada cuando fue registrado en nuestro sistema.
        </Typography>

        <TextField
          label="DNI*"
          variant="outlined"
          sx={{ width: "90%", marginBottom: error? "12px":"2.5rem", height: "3rem" }}
          onChange={handleInputChangeDNI}
          value={dni}
        />
        {error && (
          <Typography color="error" sx={{width:"100%", marginBottom:"5px"}}>
            Por favor, ingrese solo números.
          </Typography>
        )}
        <TextField
          label="Contraseña*"
          variant="outlined"
          type="password"
          sx={{ width: "90%", marginBottom: "2.5rem", height: "3rem" }}
          onChange={handleInputChangePassword}
        />

        <Box sx={{display:"flex", flexDirection:"row", justifyContent:"flex-end", width:"90%"}}>
          <Button sx={{width: "80px", height:"30px", color:"var(--Primary, #1C2536)",
            fontSize:"14px", fontWeight:"500", textAlign:"center",
            borderRadius:"var(--borderRadius, 4px)", border:"1px solid var(--Primary, #1C2536)",
            marginRight:"15px", textTransform: "none",}}
            onClick={()=>{setModalApproved(false);}}
            >
            Cancelar
          </Button>
          <Button sx={{width: "170px", height:"30px", color:"#FFF",
            fontSize:"14px", fontWeight:"500", textAlign:"center",
            borderRadius:"var(--borderRadius, 4px)",background:"var(--Primary, #1C2536)",
            border:"1px solid var(--Primary, #1C2536)", textTransform: "none",
            '&:hover': { backgroundColor: 'var(--Primary, #1C2536)' }}}
            onClick={()=>{signDocument()}}
            >
            Firmar documento
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

// toast.success("Firma exitosa");
// localStorage.setItem("successMessage", "Se guardó correctamente");