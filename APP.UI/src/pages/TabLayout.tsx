import { Box, Typography } from '@mui/material';
import React from 'react';
import colorConfigs from '../configs/colorConfigs';

interface ITabLayout {
  children: JSX.Element;
  title: string;
  buttons?: (() => JSX.Element)[];
  includeBar?: boolean;
  subtitle?: string;
  subLayout?: boolean;
}

export const TabLayout = ({ children, title, buttons = [], includeBar = true, subtitle = '', subLayout = false }: ITabLayout) => {
  return (
    <>
      <Box sx={{ pt: 0 }}>
        <Box sx={{ position: 'sticky', top: '50px', backgroundColor: 'white', zIndex: !subLayout ? 100 : 99 }}>
          <Box sx={{ px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems:'center' }}>
            <Box>
              <Box sx={{alignItems:'center' }}>
                <Typography variant={'h5'} color="primary" sx={{ fontWeight: 600 }}>{ title }</Typography>
              </Box>
              {subtitle !== '' && <Box>
                <Typography>{ subtitle }</Typography>
              </Box>}
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}>
              {
                buttons.map((Button, index: number) => <Button key={index} />)
              }
            </Box>
          </Box>
          {includeBar &&
            <Box sx={{ height: '2px', backgroundColor: colorConfigs.secondary, m: 3, mt: 0 }}></Box>
          }
        </Box>
        <Box sx={{ p: '30px', pt: 0, mt: includeBar ? '10px' : '0px' }}>
          { children }
        </Box>
      </Box>
    </>
  )
}