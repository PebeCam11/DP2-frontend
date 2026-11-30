import { Button } from "@mui/material"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { DeliverableEditSectionsTabForm } from "./DeliverableEditSectionsTabForm";
import { DeliverableEditSectionsTabList } from "./DeliverableEditSectionsTabList";

export const DeliverableEditSectionsTab = () => {
  const { idEntregable } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      {location.pathname.split('/').pop() == 'secciones' 
        ? <DeliverableEditSectionsTabList />
        : <DeliverableEditSectionsTabForm />
      }
    </>
  )
}