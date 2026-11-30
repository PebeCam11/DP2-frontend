import React from 'react';
import { Paper, Typography, Grid, TextField, Avatar, Divider } from '@mui/material';

const DeliverableViewRubricFeedbackComponent = ({ rubroData, index, editingMode, delivery, isMobile, avatar, updateScoreAtIndex, pos}:
   { rubroData: any, index: number, editingMode: boolean, delivery: any, isMobile: boolean, avatar: string , updateScoreAtIndex:(index: number, score: number) => void, pos: number})=> {
      /* These variables help me find the error in the scores */
      const [errorMessage, setErrorMessage] = React.useState('');
      const [scoreError, setScoreError] = React.useState(false);
      const imageURL : string | null = localStorage.getItem('profile_photo') !== null ? localStorage.getItem('profile_photo') : '' 

      const formatNumber = (num: number) => {
        if (num === null || num === undefined || isNaN(num)) {
            return "0";
        }
        
        if (num % 1 === 0) { // Si el número es entero
            return num.toString();
        } else { // Si el número tiene decimales
            return parseFloat(Number(num).toFixed(2)).toString();
        }
      };
    
      const validateScore = (score:number) => {
        const value = Number(score);
        
        // Comprobar si el valor no es un número
        if (isNaN(value)) {
          setScoreError(true);
          setErrorMessage("Por favor ingrese un número válido");
          return false;
        }
      
        // Comprobar si el valor es mayor que rubro_nota_maxima
        if (value > rubric.rubro_nota_maxima) {
          setScoreError(true);
          setErrorMessage(`El puntaje no debe ser mayor a ${rubric.rubro_nota_maxima}`);
          return false;
        } 
      
        // Comprobar si el valor es menor que 0
        if (value < 0) {
          setScoreError(true);
          setErrorMessage(`El puntaje no debe ser menor a 0`);
          return false;
        }
      
        // Si llega hasta aquí, significa que el valor es válido
        const currentScore = scoreRef.current ? Number(scoreRef.current.value) : 0;
        updateScoreAtIndex(index, score);
        setScoreError(false);
        setErrorMessage('');
        return true;
      }      
      
      // We directly access the properties, there is no longer a nested array.
      const rubric = rubroData;
      const isQualified = delivery && ((delivery.estado === "REVISADO" ));
  
      const qualification = isQualified ? { rubro_nota: rubroData.rubro_nota } : { rubro_nota: '' };
      const comment = isQualified ? { comentarios_usuario: rubroData.rubro_obs } : { comentarios_usuario: '' };
      
      const commentRef = React.useRef(null);
      const scoreRef = React.useRef<HTMLInputElement>(null);

      
      return (
        <Paper style={{ padding: "5px 0px 0px 0px", border: "1px solid rgba(148, 155, 166, 0.50)",borderRadius: "var(--borderRadius, 4px)", marginBottom: "20px", marginLeft:"25px",width: "93.5%"}}>
          <Typography
            variant="subtitle1"
            sx={{
              textAlign: "justify",
              fontSize: "14px",
              fontWeight: 600,
              marginTop:'5px',
              marginBottom: "5px",
              marginLeft: "15px", 
              marginRight: "15px", 
            }}
          >
            {rubric.rubro_titulo}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              textAlign: "justify",
              fontSize: "14px",
              fontWeight: 400,
              marginLeft: "15px", 
              marginRight: "15px", 
            }}
          >
            {rubric.rubro_descripcion}
          </Typography>
    
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Typography
              variant="subtitle1"
              sx={{
                textAlign: "justify",
                fontSize: "14px",
                fontWeight: 600,
                marginRight: "15px",
              }}
            >
              {editingMode ? (
          <>
            Puntaje: {formatNumber(qualification.rubro_nota)} / {formatNumber(rubric.rubro_nota_maxima)}
          </>
        ) : (
          <>
            Puntaje: {formatNumber(rubric.rubro_nota_maxima)} puntos
          </>
        )}
            </Typography>
          </div>
  
    
          <Divider style={{ margin: '0px 0' }} />
          {editingMode && (
    <div style={{ backgroundColor: "rgba(148, 155, 166, 0.15)", padding: "10px", borderRadius: "4px" }}>
      <Grid container spacing={2}>
        {/* Columna para el Avatar */}
        <Grid item xs={1}>
          <Avatar alt={`${delivery.retroalimentacion[pos].usuario.nombre}'s avatar`} src={delivery.retroalimentacion[pos].usuario.foto} />
        </Grid>
  
        {/* Columna para el nombre, rol y comentario */}
        <Grid item xs={8} style={{ textAlign: "left", marginLeft: isMobile? "15px": "10px"}}>
          <Typography variant="body1">
            {delivery.retroalimentacion[pos].usuario.nombre} {delivery.retroalimentacion[pos].usuario.apellido_paterno} {delivery.retroalimentacion[pos].usuario.apellido_materno}
          </Typography>
  
          <Typography variant="body2" sx={{ fontWeight: "bold" }}>
            {delivery.retroalimentacion[pos].usuario.rol}
          </Typography>
  
          <Typography variant="body2">
            {comment.comentarios_usuario}
          </Typography>
        </Grid>
      </Grid>
    </div>
  )}
    
          {!editingMode && (
    <div>
      <br></br>
      <Grid container spacing={1} justifyContent="flex-end">
          {/* Comments of each rubric */}
          
          <Grid item xs={10.5} style={{marginRight:'15px',marginTop:"5px"}}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <Avatar src={imageURL ? imageURL : ' '} style={{ width: '10%', height: '10%',marginRight:"20px", marginLeft:"-40px" }} />
              <TextField
                  fullWidth
                  label="Comentario de retroalimentación"
                  variant="outlined"
                  multiline
                  rows={3}
                  ref={commentRef}
                  id={`comment-${index}`}
                  defaultValue={comment.comentarios_usuario || ''}
              /></div>
          </Grid>
  
          {/* Points for each section of rubric */}
          <Grid item xs={12}>
              <Grid container justifyContent="flex-end">
                  <Grid item xs={2.5} style={{marginRight:'15px', marginTop:"9px",marginBottom:'10px'}}>
                      <TextField
                          fullWidth
                          label="Puntaje (requerido)"
                          variant="outlined"
                          ref={scoreRef}
                          id={`score-${index}`}
                          defaultValue={qualification.rubro_nota || ''}
                          onChange={(e) => validateScore(Number(e.target.value))}
                          error={scoreError} 
                          helperText={errorMessage}
                      />
                  </Grid>
              </Grid>
          </Grid>
      </Grid>
    </div>
          )}
        </Paper>
      );
}

export default DeliverableViewRubricFeedbackComponent;