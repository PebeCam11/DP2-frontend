import React, { useEffect, useState } from "react";
import { Box, Tab, Tabs, Typography } from "@mui/material";
import axios from "axios";
import { useLocation, useParams } from "react-router-dom";
import { PageLayout } from "../../PageLayout";
import { EnrollmentManagementAssignmentPage } from "./EnrollmentManagementAssignmentPage";
import { EnrolledStudentsManagementPage } from "./EnrolledStudentsManagementPage";

export const EnrollmentManagementAssignmentTabPage = () => {
  let { idHorario, idRol } = useParams();
  const location = useLocation();

  let selectedTab = 0;
  
  switch(location.pathname.split('/').pop()) {
    case ('assign'):
      selectedTab = 0;
      break;
    case ('enrolled'):
      selectedTab = 1;
      break;
    default:
      break;
  }

  const tabs = [
    {
      value: 0,
      title: 'Sin Matricular',
      tab: EnrollmentManagementAssignmentPage,
      url: `/matricula/horarios/${idHorario}/roles/${idRol}/mgmt/assign`
    },
    {
      value: 1,
      title: 'Matriculados',
      tab: EnrolledStudentsManagementPage,
      url: `/matricula/horarios/${idHorario}/roles/${idRol}/mgmt/enrolled`
    }
  ]

  return (
    <PageLayout tabs={ tabs } selectedTab={ selectedTab } />
  );
}
