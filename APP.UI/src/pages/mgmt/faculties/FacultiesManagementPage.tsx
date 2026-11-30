import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../../types";
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Pagination, TextField, Typography } from "@mui/material";
import { TabLayout } from "../../TabLayout";
import { TableComponent } from "../../TableComponent";
import { PanelComponent } from "../../PanelComponent";
import { axiosClient } from "../../../services/axiosClient";
import {toast} from 'react-toastify';
import { ElementsByPageComponent } from "../../ElementsByPageComponent";
import {Link} from "@mui/material";
import { Search } from "react-bootstrap-icons";

const generateColumns = (fields: IField[]) => {
  let columns: IColumn[] = [];
  fields.map((obj) => {
    if (obj.show)
      columns = [ ...columns, { field: obj.name, headerName: obj.headerName, minWidth: obj.minWidth } ];
  })
  return columns;
}

const fields: IField[] = [
  {
    id: false,
    name: 'codigo',
    headerName: 'Código',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Código',
    type: FieldType.Text,
    required: true,
    helperText: 'Ejemplo: FCI',
    showPhone: true
  },
  {
    id: false,
    name: 'nombre',
    headerName: 'Nombre',
    show: true,
    minWidth: 300,
    form: true,
    label: 'Nombre',
    type: FieldType.Text,
    required: true,
    showPhone: true

  },
  {
    id: false,
    name: 'id_usuario_coordinador',
    headerName: 'Coordinador',
    show: false,
    minWidth: 100,
    form: true,
    label: 'Coordinador',
    type: FieldType.SingleChoice,
    required: true,
    optionsConfig : {
      getOptions: () => {
          return axiosClient().get('/usuarios/listar_usuarios_todos/')
      },
      optionsText: ['', 'nombre', 'apellido_p', 'apellido_m'],
      optionsId: 'id_usuario'
    }
  },
  {
    id: false,
    name: 'nombre_coordinador',
    headerName: 'Coordinador',
    show: true,
    minWidth: 300,
    form: false,
    label: 'Coordinador',
    type: FieldType.Text,
    required: false,
    showPhone: true

  },
]

type coordinator = {
  id_usuario: number,
  correo: string,
  nombre: string,
  apellido_p: string,
  apellido_m: string,
  codigoPUCP: string
}

interface facultsInc {
  id_facultad: number,
  codigo: string,
  nombre: string,
  borrable: boolean,
  coordinador: coordinator
}

type facults = {
  id_facultad: number,
  codigo: string,
  nombre: string,
  borrable: boolean,
  id_usuario_coordinador: number,
  nombre_coordinador: string
}

