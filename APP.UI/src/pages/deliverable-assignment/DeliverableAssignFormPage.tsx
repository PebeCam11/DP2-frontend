import { Link, useNavigate, useParams } from "react-router-dom"
import { TabLayout } from "../TabLayout";
import { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Pagination, Typography } from "@mui/material";
import { FormComponent } from "../../components/customizableForm/FormComponent";
import colorConfigs from "../../configs/colorConfigs";
import { useSelector } from "react-redux";
import { IFormInput, updateHasChanges, updateShowAnalysis } from "../../context/slices/formSlice";
import { axiosClient } from "../../services/axiosClient";
import { toast } from 'react-toastify';
import lz from 'lzutf8'
import { IUserData } from "../../context/slices/userSlice";
import { ROL_ALUMNO, ROL_COORDINADOR, ROL_SUPERVISOR, ROL_USUARIO_FCI } from "../../constants";
import { useDispatch } from "react-redux";
import { InterfaceData, changeLoading } from "../../context/slices/interfaceSlice";

interface IFormInputAnswer {
  id_pregunta?: number;
  componente_ref: string;
  respuesta_id?: number;
  respuesta: string|string[];
  archivos?: IFile[];
}

interface IForm {
  id_formulario: number;
  titulo: string;
  config_json?: string;
  orden: number;
  entregable: number;
  data?: IFormInputAnswer[];
}

interface IFormSection {
  id: number;
  respuestas: IFormInputAnswer[];
}

interface IFormOrder {
  id_formulario: number;
  orden: number;
}

interface IFormModel {
  data: IFormSection[]
}

interface IFile {
  id_archivo: number;
  nombre: string;
  tipo_archivo: string;
}

