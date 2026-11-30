import { useLocation, useParams } from "react-router-dom";
import { PageLayout } from "../PageLayout";
import { DeliverableAssignInstructionsTab } from "./DeliverableAssignInstructionsTab";
import { DeliverableAssignCommentsTab } from "./DeliverableAssignCommentsTab";

export const DeliverableAssignPage = () => {
  let { idEntregable, idCurso } = useParams();
  console.log("ID Curso: ", idCurso); // "123
  console.log("ID Entregable: ", idEntregable); // "123

  const location = useLocation();

  let selectedTab = 0;
  
  switch(location.pathname.split('/').pop()) {
    case ('instrucciones'):
      selectedTab = 0;
      break;
    case ('comentarios'):
      selectedTab = 1;
      break;
    default:
      break;
  }

  const tabs = [
    {
      value: 0,
      title: 'Instrucciones',
      tab: DeliverableAssignInstructionsTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/assign/instrucciones`
    },
    {
      value: 1,
      title: 'Comentarios',
      tab: DeliverableAssignCommentsTab,
      url: `/cursos/${idCurso}/entregable/${idEntregable}/assign/comentarios`
    }
  ]

  return (
    <PageLayout tabs={tabs} selectedTab={selectedTab} />
  );
}