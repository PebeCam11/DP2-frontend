import { Button, Divider, Paper, Typography, Box } from "@mui/material";
import {
  Calendar,
  CalendarWeekFill,
  CheckSquareFill,
  ExclamationTriangleFill,
  FileText,
  HourglassSplit,
  LockFill,
} from "react-bootstrap-icons";

interface Entregable {
  alumno: {
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
  }[];
  aprobacion: boolean;
  archivos_alumno: Archivo[]; // Tipo de archivos_alumno no especificado
  archivos_recursos: Archivo[];
  descripcion: string;
  es_form: boolean;
  estado: string;
  estado_rev_sup: string | null;
  fecha_fin: string;
  fecha_inicio: string;
  id_entregable: number;
  necesita_aprobacion: boolean;
  nota_final: null | number;
  puntaje_max: number;
  retroalimentacion: {
    archivos_retro: {
      id_archivo: number;
      nombre: string;
      tipo: string;
    }[];
    comentarios_usuario: string;
    id_retro: number;
    nota_parcial: number | null;
    usuario: {
      apellido_materno: string;
      apellido_paterno: string;
      foto: string | null;
      nombre: string;
      rol: string;
    };
  }[];
  rubrica: {
    id_rubro: number;
    id_rubro_calificacion: number;
    rubro_descripcion: string;
    rubro_nota: number;
    rubro_nota_maxima: number;
    rubro_obs: string;
    rubro_titulo: string;
  }[];
  titulo: string;
}

interface Archivo {
  id_archivo: number;
  nombre: string;
  tipo: string;
}

interface Props {
  isMobile: boolean;
  dateFormatFin: string;
  dateFormatIni: string;
  delivered: boolean;
  setDelivered: React.Dispatch<React.SetStateAction<boolean>>;
  detailInstruc: Entregable;
  sumRubricScore: number | undefined;
  docNormal: () => JSX.Element;
  formNavigate: () => void;
  DeliverDocument: () => Promise<void>;
  optionDelivered: boolean;
}

