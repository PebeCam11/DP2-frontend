
import React, { useEffect, useState } from "react";
import { PageLayout } from '../PageLayout';
import { DeliverableEditSettingsTab } from './DeliverableEditSettingsTab';
import { DeliverableEditRubricTab } from './DeliverableEditRubricTab';
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ErrorPage } from '../ErrorPage'
import { DeliverableEditSectionsTab } from './DeliverableEditSectionsTab';
import { disableRubricTab } from "../../context/slices/interfaceSlice";
import { InterfaceData } from "../../context/slices/interfaceSlice";
import { useDispatch, useSelector } from 'react-redux'
import { axiosClient } from "../../services/axiosClient";
import { Box, CircularProgress } from "@mui/material";


export const DeliverableEditPage = () => {
  const { idCurso, idEntregable } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const { rubricTabDisabled }: InterfaceData = useSelector((state: any) => state.interface);

  const [loading, setLoading] = useState<boolean>(true);
  const [isForm, setIsForm] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);
  const [tabs, setTabs] = useState<any[]>([
    {
      value: 0,
      title: 'Configuración inicial',
      tab: DeliverableEditSettingsTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/edit/configuracion`
    },
    {
      value: 1,
      title: 'Rúbrica',
      tab: DeliverableEditRubricTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/edit/rubrica`
    },
    {
      value: 2,
      title: 'Secciones',
      tab: DeliverableEditSectionsTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/edit/secciones`
    }
  ]);
  const [selectedTab, setSelectedTab] = useState<number>(0);

  useEffect(() => {
    let response = axiosClient().get('/entregables/' + idEntregable).then((response) => {
      const data = response.data;
      if (data) {
        const { es_formulario, es_calificable } = data;
        if (es_formulario) {
          setIsForm(es_formulario);
        }
        if (!es_calificable) {
          dispatch(disableRubricTab({ rubricTabDisabled: true }));
        }
      }
    }).catch((err) => {
      console.log(err);
    }).finally(() => {
      setMounted(true);
    })
  }, [])

  useEffect(() => {
    if (mounted) {
      switch(location.pathname.split('/').pop()) {
        case ('configuracion'):
          setSelectedTab(0);
          break;
        case ('rubrica'):
          setSelectedTab(1);
          break;
        case ('secciones'):
          setSelectedTab(2);
          break;
        case ('edit'):
          setSelectedTab(2);
          break;
        default:
          break;
      }
      setTabs([...tabs].map((t) => ({ ...t, visible: t.value == 1 ? !rubricTabDisabled : t.value == 2 ? isForm : true })))
      setLoading(false);
    }
  }, [location.pathname, rubricTabDisabled, isForm, mounted])

  return (
    <>
    { !loading && mounted ? <PageLayout tabs={tabs} selectedTab={selectedTab} /> : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box> }
    </>
  );
}