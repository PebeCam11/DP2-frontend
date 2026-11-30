

import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../../types";
import { Box, Button, ButtonGroup, useMediaQuery,CircularProgress,Link, Dialog, DialogActions, DialogContent, DialogTitle, Pagination, TextField, Typography } from "@mui/material";
import { TabLayout } from "../../TabLayout";
import { TableComponent } from "../../TableComponent";
import { PanelComponent } from "../../PanelComponent";
import { axiosClient } from "../../../services/axiosClient";
import {toast} from 'react-toastify';
import { changeLoading } from "../../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { ElementsByPageComponent } from "../../ElementsByPageComponent";
import Select from 'react-select';
import { FaBrush, FaSearch } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { Search } from "react-bootstrap-icons";



const generateColumns = (fields: IField[]) => {
  let columns: IColumn[] = [];
  fields.map((obj) => {
    if (obj.show)
      columns = [ ...columns, { field: obj.name, headerName: obj.headerName, minWidth: obj.minWidth ,showPhone: obj.showPhone } ];
  })
  return columns;
}

const fields: IField[] = [
  {
    id: true,
    name: 'id_grupo',
    headerName: 'Id',
    show: false,
    minWidth: 100,
    form: true,
    label: 'Id',
    type: FieldType.Text,
    required: false
  },
  {
    id: false,
    name: 'nombre_grupo',
    headerName: 'Nombre',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Nombre',
    type: FieldType.Text,
    required: true,
    helperText: 'Ejemplo: Grupo 01, Grupo 02',
    showPhone: true

  },
  {
    id: false,
    name: 'minimo_horas',
    headerName: 'Horas Mínimas',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Horas Mínimas',
    type: FieldType.Text,
    required: true,
    showPhone: true

  },
  {
    id: false,
    name: 'maximo_horas',
    headerName: 'Horas Máximas',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Horas Máximas',
    type: FieldType.Text,
    required: true,
    showPhone: true
  },
 
  
]

