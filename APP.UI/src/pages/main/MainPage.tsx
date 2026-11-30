import { Box, Breadcrumbs, Typography } from '@mui/material'
import React, { useEffect } from 'react'
import colorConfigs from '../../configs/colorConfigs'
import ObjectService from '../../services/ObjectService'
import { IUserData } from '../../context/slices/userSlice'
import { useSelector } from 'react-redux'
import { ROL_ALUMNO, ROL_COORDINADOR, ROL_SUPERVISOR } from '../../constants'
import { StudentHomePage } from './StudentHomePage'
import { SupervisorHomePage } from './SupervisorHomePage'
import { CoordinatorHomePage } from './CoordinatorHomePage'

export const MainPage = () => {
  const { roleName }: IUserData = useSelector((state: any) => state.user);
  return (
    <>
      {
        roleName == ROL_ALUMNO ? <StudentHomePage /> :
        roleName == ROL_SUPERVISOR ? <SupervisorHomePage /> :
        roleName == ROL_COORDINADOR ? <CoordinatorHomePage /> :
        <>

        </>
      }
    </>
  )
}