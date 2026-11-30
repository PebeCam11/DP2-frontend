import React, { useEffect, useState } from "react";
import { Box, Tab, Tabs, Typography } from "@mui/material";
import { courseStyle } from "../../styles/courseStyle";
import DeliverableViewInstructionsTab from "./DeliverableViewInstructionsTab";
import axios from "axios";
import { useLocation, useParams } from "react-router-dom";
import DeliverableViewCommentsTab from "./DeliverableViewCommentsTab";
import { DeliverableViewSentTab } from "./DeliverableViewSentTab";
import { PageLayout } from "../PageLayout";

export default function DeliverableViewPage() {
  let { idEntregable, idCurso } = useParams();
  const location = useLocation();

  let selectedTab = 0;
  
  switch(location.pathname.split('/').pop()) {
    case ('instrucciones'):
      selectedTab = 0;
      break;
    case ('comentarios'):
      selectedTab = 1;
      break;
    case ('entregas'):
      selectedTab = 2;
      break;
    case ('view'):
      selectedTab = 2;
      break;
    default:
      break;
  }

  const tabs = [
    {
      value: 0,
      title: 'Instrucciones',
      tab: DeliverableViewInstructionsTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/view/instrucciones`
    },
    {
      value: 1,
      title: 'Comentarios',
      tab: DeliverableViewCommentsTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/view/comentarios`
    },
    {
      value: 2,
      title: 'Entregas',
      tab: DeliverableViewSentTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/view/entregas`
    }
  ]

  return (
    <PageLayout tabs={ tabs } selectedTab={ selectedTab } />
  );
}