export const DeliverableAssignWorkRowComponents = ({
  isMobile,
  dateFormatFin,
  dateFormatIni,
  delivered,
  setDelivered,
  detailInstruc,
  sumRubricScore,
  docNormal,
  formNavigate,
  DeliverDocument,
  optionDelivered,
}: Props) => {
  const fechaFinObjeto: Date = new Date(detailInstruc.fecha_fin);
  const fechaActual: Date = new Date();
  const formatHours = (isoDateString: string) => {
    const fechaHora = new Date(isoDateString);
    fechaHora.setHours(fechaHora.getHours());
    
    const horas = String(fechaHora.getHours()).padStart(2, "0");
    const minutos = String(fechaHora.getMinutes()).padStart(2, "0");
    const segundos = String(fechaHora.getSeconds()).padStart(2, "0");

    return `${horas}:${minutos}:${segundos}`;
  };
  return (
    <>
      <Box
        sx={{
          display: "flex",
          flex: isMobile ? "none" : 1,
          flexDirection: "column",
          alignItems: isMobile? "center" : "flex-end",
          justifyContent:isMobile? "center" : "flex-start",
          width: isMobile ? "99%" : "24%",
          marginLeft: isMobile ? "10px" : "2px",
          marginRight: isMobile ? "0px" : "8px",
          marginTop: "18px"
        }}
      >
        <Paper
          elevation={3}
          style={{
            padding: "16px",
            marginBottom: "16px",
            marginRight: "0px",
            display: "flex",
            flexDirection: "column",
            width: "80%",
            alignItems: "center",
            marginTop: isMobile ? "0px" : "0px",
          }}
        >
          <Box sx={{ width: "100%" }}>
            <Typography
              style={{
                fontSize: "16px",
                fontWeight: "400",
                textAlign: "left"
              }}
            >
              Entregas
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              marginTop: "20px",
              
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                width: "50%",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                marginRight: "10px",
              }}
            >
              <CalendarWeekFill style={{ fontSize: "30px" }} />
              <Typography
                style={{
                  color: "var(--Primary, #1C2536)",
                  fontSize: "12px",
                  fontWeight: "800",
                  marginTop: "5px",
                  marginBottom: "8px",
                  
                }}
              >
                INICIO
              </Typography>
              <Typography>
                {dateFormatIni},
              </Typography>
              <Typography>
                {formatHours(detailInstruc.fecha_inicio)}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                width: "50%",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              <Calendar style={{ fontSize: "30px" }} />
              <Typography
                style={{
                  color: "var(--Primary, #1C2536)",
                  fontSize: "12px",
                  fontWeight: "800",
                  marginTop: "5px",
                  marginBottom: "8px",
                }}
              >
                FIN
              </Typography>
              <Typography>
                {dateFormatFin},
              </Typography>
              <Typography>
                {formatHours(detailInstruc.fecha_fin)}
              </Typography>
            </Box>
          </Box>

          <Divider
            variant="middle"
            sx={{
              backgroundColor: "#949BA6",
              marginTop: "12px",
              marginBottom: "12px",
              width: "100%",
            }}
          />

          <Box
            sx={{
              width: "60%",
              display: "flex",
              justifyContent: "center",
              flexDirection: "row",
              alignItems: "center",
              alignContent:"center",
            }}
          >
            {!(detailInstruc?.estado == "REVISADO" || detailInstruc?.estado == "ENTREGADO") &&
            fechaFinObjeto < fechaActual ? (
              <>
                <Box
                  style={{
                    padding: "5px 5px 5px 5px",
                    background: "#949BA6",
                    borderRadius: "5px",
                    width: "auto",
                  }}
                >
                  <LockFill
                    fontSize="28px"
                    color="rgba(255, 255, 255, 1)"
                  />
                </Box>

                <Typography
                  sx={{
                    fontSize: "15px",
                    fontWeight: "600",
                    color: "#949BA6",
                    marginLeft: "20px",
                  }}
                >
                  Vencido
                </Typography>
              </>
            ) : detailInstruc?.estado == "ASIGNADO" ? (
              // 1?
              <>
                <Box
                  style={{
                    padding: "5px 5px 5px 5px",
                    background: "var(--Danger, #C11D1D)",
                    borderRadius: "5px",
                    width: "auto",
                  }}
                >
                  <ExclamationTriangleFill
                    fontSize="28px"
                    color="rgba(255, 255, 255, 1)"
                  />
                </Box>

                <Typography
                  sx={{
                    fontSize: "15px",
                    fontWeight: "600",
                    color: "var(--Danger, #C11D1D)",
                    marginLeft: "20px",
                  }}
                >
                  Pendiente
                </Typography>
              </>
            ) :detailInstruc?.estado == "ENTREGADO" ? (
              // 1?
              <>
                <Box
                  style={{
                    backgroundColor: "#0A819B",
                    borderRadius: "5px",
                    padding: "5px 5px 5px 5px",
                  }}
                >
                  <HourglassSplit fontSize="28px" color="white" />
                </Box>

                <Typography
                  sx={{
                    fontSize: "15px",
                    fontWeight: "600",
                    color: "#0A819B",
                    marginLeft: "20px",
                  }}
                >
                  Entregado
                </Typography>
              </>
            ) : detailInstruc?.estado == "REVISADO" ||
              detailInstruc?.estado == "CALIFICADO" ? (
              // 1?
              <>
                <Box
                  style={{
                    padding: "5px 5px 5px 5px",
                    borderRadius: "5px",
                  }}
                >
                  <CheckSquareFill fontSize="28px" color="#19AF66" />
                </Box>
                <Typography
                  sx={{
                    fontSize: "15px",
                    fontWeight: "600",
                    color: "#19AF66",
                    marginLeft: "20px",
                  }}
                >
                  REVISADO
                </Typography>
              </>
            ) : (
              ""
            )}
          </Box>
        </Paper>

        <Paper
          elevation={3}
          style={{
            padding: "16px",
            marginBottom: "16px",
            marginRight: "0px",
            display: "flex",
            flexDirection: "column",
            width: "80%",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems:"center"
            }}
          >
            <Typography
              sx={{
                fontSize: "19px",
                fontWeight: "500",
              }}
            >
              Tu trabajo
            </Typography>

            <Typography
              sx={{
                fontSize: "19px",
                fontWeight: "500",
              }}
            >
              {
                !(detailInstruc.rubrica && detailInstruc.rubrica.length>0) &&
                detailInstruc.estado === "REVISADO"?
                <>
                  <Typography sx={{fontSize: "14px", fontWeight: "600", marginTop:"3px",
                  color:detailInstruc.estado_rev_sup==="OBSERVADO"? "var(--Danger, #C11D1D)" : "#19AF66"}}>
                    {detailInstruc.estado_rev_sup}
                  </Typography> 
                </> 
                :
                (
                 <>
                  {sumRubricScore ? sumRubricScore : "--"}/
                  {detailInstruc && detailInstruc?.puntaje_max
                    ? detailInstruc?.puntaje_max
                    : "--"}
                 </> 
                )
              }
            </Typography>
          </Box>

          { !(fechaFinObjeto<fechaActual)?
          (
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                marginTop: "15px",
                borderRadius: "4px",
                border: "1px solid rgba(148, 155, 166, 0.50)",
                padding: "8px 8px 8px 8px",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {!detailInstruc?.es_form ? (
                <>{docNormal()}</>
              ) : (
                <Button
                  sx={{
                    border: "1px solid rgba(148, 155, 166, 0.50)",
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    backgroundColor: "var(--tu-color-activo, valor-por-defecto)"
                  }}
                  // disabled={fechaFinObjeto < fechaActual || detailInstruc.estado=="REVISADO" || detailInstruc.estado=="ENTREGADO"}
                  onClick={formNavigate}
                >
                  <FileText
                    fontSize="30px"
                    color="rgba(99, 101, 217, 1)"
                    style={{ marginRight: "10px" }}
                  />
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      width: "90%",
                      textAlign: "left",
                    }}
                  >
                    <Typography
                      sx={{
                        color: "var(--text-secondary, rgba(0, 0, 0, 0.60))",
                        fontSize: "14px",
                        fontWeight: "400",
                      }}
                    >
                      Informe final
                    </Typography>
                    <Typography
                      sx={{
                        color: "var(--Primary, #1C2536)",
                        fontSize: "14px",
                        fontWeight: "400",
                      }}
                    >
                      Formulario
                    </Typography>
                  </Box>
                </Button>
              )}
            </Box>
          ):
          (
            ""
          )}

          {!(
            detailInstruc?.estado == "REVISADO" ||
            detailInstruc?.estado == "CALIFICADO" || fechaFinObjeto<fechaActual
          ) ? (
            // 0?
            <Box sx={{display:"flex", alignContent:"center", marginTop:"10px",
            justifyContent:"center"
            }}>
              <Button
                variant={
                  detailInstruc.estado=="ENTREGADO" && !optionDelivered
                ? "outlined" : "contained"}
                color="primary"
                sx={{ 
                  textTransform:"capitalize",
                  width:"186px",
                  height:"30px",
                  fontSize:"11px"
                }}
                onClick={DeliverDocument}
                // disabled={isFechaEntregaPasada()}
              >
                {detailInstruc.estado=="ENTREGADO" && !optionDelivered ? 
                    "Editar entrega" : "Marcar como completado"}
              </Button>
            </Box>
          ) : (
            ""
          )}
        </Paper>
      </Box>
    </>
  );
};
