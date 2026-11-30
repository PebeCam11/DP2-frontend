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
    id: true,
    name: 'id_semestre',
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
    name: 'nombre',
    headerName: 'Semestre',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Semestre',
    type: FieldType.Text,
    required: true,
    helperText: 'Ejemplo: 2023-1, 2023-2',
    showPhone: true
  },
  {
    id: false,
    name: 'fecha_inicio',
    headerName: 'Fecha inicio',
    show: true,
    minWidth: 300,
    form: true,
    label: 'Fecha de inicio',
    type: FieldType.Date,
    required: true,
    showPhone: true
  },
  {
    id: false,
    name: 'fecha_fin',
    headerName: 'Fecha fin',
    show: true,
    minWidth: 300,
    form: true,
    label: 'Fecha de fin',
    type: FieldType.Date,
    required: true,
    showPhone: true
  },
  {
    id: false,
    name: 'en_curso',
    headerName: 'Estado',
    show: false,
    minWidth: 100,
    form: true,
    label: 'Estado',
    type: FieldType.Checkbox,
    checkboxOptions: ['En curso'],
    required: false,
  },
  {
    id: false,
    name: 'en_curso_text',
    headerName: 'Estado',
    show: true,
    minWidth: 100,
    form: false,
    label: 'Estado',
    type: FieldType.Text,
    required: false,
    showPhone: true
  }
]

type semstr = {
  id_semestre: number,
  nombre: string,
  fecha_inicio: string,
  fecha_fin: string,
  en_curso: [string],
  en_curso_text: string,
  borrable: boolean
}

type semstrInc = {
  id_semestre: number,
  nombre: string,
  fecha_inicio: string,
  fecha_fin: string,
  en_curso: boolean,
  borrable: boolean
}

export const SemestersManagementPage = () => {
  
  const [ openPanel, setOpenPanel ] = useState<boolean>(false);
  const [ selected, setSelected ] = useState<semstr>();
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ byPage, setByPage ] = useState<number>(5);
  const [ items, setItems ] = useState<semstr[]>([]);
  const [ columns, setColumns ] = useState<IColumn[]>();
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ codigoNombre, setCodigoNombre ] = useState<string>('');
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [ idDelete, setIdDelete ] = useState<number>(0);
  const [ loading2, setLoading2 ] = useState<boolean>(false);

  const idName = "id_semestre";


  useEffect(() => {
    setColumns(generateColumns(fields));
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
    axiosClient().get('/semestres/listar_semestres', 
    {params: { pagina: page, porPagina: byPage, buscador: codigoNombre }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: semstrInc) => {
          const newObject: semstr = {
            id_semestre: -1,
            nombre: '',
            fecha_inicio: '',
            fecha_fin: '',
            en_curso: [''],
            en_curso_text: '',
            borrable: false
          };
          newObject['id_semestre'] = item['id_semestre'];
          newObject['nombre'] = item['nombre'];
          newObject['fecha_inicio'] = item['fecha_inicio'].slice(0, 10);
          newObject['fecha_fin'] = item['fecha_fin'].slice(0, 10);
          newObject['en_curso'] = [item['en_curso'] ? 'En curso' : 'Culminado'];
          newObject['en_curso_text'] = item['en_curso'] ? 'En curso' : 'Culminado';
          newObject['borrable'] = item['borrable'];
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

  const cleanRegisters = () => {
    setLoading2(true);
    axiosClient().get('/semestres/listar_semestres', 
    {params: { pagina: page, porPagina: byPage, buscador: '' }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: semstrInc) => {
          const newObject: semstr = {
            id_semestre: -1,
            nombre: '',
            fecha_inicio: '',
            fecha_fin: '',
            en_curso: [''],
            en_curso_text: '',
            borrable: false
          };
          newObject['id_semestre'] = item['id_semestre'];
          newObject['nombre'] = item['nombre'];
          newObject['fecha_inicio'] = item['fecha_inicio'].slice(0, 10);
          newObject['fecha_fin'] = item['fecha_fin'].slice(0, 10);
          newObject['en_curso'] = [item['en_curso'] ? 'En curso' : 'Culminado'];
          newObject['en_curso_text'] = item['en_curso'] ? 'En curso' : 'Culminado';
          newObject['borrable'] = item['borrable'];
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

  const handleSelectObject = (object: semstr) => {
    setSelected(object);
    setOpenPanel(true);
  }

  const handleChangeByPage = (by: number) => {
    setByPage(by);
  }

  const handleCreate = (object: semstr) => {
    setLoading2(true);
    console.log(object);
    let objectSend
    if(object['en_curso']) {
      objectSend = {
        nombre: object['nombre'],
        fecha_inicio: object['fecha_inicio'],
        fecha_fin: object['fecha_fin'],
        en_curso: true,
      }
    }
    axiosClient().post('/semestres/', object['en_curso']?objectSend:object).then(() => {
      toast.success('El semestre se creó correctamente');
      loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar crear el semestre');
      console.log(err);
      }).finally(() => {
    })
  }
  
  const handleEdit = (object: semstr) => {
    setLoading2(true);
    console.log(object);
    let objectSend
    if(object['en_curso'].length>1) {
      objectSend = {
        nombre: object['nombre'],
        fecha_inicio: object['fecha_inicio'],
        fecha_fin: object['fecha_fin'],
        en_curso: true,
      }
    }else{
      objectSend = {
        nombre: object['nombre'],
        fecha_inicio: object['fecha_inicio'],
        fecha_fin: object['fecha_fin'],
        en_curso: false,
      }
    }
    axiosClient().patch(`/semestres/${object['id_semestre']}/`, objectSend).then(() => {
      toast.success('El semestre se editó correctamente');
      loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar editar el semestre');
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
    axiosClient().delete(`/semestres/${idDelete}/`).then(() => {
      toast.success('El semestre se eliminó correctamente');
      if(items.length === 1 && page !== 1) setPage(page - 1)
      else loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar eliminar el semestre');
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
          Nuevo semestre
        </Button>
      )
    }
  ]

  return (
    <>
    <TabLayout title={ 'Semestres' } buttons={ arrayButtons }>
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
              label="Buscar semestre"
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
          <Box>
            
            <TableComponent 
              items={items}
              columns={columns ? columns : []}
              handleSelectObject={handleSelectObject}
              handleDelete={handleDelete}
              idName={idName}
              deleteButton={true}
              disableDeleteMessage={'Hay registros asociados a este semestre, no es posible eliminarlo'}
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
          name={'semestre'}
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
                ¿Está seguro que desea eliminar el semestre?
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