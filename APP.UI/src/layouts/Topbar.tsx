import { Avatar, Box, Button, IconButton, Popover, Typography } from '@mui/material';
import colorConfigs from '../configs/colorConfigs'
import { FaBars, FaCaretSquareDown } from 'react-icons/fa';
// import { deepOrange } from '@mui/material/colors';
import { useState } from 'react';
import { IUserData } from '../context/slices/userSlice';
import { useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';

interface ISidebar {
  handleCollapseSidebar: () => void;
}

export const Topbar = (props: ISidebar) => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const { userName, email, roleName }: IUserData = useSelector((state: any) => state.user);
  
  const navigate = useNavigate();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('profile_photo')
    navigate('/Login');
  }

  const imageURL : string | null = localStorage.getItem('profile_photo') !== null ? localStorage.getItem('profile_photo') : '' 

  return (
    <Box
      position='fixed'
      sx={{
        width: `100%`,
        boxShadow: '0.5px 1px 1px 1px rgba(0, 0, 0, 0.15)',
        backgroundColor: colorConfigs.topbar.bg,
        color: colorConfigs.topbar.color,
        height: '50px',
        zIndex: 5000,
        display: 'flex',
        justifyContent: 'space-between'
      }}
    >
      <Box sx={{ boxSizing: 'border-box', py: 1.5, px: 2, backgroundColor: 'white', height: '50px', display: 'flex', gap: 2 }}>
        <Box sx={{ display: 'flex' }}>
          <Box sx={{ alignSelf: 'center', color: colorConfigs.primary, fontSize: '15px', mr: 2 }}>
            <IconButton onClick={ props.handleCollapseSidebar }>
              <FaBars />
            </IconButton>
          </Box>
          <Box sx={{ alignSelf: 'center', color: colorConfigs.secondary, fontSize: '15px', mt: 0.5, mr: 1 }}>
            <img src='/Icon_Final_2.jpg' style={{width:"60px", height:"25px"}}/>
          </Box>
          {/* <Box sx={{ alignSelf: 'center', color: colorConfigs.secondary, fontSize: '15px', mt: 0.5, mr: 1 }}>
            <img src='/Icon_SACP.png' style={{width:"20px", height:"30px"}}/>
          </Box>
          <Typography  
            variant='h5' 
            sx={{ color: colorConfigs.primary, fontWeight: 800 }}
          >SACP</Typography> */}
        </Box>
      </Box>
      <Box sx={{ boxSizing: 'border-box', height: '100%' }}>
        <Button aria-describedby={id} onClick={handleClick} sx={{ height: '100%' }}>
          <Avatar src={imageURL ? imageURL : ''} sx={{ width: 40, height: 40 }} />
        </Button>
      </Box>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        sx={{
          zIndex: 5001
        }}
      >
        <Box sx={{ width: '200px', display: 'flex', boxSizing: 'border-box', p: 2, alignItems: 'center', minWidth: '300px' }}>
          <Box sx={{ width: '25%' }}>
            <Avatar src={imageURL ? imageURL : ''} sx={{ width: 50, height: 50 }} />
          </Box>
          <Box sx={{ width: '75%' }}>
            <Typography sx={{ fontWeight: 600, overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ userName }</Typography>
            <Typography sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ email }</Typography>
            <Typography sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis', mb: 1 }}>{ roleName }</Typography>
            <Typography component="span" variant="body1" style={{ textDecoration: 'underline', cursor: 'pointer', color: 'blue' }} onClick={handleLogout}>Cerrar Sesión</Typography> 
          </Box>
        </Box>
      </Popover>
    </Box>
  )
}