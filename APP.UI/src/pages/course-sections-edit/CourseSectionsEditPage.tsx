import React, { useEffect, useState } from "react";
import { PageLayout } from "../PageLayout";
import { CourseSectionsEditDeliverablesTab } from "./CourseSectionsEditDeliverablesTab"; 
import { CourseSectionsViewDeliverablesTab } from "./CourseSectionsViewDeliverablesTab"; 
import { courseStyle } from "../../styles/courseStyle";
import { useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROL_ALUMNO, ROL_COORDINADOR, ROL_SUPERVISOR } from "../../constants";
import { FciSentIndexPage } from "../fci-user/FciSentIndexPage";

export const CourseSectionsEditPage = () => {
  let { id_curso } = useParams();
  const location = useLocation();

  const { roleName } = useSelector((state: any) => state.user);

  let selectedTab = 0;
  
  if (roleName == ROL_COORDINADOR)
    switch(location.pathname.split('/').pop()) {
      case ('entregables'):
        selectedTab = 0;
        break;
      default:
        break;
    }
  else if (roleName == ROL_SUPERVISOR)
    switch(location.pathname.split('/').pop()) {
      case ('mis-entregables'):
        selectedTab = 0;
        break;
      case ('entregables-generales'):
        selectedTab = 1;
        break;
      default:
        break;
    }

  const tabs = roleName == ROL_COORDINADOR ? [
    {
      value: 0,
      title: 'Entregables',
      tab: CourseSectionsEditDeliverablesTab,
      url: `/cursos/${id_curso}/view/entregables`,
      visible: true
    }
  ] : [
    {
      value: 0,
      title: 'Mis Entregables',
      tab: CourseSectionsEditDeliverablesTab,
      url: `/cursos/${id_curso}/view/mis-entregables`
    },
    {
      value: 1,
      title: 'Entregables Generales',
      tab: CourseSectionsViewDeliverablesTab,
      url: `/cursos/${id_curso}/view/entregables-generales`
    }
  ]

  return (
    <>
      { roleName == ROL_COORDINADOR || roleName == ROL_SUPERVISOR ? <PageLayout tabs={tabs} selectedTab={selectedTab} /> : <CourseSectionsViewDeliverablesTab/> }
    </>
  );
};