export const FacultiesManagementPage = () => {

  const [ openPanel, setOpenPanel ] = useState<boolean>(false);
  const [ selected, setSelected ] = useState<facults>();
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ byPage, setByPage ] = useState<number>(5);
  const [ items, setItems ] = useState<facults[]>([]);
  const [ columns, setColumns ] = useState<IColumn[]>();
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ codigoNombre, setCodigoNombre ] = useState<string>('');
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [ idDelete, setIdDelete ] = useState<number>(0);
  const [ loading2, setLoading2 ] = useState<boolean>(false);

  const idName = "id_facultad";


  useEffect(() => {
    setColumns(generateColumns(fields))
    loadRegisters();
  }, [])

  useEffect(() => {
    if (!loading) {
    setLoading2(true);
    loadRegisters();
    }
  }, [page, byPage])

  useEffect(()=>{
    setLoading2(false);
  }, [items])

  const loadRegisters = () => {
    setLoading2(true);
    axiosClient().get('/facultades/paginar_con_filtro', 
    {params: { pagina: page, porPagina: byPage, codigoNombre: codigoNombre }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: facultsInc) => {
          const newObject: facults = {
            id_facultad: -1,
            codigo: '',
            nombre: '',
            borrable: false,
            id_usuario_coordinador: -1,
            nombre_coordinador: ''
          };
          newObject['id_facultad'] = item['id_facultad'];
          newObject['codigo'] = item['codigo'];
          newObject['nombre'] = item['nombre'];
          newObject['borrable'] = item['borrable'];
          newObject['id_usuario_coordinador'] = item.coordinador?.id_usuario;
          newObject['nombre_coordinador'] =  
            item.coordinador ? item.coordinador.nombre + " " + item.coordinador.apellido_p + " " 
            + item.coordinador.apellido_m : 'No registra'
          return newObject;
        }));
        setTotal(response.data.totalPaginas);
        console.log(items)
        console.log(response.data.results)
      }
      setLoading(false);
  }).catch((err) => {
      console.log(err);
      setLoading(false);
    })
  }

  const cleanRegisters = () => {
    setLoading2(true);
    axiosClient().get('/facultades/paginar_con_filtro', 
    {params: { pagina: page, porPagina: byPage, codigoNombre: '' }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: facultsInc) => {
          const newObject: facults = {
            id_facultad: -1,
            codigo: '',
            nombre: '',
            borrable: false,
            id_usuario_coordinador: -1,
            nombre_coordinador: ''
          };
          newObject['id_facultad'] = item['id_facultad'];
          newObject['codigo'] = item['codigo'];
          newObject['nombre'] = item['nombre'];
          newObject['borrable'] = item['borrable'];
          newObject['id_usuario_coordinador'] = item.coordinador?.id_usuario;
          newObject['nombre_coordinador'] =  
            item.coordinador ? item.coordinador.nombre + " " + item.coordinador.apellido_p + " " 
            + item.coordinador.apellido_m : 'No registra'
          return newObject;
        }));
        setTotal(response.data.totalPaginas);
      }
      setLoading(false);
  }).catch((err) => {
      console.log(err);
      setLoading(false);
    })
  }

  const handlePanel = (open: boolean) => {
    setOpenPanel(open);
  } 
  
  const handleDeselect = () => {
    setSelected(undefined);
  }

  const handleSelectObject = (object: facults) => {
    setSelected(object);
    setOpenPanel(true);
  }

  const handleChangeByPage = (by: number) => {
    setByPage(by);
  }

  const handleCreate = (object: facults) => {
      setLoading2(true);
      console.log(object);
    axiosClient().post('/facultades/', object).then(() => {
      toast.success('La facultad se creó correctamente');
      loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar crear la facultad');
      console.log(err);
    }).finally(() => {
    })
  }
  
  const handleEdit = (object: facults) => {
    setLoading2(true);
    console.log(object);
    axiosClient().patch(`/facultades/${object['id_facultad']}/`, object).then(() => {
      toast.success('La facultad se editó correctamente');
      loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar editar la facultad');
      console.log(err);
    }).finally(() => {
    })
  }

  const handleDelete = (id: number) => {
    setOpenDialog(true);
    setIdDelete(id);
  }

  const handleConfirmDelete = () => {
    setLoading2(true);
    axiosClient().delete(`/facultades/${idDelete}/`).then(() => {
      toast.success('La facultad se eliminó correctamente');
      if(items.length === 1 && page !== 1) setPage(page - 1)
      else loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar eliminar la facultad');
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
          Nueva facultad
        </Button>
      )
    }
  ]

  return (
    <>
      <TabLayout title={ 'Facultades' } buttons={ arrayButtons }>
        <Box>
          <div
            style={{
              display: 'flex',
              width: '100%',

            }}
          >
            <div 
            style={{
              display: 'flex',flex: '85%',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '20px',
              }}>
              <TextField
                label="Buscar facultad"
                variant="outlined"
                size="small"
                value={codigoNombre}
                onChange={(e) => setCodigoNombre(e.target?.value)}
                sx={{
                  width: '100%',
                }}
              />
            </div>
            
            <div style={{ 
              display: 'flex',
              flex: '10%',
              alignItems: 'center',
              justifyContent: 'center'}}>
              <Link 
              component="button"
              variant="body2"
              onClick={() => {setCodigoNombre(''); cleanRegisters();}}>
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
                onClick={() => {loadRegisters();}}
              >
                <Search size={'20px'}/>
              </Button>
            </div>
          </div>
          {!loading ?
            <Box sx={{width: '100%'}}>
              
              <TableComponent 
                items={items}
                columns={columns ? columns : []}
                handleSelectObject={handleSelectObject}
                handleDelete={handleDelete}
                idName={idName}
                deleteButton={true}
                disableDeleteMessage={'Hay registros asociados a esta facultad, no es posible eliminarla'}
                dataLoading={loading2}
              />
              {!loading2 ?
                <div>
                  <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Pagination
                      count={total}
                      page={page}
                      onChange={(e, value: number) => setPage(value)}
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
            genre={'F'}
            name={'facultad'}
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
                  ¿Está seguro que desea eliminar la facultad?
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
    </>
  )
}