export const DeliverableAssignFormPage = () => {
  const navigate = useNavigate();
  const { idCurso, idEntregable } = useParams();

  const { roleName }: IUserData = useSelector((state: any) => state.user);

  const dispatch = useDispatch();

  const [ forms, setForms ] = useState<IFormOrder[]>([]);
  const [ currentForm, setCurrentForm ] = useState<IForm|undefined>();
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loadSuccess, setLoadSuccess ] = useState<boolean>(false);
  const [ loadingForm, setLoadingForm ] = useState<boolean>(false);
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [ selectedId, setSelectedId ] = useState<number>(0);
  const [ formStatus, setFormStatus ] = useState<string>('');
  const [ idSendRoute, setIdSendRoute ] = useState<number>(0);

  const { data, hasChanges, filesToDelete, currentFormId } = useSelector((state: any) => state.form);
  const interfaceData: InterfaceData = useSelector((state: any) => state.interface);

  const normalise = (value: number) => ((value - 0) * 100) / (forms.length - 0);

  useEffect(() => {
    axiosClient().get(`/formulario/listar_orden_formularios/?id_entregable_alumno=${ idEntregable }`).then((response) => {
      if (Array.isArray(response.data)) {
        let localForms = response.data as IFormOrder[];
        localForms = localForms.map((f) => ({ ...f, orden: f.orden - 1 }))
        localForms = localForms.sort((a: IFormOrder, b: IFormOrder) => { return a.orden! - b.orden! });
        setForms(localForms);
        setLoadingForm(true);
        if (localForms.length > 0) {
          axiosClient().get(`/formulario/obtener_formulario_alumno/?id_formulario=${ currentFormId != 0 ? currentFormId : localForms[0].id_formulario }&id_entregable_alumno=${ idEntregable }`).then((response) => {
            setFormStatus(response.data.estado);
            setCurrentForm(response.data);
            setLoadSuccess(true);
            setLoadingForm(false);    
            setLoading(false);
          });
        }
      } else {
        setForms([]);
      }
    }).catch((err) => {
      console.log(err);
      setLoading(false);
    })
    if (roleName == ROL_SUPERVISOR)
      axiosClient().get(`/entregable_alumnos/obtener_id_entregable/?id_entregable_alumno=${idEntregable}`).then((response) => {
        setIdSendRoute(response.data.id_entregable);
      }).catch((err) => {
        console.log(err);
      })
  }, [])
  
  const handleFormChange = (e: any, value: number) => {
    let nextFormId = forms.find((f: IFormOrder, index: number) => index == value-1)?.id_formulario;
    if (nextFormId) {
      if (hasChanges && roleName == ROL_ALUMNO) {
        setSelectedId(nextFormId);
        setOpenDialog(true);
      }
      else {
        getCurrentForm(nextFormId);
      }
    }
  }

  const getCurrentForm = (formId?: number) => {
    setLoadingForm(true);
    axiosClient().get(`/formulario/obtener_formulario_alumno/?id_formulario=${ !formId ? selectedId : formId }&id_entregable_alumno=${ idEntregable }`).then((response) => {
      setCurrentForm(response.data);
      setLoadingForm(false);
    });
  }

  const handleSaveForm = () => {
    let formData = data ? [ ...data ] : [];
    let formToSend = { ...currentForm };
    let newForm = new FormData();
    if (formToSend.data) {
      newForm.append('id_formulario', (formToSend.id_formulario!).toString());
      newForm.append('titulo', formToSend.titulo ?? '');
      newForm.append('ids_archivos_a_borrar', JSON.stringify(filesToDelete));
      newForm.append('data', JSON.stringify(formToSend.data.map((r) => {
        return { ...r, respuesta: formData.find((fd) => r.componente_ref == fd.componente_ref).respuesta }
      })))
      formData.map((fd) => {
        if (fd.archivos && (Array.isArray(fd.archivos) && fd.archivos.length > 0)) {
          fd.archivos.filter((a: any) => a.file && a.file instanceof File).map((f: any) => {
            newForm.append((formToSend.data?.find((r) => (r.componente_ref == fd.componente_ref))!.id_pregunta!).toString(), f.file);
          })
        }
      })
      newForm.append('id_entregable_alumno', idEntregable!);
    }
    dispatch(changeLoading({ loading: true }));
    axiosClient().patch('/formulario/crear_formulario_respuesta/', newForm, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }).then((response) => {
      dispatch(updateHasChanges({ hasChanges: false }));
      toast.success('El formulario se guardó exitosamente');
      setLoadingForm(true);
      axiosClient().get(`/formulario/obtener_formulario_alumno/?id_formulario=${ currentFormId }&id_entregable_alumno=${ idEntregable }`).then((response) => {
        setCurrentForm(response.data);
        setLoadingForm(false);
        dispatch(changeLoading({ loading: false }));
      });
    }).catch((err) => {
      console.log(err);
      toast.error('Hubo un error al guardar el formulario');
      dispatch(changeLoading({ loading: false }));
    })
  }

  const handleCloseDialog = () => {
    setOpenDialog(false);
  }

  const handleSeeTextAnalysis = () => {
    dispatch(updateShowAnalysis({ showAnalysis: true }));
  }

  const arrayButtons = [
    () => {
      const handleClick = () => {
        if (roleName == ROL_ALUMNO)
          navigate(`/cursos/${idCurso}/entregable/${idEntregable}/assign/instrucciones`);
        else
          navigate(`/cursos/${idCurso}/entregable/${idSendRoute}/view/entregas`);
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => handleClick()}
          disabled={roleName == ROL_SUPERVISOR ? idSendRoute == 0 : false}
        >
          Regresar
        </Button>
      )
    },
    () => {
      if (roleName == ROL_SUPERVISOR || roleName == ROL_COORDINADOR) return (<></>)
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          disabled={loading || !currentForm || !hasChanges}
          onClick={() => handleSaveForm()}
        >
          Guardar sección
        </Button>
      )
    },
    () => {
      if (!(roleName == ROL_COORDINADOR || roleName == ROL_USUARIO_FCI)) return (<></>)
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          disabled={loading || !currentForm}
          onClick={() => handleSeeTextAnalysis()}
        >
          Ver análisis de texto
        </Button>
      )
    }
  ]

  return (
    <>
      { !loading ?
        ( loadSuccess && currentForm ?
          <TabLayout title={ currentForm.titulo } buttons={ arrayButtons } includeBar={ false }>
            <>
              <Box sx={{ position: 'sticky', top: '112px', backgroundColor: 'white', width: '100%', px: '30px', mx: '-30px', pb: '10px', zIndex: 500 }}>
                <Box>
                  <Typography variant={'h6'} sx={{ fontWeight: 600 }}>{ `${forms.findIndex((t) => t.id_formulario == currentForm.id_formulario) + 1}/${forms.length}` }</Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={normalise(forms.findIndex((t) => t.id_formulario == currentForm.id_formulario) + 1)}
                    color="secondary"
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: '10px' }}>
                  <Pagination
                    count={forms.length}
                    page={forms.findIndex((t) => t.id_formulario == currentForm.id_formulario)+1}
                    onChange={handleFormChange}
                  />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center', height: '100%', minHeight: 'calc(100vh - 252px)', backgroundColor: colorConfigs.gray, mx: '-30px', mb: '-30px', p: '30px' }}>
                <Box sx={{ width: '1000px' }}>
                  { !loadingForm ?
                    <FormComponent 
                      isDesign={false} 
                      jsonConfig={lz.decompress(lz.decodeBase64(currentForm.config_json ?? '')) ?? ''}
                      initialData={currentForm.data}
                      isReadOnly={(roleName == ROL_SUPERVISOR || roleName == ROL_COORDINADOR) ? true : (formStatus == 'ENTREGADO' || formStatus == 'REVISADO' || formStatus == 'OBSERVADO' || formStatus == 'APROBADO')}
                      currentFormId={currentForm.id_formulario}
                    /> : !interfaceData.loading ? <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box> : null
                  }
                </Box>
              </Box>
            </>
          </TabLayout>
          :
          <Box sx={{ p: '30px' }}>
            <Typography variant={'h6'} sx={{ fontWeight: 600, mb: 2 }}>{ 'El formulario no se cargó correctamente' }</Typography>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={() => navigate(`/cursos/${idCurso}/entregable/${idEntregable}/edit/secciones`)}
            >
              Regresar
            </Button>
          </Box>
        ) : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
      }
      {
        openDialog &&
        <Dialog
          open={ openDialog }
          onClose={ handleCloseDialog }
        >
          <DialogTitle>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Confirmación
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography>
              ¿Está seguro que desea cambiar de sección? Se perderán sus cambios
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button 
              variant="outlined"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }}
              onClick={ handleCloseDialog }
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'capitalize'
              }} 
              onClick={() => { setOpenDialog(false); getCurrentForm(); }}
            >
              Continuar
            </Button>
          </DialogActions>
        </Dialog>
      }
    </>
  )
}