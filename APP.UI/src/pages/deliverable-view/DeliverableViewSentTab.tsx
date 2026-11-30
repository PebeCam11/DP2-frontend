import { useLocation, useNavigate, useParams } from "react-router-dom";
import { DeliverableViewSentTabList } from "./DeliverableViewSentTabList";
import { DeliverableViewSentTabDetail } from "./DeliverableViewSentTabDetail";

export const DeliverableViewSentTab = () => {
  const { idEntregable } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  return (
    <>
      {/* {location.pathname.split('/').pop() == 'index'  */}
      {location.pathname.split('/').pop() == 'entregas' 
        ?
        <>
          {/* AARON: USAS ESTE COMPONENTE */}
          <DeliverableViewSentTabList />
        </>
        :
        <>
          {/* CAMILA: USAS ESTE COMPONENTE */}
          <DeliverableViewSentTabDetail />
        </>
      }
    </>
  )
}