import { Box } from '@mui/material';
import colorConfigs from '../configs/colorConfigs';
import sacpImage from '../assets/SACP_BLANCO.png';

export const TopbarPortal = () => {
  return (
    <Box
      position='fixed'
      sx={{
        top: 0,
        width: `100%`,
        backgroundColor: colorConfigs.primary,
        color: colorConfigs.topbar.color,
        height: '55px',
        zIndex: 5000,
        display: 'flex',
        alignItems: 'center', 
      }}
    >

      <Box sx={{ flex: 1 }}>
      </Box>

      <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', py: 1.5, px: 2 }}>
        <img src={sacpImage} alt="Imagen de SACP" style={{ width: "80px", height: "40px" }}/>
      </Box>
    </Box>
  );
};
