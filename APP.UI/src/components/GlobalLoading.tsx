import { Box, CircularProgress } from "@mui/material"
import { useSelector } from "react-redux";
import { InterfaceData } from "../context/slices/interfaceSlice";
import sizeConfigs from "../configs/sizeConfigs";
import colorConfigs from "../configs/colorConfigs";

interface IGlobalLoading {
  collapsed: boolean;
}

export const GlobalLoading = ({ collapsed }: IGlobalLoading) => {
  const { loading }: InterfaceData = useSelector((state: any) => state.interface);
  const classes = loading ? 'globalLoading' : 'globalLoading hide';

  return (
    <Box
      className={ classes }
      sx={{
        position: 'fixed',
        left: collapsed ? 0 : '250px',
        right: 0,
        display: 'flex', 
        justifyContent: 'center', 
        marginTop: '30px',
        zIndex: 998
      }}
    >
      <Box
        sx={{
          top: '100px',
          position: 'sticky',
          backgroundColor: 'white',
          borderRadius: '100px',
          boxShadow: '0px 0px 4px 2px rgba(0, 0, 0, 0.2)',
          padding: '10px'
        }}
      >
        <CircularProgress 
          size={40}
          color="primary"
        />
      </Box>
    </Box>
  )
}