export const GroupsManagementPage = () => {
  const [ openPanel, setOpenPanel ] = useState<boolean>(false);
  const [ selected, setSelected ] = useState<any>();
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ byPage, setByPage ] = useState<number>(5);
  const [ items, setItems ] = useState<any[]>([]);
  const [ columns, setColumns ] = useState<IColumn[]>(generateColumns(fields));
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loading2, setLoading2 ] = useState<boolean>(false);
  const [ codigoNombre, setCodigoNombre ] = useState<string>('');
  const [ faculties, setFaculties ] = useState<{value: string; label: string;}[]>([]);
  const [ loadingFaculties, setLoadingFaculties ] = useState<boolean>(true);
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [ idDelete, setIdDelete ] = useState<number>(0);
  const { idCursoSemestre } = useParams();
  //const  idCursoSemestre  = 10;

  const location = useLocation();
  const { codigoCurso, nombreCurso, nombreCiclo } = location.state;
  const [ subtitulo, setSubtitulo ] = useState<string>(nombreCiclo +  ' - ' + nombreCurso);
  const isPhoneSize = useMediaQuery('(max-width:600px)');




  const idName = "id_grupo";

  const dispatch = useDispatch();


  // Access the variables from the state

  useEffect(() => {
    loadRegisters();
  }, [])


  /*
  useEffect(() => {
    if (!loading) {
      //dispatch(changeLoading({ loading: true }));
      loadRegisters();
    }
  }, [page, byPage])*/

  useEffect(() => {
    if (!loading) {
      setLoading2(true);
      loadRecharge(1);
    }
  }, [byPage])

  const loadRegisters = async() => {
    setLoading(true);
    axiosClient().get('/grupos/listarPorCxS/', 
    {params: { pagina: page, porPagina: byPage, nombreGrupo: codigoNombre, id_cursoxsemestre: idCursoSemestre  }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: any) => {
          let newObject: any = {};
          newObject['id_grupo'] = item['id_grupo'];
          newObject['nombre_grupo'] = item['nombre_grupo'];
          newObject['minimo_horas'] = item['minimo_horas'];
          newObject['maximo_horas'] = item['maximo_horas'];
          newObject['cursoxsemestre'] = item['cursoxsemestre'];
          newObject['borrable'] = item['borrable'];
          return newObject;
        }));
        console.log(response.data.results);
        setTotal(response.data.totalPaginas);
      }
      setLoading(false);
      //dispatch(changeLoading({ loading: false }));
    }).catch((err) => {
      console.log(err);
      setLoading(false);
      //dispatch(changeLoading({ loading: false }));
    })
  }


  const loadSearch = async() => {
    setLoading2(true);
    axiosClient().get('/grupos/listarPorCxS/', 
    {params: { pagina: page, porPagina: byPage, nombreGrupo: codigoNombre, id_cursoxsemestre: idCursoSemestre }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: any) => {
          let newObject: any = {};
          newObject['id_grupo'] = item['id_grupo'];
          newObject['nombre_grupo'] = item['nombre_grupo'];
          newObject['minimo_horas'] = item['minimo_horas'];
          newObject['maximo_horas'] = item['maximo_horas'];
          newObject['cursoxsemestre'] = item['cursoxsemestre'];
          newObject['borrable'] = item['borrable'];
          return newObject;
        }));
        console.log(response.data.results);
        setTotal(response.data.totalPaginas);
      }
      setLoading2(false);

    }).catch((err) => {
      console.log(err);
      setLoading2(false);
    })
  }

  const loadRecharge = async(value: number) => {
    setPage(value);
    setLoading2(true);
    axiosClient().get('/grupos/listarPorCxS/', 
    {params: { pagina: value, porPagina: byPage, nombreGrupo: codigoNombre, id_cursoxsemestre: idCursoSemestre }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: any) => {
          let newObject: any = {};
          newObject['id_grupo'] = item['id_grupo'];
          newObject['nombre_grupo'] = item['nombre_grupo'];
          newObject['minimo_horas'] = item['minimo_horas'];
          newObject['maximo_horas'] = item['maximo_horas'];
          newObject['cursoxsemestre'] = item['cursoxsemestre'];
          newObject['borrable'] = item['borrable'];
          return newObject;
        }));
        console.log(response.data.results);
        setTotal(response.data.totalPaginas);
      }
      setLoading2(false);

    }).catch((err) => {
      console.log(err);
      setLoading2(false);
    })
  }



  const cleanFilters = async() => {
    setCodigoNombre('');
    setLoading2(true);
    setPage(1);
    axiosClient().get('/grupos/listarPorCxS/', 
    {params: { pagina: page, porPagina: byPage, nombreGrupo: '', id_cursoxsemestre: idCursoSemestre }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: any) => {
          let newObject: any = {};
          newObject['id_grupo'] = item['id_grupo'];
          newObject['nombre_grupo'] = item['nombre_grupo'];
          newObject['minimo_horas'] = item['minimo_horas'];
          newObject['maximo_horas'] = item['maximo_horas'];
          newObject['cursoxsemestre'] = item['cursoxsemestre'];
          newObject['borrable'] = item['borrable'];
          return newObject;
        }));
        //console.log(response.data.results);
        setTotal(response.data.totalPaginas);
      }
      setLoading2(false);

    }).catch((err) => {
      console.log(err);
      setLoading2(false);
    })
  }




  const handlePanel = (open: boolean) => {
    setOpenPanel(open);
  } 
  
  const handleDeselect = () => {
    setSelected(undefined);
  }

  const handleSelectObject = (object: any) => {
    setSelected(object);
    setOpenPanel(true);
  }

  const handleChangeByPage = (by: number) => {
    setByPage(by);
  }

  const handleCreate = (object: any) => {
    const objectplusid = {
      nombre_grupo : object.nombre_grupo,
      minimo_horas : object.minimo_horas,
      maximo_horas : object.maximo_horas,
      cursoxsemestre : idCursoSemestre
    }
    console.log(objectplusid);

    setLoading2(true);
    axiosClient().post('/grupos/', objectplusid).then((response) => {
      toast.success('El grupo se creó correctamente');
      loadSearch();
    }).catch((err) => {
      toast.error('Hubo un error al intentar crear el grupo');
      console.log(err);
    }).finally(() => {
    
    })
  }
  
  const handleEdit = (object: any) => {
    const id_grupo = object.id_grupo;
    const objectplusid = {
      nombre_grupo : object.nombre_grupo,
      minimo_horas : parseInt(object.minimo_horas),
      maximo_horas : parseInt(object.maximo_horas),
    }
    console.log(objectplusid);
    setLoading2(true);
    axiosClient().patch(`/grupos/${id_grupo}/`, objectplusid).then((response) => {
      toast.success('El grupo se editó correctamente');
      loadSearch();
    }).catch((err) => {
      toast.error('Hubo un error al intentar editar el grupo');
      console.log(err);
    }).finally(() => {
    })
  }

  const handleDelete = (Id: number) => {
    setOpenDialog(true);
    console.log("IdDelete: " + Id)
    setIdDelete(Id);
  }

  const handleConfirmDelete = () => {
    setLoading2(true);
    axiosClient().delete(`/grupos/${idDelete}/`).then((response) => {
      toast.success('El grupo se eliminó correctamente');
      loadSearch();
    }).catch((err) => {
      toast.error('Hubo un error al intentar eliminar el grupo');
      console.log(err);
    }).finally(() => {
    })
  }

  const arrayButtons = [
    () => {
      const handleClick = () => {
        setOpenPanel(true);
      }
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={() => handleClick()}
        >
          Nuevo Grupo
        </Button>
      )
    }
  ]

  return (
    <TabLayout title={ 'Grupos'} subtitle={subtitulo}  buttons={ arrayButtons }>
      <Box>
        {!loading ?
          <Box>
            <Box sx={{ display: 'flex', mb: 2, gap: 2 }}>
              <Box sx={{ width: '90%' }}>
                <TextField
                  onChange={(e: any) => setCodigoNombre(e.target?.value)}
                  variant="outlined"
                  color="primary"
                  fullWidth
                  size="small"
                  value={codigoNombre}
                  label={'Buscar Grupo'}
                />
              </Box>
              
              <div style={{ 
            display: 'flex',
            flex: '5%',
            alignItems: 'center',
            justifyContent: 'center'}}>
            <Link 
            component="button"
            variant="body2"
            onClick={() => {cleanFilters()}}>
              Limpiar
            </Link>
          </div>
          <div style={{ display: 'flex',flex: '5%',
          alignItems: 'center',
          justifyContent: 'center',
         }}>
            <Button
              variant="contained"
              color="primary"
              sx={{
                textTransform: 'none',
                width: '2px',
              }}
              onClick={() => {loadSearch()}}
            >
              <Search size={'20px'}/>
            </Button>
          </div>
            </Box>
            <TableComponent 
              items={items}
              columns={columns}
              handleSelectObject={handleSelectObject}
              handleDelete={handleDelete}
              idName={idName}
              deleteButton={true}
              dataLoading={loading2}
              disableDeleteMessage={'Hay registros asociados a este grupo, no es posible eliminarla'}
            />
               {!loading2 ?
               <div>
            <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={total}
                page={page}
                onChange={(e: any, value: number) => loadRecharge(value)}
              />
            </Box>
            </div>
               : null}
          </Box> : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
        } 
        <PanelComponent 
          isOpen={openPanel}
          handlePanel={handlePanel}
          handleDeselect={handleDeselect}
          object={selected}
          onCreate={handleCreate}
          onEdit={handleEdit}
          fields={fields}
          type={selected ? PanelType.edit : PanelType.create}
          genre={'M'}
          name={'grupo'}
        />
        {
          openDialog &&
          <Dialog
            open={ openDialog }
            onClose={() => setOpenDialog(false)}
          >
            <DialogTitle>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Confirmación
              </Typography>
            </DialogTitle>
            <DialogContent>
              <Typography>
                ¿Está seguro que desea eliminar el grupo?
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button 
                variant="outlined"
                color="primary"
                sx={{
                  textTransform: 'capitalize'
                }}
                onClick={() => setOpenDialog(false)}
              >
                Cancelar
              </Button>
              <Button
                variant="contained"
                color="primary"
                sx={{
                  textTransform: 'capitalize'
                }} 
                onClick={() => { setOpenDialog(false); handleConfirmDelete(); }}
              >
                Continuar
              </Button>
            </DialogActions>
          </Dialog>
        }
      </Box>
    </TabLayout>
  )
}