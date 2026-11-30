import { Box, Button, CircularProgress, Typography } from '@mui/material'
import { FormComponent } from '../../components/customizableForm/FormComponent'
import { TabLayout } from '../TabLayout'
import { useNavigate, useParams } from 'react-router-dom'
import { ErrorPage } from '../ErrorPage'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { axiosClient } from '../../services/axiosClient'
import { toast } from 'react-toastify'
import lz from 'lzutf8'
import { IUserData } from '../../context/slices/userSlice'
import { changeLoading } from '../../context/slices/interfaceSlice'

interface IFormModel {
  title?: string;
  config_json: string;
  preguntas: any;
}

export const DeliverableEditSectionsTabForm = () => {
  const navigate = useNavigate();
  
  const { roleName }: IUserData = useSelector((state: any) => state.user);

  const { idCurso, idEntregable, idSeccion } = useParams();
  
  const [loading, setLoading] = useState<boolean>(true);
  const [jsonConfig, setJsonConfig] = useState<string>('');
  const [loadSuccess, setLoadSuccess] = useState<boolean>(false);
  const [sectionName, setSectionName] = useState<string>('');

  const getJsonRef = useRef<any>(null);
  const isDesign = true;

  const dispatch = useDispatch();

  const { data } = useSelector((state: any) => state.form);

  useEffect(() => {
    axiosClient().get(`/formulario/mostrar_formulario/?id_formulario=${idSeccion}`).then((response) => {
      if (response) {
        const { config_json, titulo } = response.data;
        setSectionName(titulo);
        if (config_json)
          setJsonConfig(config_json ? lz.decompress(lz.decodeBase64(config_json)) : '');
        setLoadSuccess(true);
      }
    }).catch((err) => {
      setLoadSuccess(false);
      console.log(err);
    }).finally(() => {
      setLoading(false);
    });
  }, [])

  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(`/cursos/${idCurso}/entregable/${idEntregable}/edit/secciones`);
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
      )
    },
    () => {
      const handleSaveForm = () => {
        const config = isDesign ? getJsonRef.current.getConfig() : '';
        if (isDesign) {
          const id = parseInt(idSeccion!);
          const dataBody: IFormModel = {
            config_json: lz.encodeBase64(lz.compress(config)),
            preguntas: data
          }

          dispatch(changeLoading({ loading: true }));
          console.log(dataBody);

          axiosClient().patch(`/formulario/${idSeccion}/`, dataBody).then((response) => {
            toast.success("El formulario se actualizó correctamente");
          }).catch((err) => {
            toast.error("Hubo un error. Inténtelo de nuevo");
            console.log(err); 
          }).finally(() => {

            dispatch(changeLoading({ loading: false }));
            
          });
        }
      }

      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => handleSaveForm()}
          disabled={!loadSuccess}
        >
          Guardar
        </Button>
      )
    }
  ]

  return (
    <>
      <TabLayout title={`${sectionName ? `${sectionName} - Formulario` : 'Formulario'}`} buttons={arrayButtons}>
      {
        !loading 
        ? (loadSuccess
            ? <FormComponent isDesign={isDesign} ref={getJsonRef} jsonConfig={jsonConfig ?? ""} />
            : <Box>
                <Typography variant={'h6'} sx={{ fontWeight: 600 }}>{ 'El formulario no se cargó correctamente' }</Typography>
              </Box>
          )
        : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
      }
      </TabLayout>
    </>
  )
}