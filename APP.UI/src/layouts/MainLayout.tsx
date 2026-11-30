import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Box, useMediaQuery } from '@mui/material';
import { Topbar } from './Topbar';
import { Sidebar } from './Sidebar';
import sizeConfigs from '../configs/sizeConfigs';
import colorConfigs from '../configs/colorConfigs';
import { panelStyles } from '../styles/panelStyles';
import { ToastContainer } from 'react-toastify';
import { GlobalLoading } from '../components/GlobalLoading';

export const MainLayout = () => {
  const isPhoneSize = useMediaQuery('(max-width:800px)');
  const [ collapsed, setCollapsed ] = useState<boolean>(isPhoneSize ? false : true);

  useEffect(() => {
    if (isPhoneSize)
      setCollapsed(true);
    else
      setCollapsed(false);
  }, [isPhoneSize])

  const handleCollapseSidebar = () => {
    setCollapsed((collapsed) => {
      return !collapsed;
    })
  }

  return (
    <>
      <Box
        sx={{
          minHeight: '100vh',
          height: '100%',
          backgroundColor: colorConfigs.mainBg
        }}
      >
        <Box>
          <Topbar
            handleCollapseSidebar={ handleCollapseSidebar }
          />
        </Box>
        <Box sx={{ display: 'flex' }}>
          <Box 
            sx={{
              position: 'fixed',
              marginTop: '50px',
              zIndex: 9999
            }}
          >
            <Sidebar 
              collapsed={ collapsed }
              handleCollapseSidebar={ handleCollapseSidebar }
            />
          </Box>
          {(isPhoneSize && !collapsed) && <Box sx={panelStyles.overlay} onClick={() => { setCollapsed(true); }}/>}
          <Box sx={{ marginTop: '50px', width: '100%', minWidth: '400px', maxWidth: isPhoneSize ? '100vw' : collapsed ? '100vw' : `calc(100vw - ${sizeConfigs.sidebar.width})`, ml: isPhoneSize ? '0px' : collapsed ? '0px' : sizeConfigs.sidebar.width }}>
            <GlobalLoading 
              collapsed={ collapsed }
            />
            <Outlet />
          </Box>
        </Box>
        <Box sx={{ zIndex: 100002 }}>
          <ToastContainer toastStyle={{ zIndex: 1000002 }}/>
        </Box>
      </Box>
    </>
  )
}