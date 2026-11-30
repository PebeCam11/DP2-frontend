import React from 'react';
import {CircularProgress,  CircularProgressProps, Typography, Box } from '@mui/material';

interface RatingCircleProps extends CircularProgressProps {
  value: number; // El valor actual de la valoración
  max: number; // El valor máximo posible para la valoración
  label: string; // El texto de la etiqueta debajo del círculo
}

export const RatingCircle: React.FC<RatingCircleProps> = ({ value, max, label, ...props }) => {
  const normalizedValue = (value / max) * 100; // Normalizar el valor para el CircularProgress
  function roundIfDecimal(num: number): number {
    // Verifica si el número tiene decimales
    return Math.round(num);
  }
  return (
    <Box textAlign="center" mr={1}>
      <Typography variant="body1" component="div" color="text.primary">
        {label.toUpperCase()}
      </Typography>
      <Box position="relative" display="inline-flex" sx={{
        transform: 'scaleX(-1)', marginTop: '10px'
      }}>
        {/* Gira el fondo del progreso en 180 grados para empezar desde la izquierda */}
        <CircularProgress
          variant="determinate"
          value={100}
          style={{ color: '#d2d3d4' }} // Voltea el fondo
          size={80}
        />
        {/* Gira el progreso en 180 grados para llenar en sentido antihorario */}
        <CircularProgress
          variant="determinate"
          value={normalizedValue}
          style={{ color: 'text.primary', position: 'absolute', left: 0 }} // Voltea el progreso
          size={80}
        />
        <Box
          top={0}
          left={0}
          bottom={0}
          right={0}
          position="absolute"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          {/* Voltea el texto de la calificación para que aparezca derecho */}
          <Typography variant="h6" component="div" color="text.primary" sx={{
        transform: 'scaleX(-1)',
      }}>
            {`${roundIfDecimal(value)}/${max}`}
          </Typography>
        </Box>
      </Box>
      
    </Box>
  );
};
