import React, { useState } from 'react';
import { Box, IconButton, CardMedia } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'react-bootstrap-icons';

export const ImageCarousel = ({ images }:{images:any}) => {
  const [activeStep, setActiveStep] = useState(0);
  const maxSteps = images.length;

  const handleNext = () => {
    setActiveStep((prevActiveStep) => (prevActiveStep + 1) % maxSteps);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => (prevActiveStep - 1 + maxSteps) % maxSteps);
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
      <IconButton
        onClick={handleBack}
        sx={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
      >
        <ChevronLeft />
      </IconButton>
      <IconButton
        onClick={handleNext}
        sx={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
      >
        <ChevronRight />
      </IconButton>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          transition: 'transform 0.5s',
          transform: `translateX(-${activeStep * 100}%)`,
          alignItems: 'center', // Asegura que la imagen esté centrada verticalmente
          height: '200px', // Altura fija del carrusel, ajustar según sea necesario
        }}
      >
        {images.map((image:any , index:number) => (
          <Box key={image.id_archivo} sx={{ minWidth: '100%', height: '100%' }}>
            <CardMedia
              component="img"
              image={image.url_s3}
              alt={`${image.nombre}${image.tipo_archivo}`}
              sx={{
                width: 'auto', // Ancho automático para mantener la relación de aspecto
                maxHeight: '100%', // La altura máxima igual a la del carrusel
                objectFit: 'contain', // Esto asegura que la imagen se ajuste dentro del contenedor
              }}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
};
