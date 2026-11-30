import { Box, Breadcrumbs, Typography } from '@mui/material'
import React from 'react'
import colorConfigs from '../configs/colorConfigs'

export const MainPage = () => {
  return (
    <>
      <Breadcrumbs 
        maxItems={2} 
        aria-label='breadcrumb'
        sx={{
          backgroundColor: colorConfigs.breadcrumb.bg
        }}
      >
        <Box
          sx={{
            paddingLeft: '10px',
            paddingRight: '10px',
            paddingTop: '5px',
            paddingBottom: '5px'
          }}
        >
          <Typography>Diseñador</Typography>
        </Box>
      </Breadcrumbs>
    </>
  )
}