import { Box, Button, Typography } from "@mui/material";
import { Files, FiletypeDocx } from "react-bootstrap-icons";
import { ReactNode } from "react";
import colorConfigs from "../../../configs/colorConfigs";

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
  retroalimentacion: Retroalimentacion[];
  rubrica: Rubrica[];
  titulo: string;
}

interface Retroalimentacion{
  archivos_retro: Archivo_Retro[];
  comentarios_usuario: string;
  id_retro: number;
  nota_parcial: number | null;
  usuario: Usuario;
}

interface Usuario{
  apellido_materno: string;
  apellido_paterno: string;
  foto: string | null;
  nombre: string;
  rol: string;  
}

interface Archivo_Retro{
  id_archivo: number;
  nombre: string;
  tipo: string;
}

interface Rubrica{
  id_rubro: number;
  id_rubro_calificacion: number;
  rubro_descripcion: string;
  rubro_nota: number;
  rubro_nota_maxima: number;
  rubro_obs: string;
  rubro_titulo: string;  
}

interface Archivo {
  id_archivo: number;
  nombre: string;
  tipo: string;
}

interface Props {
  isMobile: boolean;
  detailInstruc: Entregable;
  RenderDiv: () => ReactNode;
  sumRubricScore: number | undefined;
  getDownloadArch: ( id_archivo: number, nombre: string, tipo: string) => void;
//   handleDownloadArchivo: (archivo: Archivo) => void;
  contentDiv: () => JSX.Element[];
  uploadedFileNamesRetro: any[];
}

export default function DeliverableAssignInfoRowComponents({
  isMobile, detailInstruc, RenderDiv, sumRubricScore, getDownloadArch, contentDiv, uploadedFileNamesRetro
}: Props) {
    const content = contentDiv();
    const tieneArchivosRetro = detailInstruc.retroalimentacion.some(
      (retroalimentacion) => retroalimentacion.archivos_retro.length > 0
    );
  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: isMobile ? "92%" : "70%",
          marginRight: "0px",
          marginLeft: "5%",
          maxHeight: "auto",
          minHeight: "auto",
        }}
      >
        {detailInstruc.descripcion?
        <>
          <Box sx={{ px: 3, py: 2, marginTop: "-10px", marginBottom: "10px", }}>
            {/* <Typography variant="h6">PRESENTACIÓN FINAL</Typography> */}
            <Typography
              variant="body1"
              sx={{
                textAlign: "justify",
                marginTop: "15px",
                fontSize: "16px",
              }}
            >
              {detailInstruc
                ? detailInstruc.descripcion
                : "No se tiene descripción"}
            </Typography>
          </Box>
        </>
        :
        <></>
        }

        <Box
          sx={{
            px: 3,
            py: 0,
            marginTop: "0px",
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 2,
            marginBottom: detailInstruc?.archivos_recursos &&
            detailInstruc?.archivos_recursos.length > 0?"20px":"0px",
          }}
        >
          <RenderDiv />
        </Box>

        <Box
          sx={{
            backgroundColor: "white",
            zIndex: 100,
            marginLeft: "10px",
            width: "97%",
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 2,
              display: "flex",
              flexDirection: "row",
              marginBottom: "-15px",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography
                variant={"h6"}
                sx={{
                  fontWeight: 600,
                  fontSize: "16px",
                }}
              >
                {"Retroalimentación"}
              </Typography>
            </Box>

            <Box
              sx={{
                marginTop: "-15px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                sx={{
                  fontWeight: 400,
                  fontSize: "15px",
                  marginTop: "18px",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <Typography sx={{fontSize: "14px", fontWeight: "500", marginTop:"1px"}}>Nota final : </Typography>
                {             
                  !(detailInstruc.rubrica && detailInstruc.rubrica.length>0) &&
                  detailInstruc.estado === "REVISADO"?
                  <>
                    <Typography sx={{fontSize: "14px", fontWeight: "600", marginTop:"1px", marginLeft:"5px",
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
          </Box>
          <Box
            sx={{
              height: "2px",
              backgroundColor: colorConfigs.secondary,
              m: 2,
              mt: 0,
            }}
          ></Box>
        </Box>

        <Box
          sx={{
            px: 3,
            py: tieneArchivosRetro? 2 : 0,
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: tieneArchivosRetro?"-10px":"0px",
            minHeight: tieneArchivosRetro?"30px":"0px",
            maxHeight: tieneArchivosRetro?"30px":"0px",
          }}
        >
          {tieneArchivosRetro?
          (
            <div
              style={{
                fontSize: "15px",
                fontWeight: "500",
                display: "flex",
                flexDirection: "row",
                height:"40px",
              }}
            >
              {detailInstruc?.retroalimentacion &&
              detailInstruc?.retroalimentacion.length > 0
                ? (detailInstruc.retroalimentacion.map((retroalimentacion) =>
                retroalimentacion.archivos_retro.map((arch, index) => (
                    <Button
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        border: "1px solid rgba(148, 155, 166, 0.50)",
                        borderRadius: "var(--borderRadius, 4px)",
                        padding: "5px",
                        height:"50px"
                      }}
                      onClick={() => {
                        getDownloadArch(arch.id_archivo, arch.nombre, arch.tipo);
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <Files style={{ fontSize: "20px" }} />
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          marginLeft: "10px",
                          minWidth: "178px",
                          maxWidth: "178px",
                        }}
                      >
                        <Typography variant="body1" sx={{ textAlign: "left",
                         overflow: "hidden",
                         textOverflow: "ellipsis",
                         whiteSpace: "nowrap",
                         width: "70%",}}>
                          {arch.nombre}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: "14px",
                            textAlign: "left",
                            width: "50%",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            textTransform: "none"
                          }}
                        >
                          {arch.tipo.toLowerCase()}
                        </Typography>
                      </div>
                    </Button>
                  ))))
                : <div style={{height:"0px"}}></div>}
            </div>
          ):
          (
            ""
          )}
        </Box>

        <Box
          sx={{
            px: 3,
            py: 0,
            maxHeight: "auto",
            minHeight: "auto",
            marginTop:"10px",
          }}
        >
          {detailInstruc?.rubrica && detailInstruc?.rubrica.length > 0
            ? content
            : (
              <div style={{fontSize:"15px"}}>
                {detailInstruc.retroalimentacion && detailInstruc.retroalimentacion.length>0?
                (
                  <>
                    
                  </>
                )
                :
                (
                  "No se tiene datos disponibles"
                )
                }
              </div>
            )}
        </Box>
      </div>
    </>
  );
}
