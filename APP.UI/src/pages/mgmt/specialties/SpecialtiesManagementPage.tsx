import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../../types";
import { Box, Button, ButtonGroup, CircularProgress, Dialog, DialogActions, Link, DialogContent, DialogTitle, Pagination, TextField, Typography, useMediaQuery } from "@mui/material";
import { TabLayout } from "../../TabLayout";
import { TableComponent } from "../../TableComponent";
import { PanelComponent } from "../../PanelComponent";
import { axiosClient } from "../../../services/axiosClient";
import {toast} from 'react-toastify';
import { InterfaceData, changeLoading } from "../../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { ElementsByPageComponent } from "../../ElementsByPageComponent";
import Select from 'react-select';
import { FaBrush, FaSearch } from "react-icons/fa";
import { useSelector } from "react-redux";
import { Search } from "react-bootstrap-icons";

const generateColumns = (fields: IField[]) => {
  let columns: IColumn[] = [];
  fields.map((obj) => {
    if (obj.show)
      columns = [ ...columns, { field: obj.name, headerName: obj.headerName, minWidth: obj.minWidth, showPhone: obj.showPhone } ];
  })
  return columns;
}

const fields: IField[] = [
  {
    id: true,
    name: 'id_especialidad',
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
    name: 'codigo',
    headerName: 'Código',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Código',
    type: FieldType.Text,
    required: true,
    helperText: 'Ejemplo: IND, INF',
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
    name: 'facultad',
    headerName: 'Facultad',
    show: false,
    minWidth: 100,
    form: true,
    label: 'Facultad',
    type: FieldType.SingleChoice,
    required: true,
    optionsConfig : {
      getOptions: () => {
          return axiosClient().get('/facultades')
      },
      optionsText: 'nombre',
      optionsId: 'id_facultad'
    }
  },
  {
    id: false,
    name: 'facultad_nombre',
    headerName: 'Facultad',
    show: true,
    minWidth: 300,
    form: false,
    label: 'Facultad',
    type: FieldType.Text,
    required: false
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
  }
]

export const SpecialtiesManagementPage = () => {
  const [ openPanel, setOpenPanel ] = useState<boolean>(false);
  const [ selected, setSelected ] = useState<any>();
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ byPage, setByPage ] = useState<number>(5);
  const [ items, setItems ] = useState<any[]>([]);
  const [ columns, setColumns ] = useState<IColumn[]>(generateColumns(fields));
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ codigoNombre, setCodigoNombre ] = useState<string>('');
  const [ idFacultad, setIdFacultad ] = useState<string>('');
  const [ faculties, setFaculties ] = useState<{value: string; label: string;}[]>([]);
  const [ loadingFaculties, setLoadingFaculties ] = useState<boolean>(true);
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [ idDelete, setIdDelete ] = useState<number>(0);
  const [ dataLoadingAfterAction, setDataLoadingAfterAction ] = useState<boolean>(false);

  const interfaceData: InterfaceData = useSelector((state: any) => state.interface);

  const isPhoneSize = useMediaQuery('(max-width:600px)');

  const idName = "id_especialidad";

  const dispatch = useDispatch();

  useEffect(() => {
    // console.log('');
    loadRegisters();
    loadFaculties();
  }, [])

  useEffect(() => {
    if (!dataLoadingAfterAction) {
      setItems([]);
      setDataLoadingAfterAction(true);
      loadRegisters();
    }
  }, [page, byPage])

  const loadRegisters = (cleaning: boolean = false) => {
    let params = !cleaning 
      ? { pagina: page , porPagina: byPage, codigoNombre: codigoNombre, idFacultad: idFacultad }
      : { pagina: page, porPagina: byPage, codigoNombre: "", idFacultad: "" }
    axiosClient().get('/especialidades/paginar_con_filtro', 
    {params: params}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: any) => {
          let newObject: any = {};
          newObject['id_especialidad'] = item['id_especialidad'];
          newObject['codigo'] = item['codigo'];
          newObject['nombre'] = item['nombre'];
          newObject['facultad'] = item.facultad['id_facultad'];
          newObject['facultad_nombre'] = item.facultad['nombre'];
          newObject['id_usuario_coordinador'] = item.coordinador?.id_usuario;
          newObject['borrable'] = item.borrable;
          return newObject;
        }));
        setTotal(response.data.totalPaginas);
      }
      setLoading(false);
      setDataLoadingAfterAction(false);
    }).catch((err) => {
      console.log(err);
      setLoading(false);
      setDataLoadingAfterAction(false);
    })
  }

  const loadFaculties = () => {
    axiosClient().get('/facultades').then((response) => {
      if (response.data) {
        let _faculties = response.data.map((f: any) => {
          return { value: f.id_facultad, label: f.nombre }
        })
        _faculties = [ { value: "", label: 'Todas las facultades'}, ..._faculties ];
        setFaculties(_faculties);
      }
    }).catch((err) => {
      console.log(err);
    }).finally(() => {
      setLoadingFaculties(false);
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
    setPage(1);
  }

  const handleCreate = (object: any) => {
    setDataLoadingAfterAction(true);
    setItems([]);
    axiosClient().post('/especialidades/', object).then((response) => {
      toast.success('La especialidad se creó correctamente');
      loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar crear la especialidad');
      console.log(err);
    }).finally(() => {
      loadRegisters();
    })
  }
  
  const handleEdit = (object: any) => {
    setDataLoadingAfterAction(true);
    setItems([]);
    axiosClient().patch(`/especialidades/${object['id_especialidad']}/`, object).then((response) => {
      toast.success('La especialidad se editó correctamente');
    }).catch((err) => {
      toast.error('Hubo un error al intentar editar la especialidad');
      console.log(err);
    }).finally(() => {
      loadRegisters();
    })
  }

  const handleDelete = (id: number) => {
    setOpenDialog(true);
    setIdDelete(id);
  }

  const handleConfirmDelete = () => {
    setDataLoadingAfterAction(true);
    setItems([]);
    axiosClient().delete(`/especialidades/${idDelete}/`).then((response) => {
      toast.success('La especialidad se eliminó correctamente');
    }).catch((err) => {
      toast.error('Hubo un error al intentar eliminar la especialidad');
      console.log(err);
    }).finally(() => {
      loadRegisters();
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
          Nueva especialidad
        </Button>
      )
    }
  ]

  return (
    <TabLayout title={ 'Especialidades' } buttons={ arrayButtons }>
      <Box>
        {!loading ?
          <Box>
            <Box sx={{ display: 'flex', flexDirection: isPhoneSize ? 'column' : 'row', mb: 2, gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, width: isPhoneSize ? '100%' : '100%' }}>
                <Box sx={{ width: '50%' }}>
                  <TextField
                    onChange={(e: any) => setCodigoNombre(e.target?.value)}
                    variant="outlined"
                    color="primary"
                    fullWidth
                    size="small"
                    value={codigoNombre}
                    label={'Buscar especialidad'}
                  />
                </Box>
                <Box sx={{ width: '50%' }}>
                  <Select
                    value={{ value: idFacultad, label: faculties.find((f) => f.value == idFacultad)?.label }}
                    onChange={(e: any) => setIdFacultad(e.value)}
                    options={faculties ?? []}
                    placeholder='Seleccione una opción'
                    noOptionsMessage={() => (<>{ 'No hay opciones' }</>)}
                    isLoading={loadingFaculties}
                    loadingMessage={() => (<>{ 'Cargando opciones' }</>)}
                  />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 2, height: 30, justifyContent: 'end', alignItems: 'center' }}>
                <Link 
                  component="button"
                  variant="body2"
                  sx={{ width: "100%", display: "flex", justifyContent: "center", textTransform: "capitalize", px: 2 }}
                  onClick={() => { setItems([]); setIdFacultad(''); setCodigoNombre(''); setDataLoadingAfterAction(true); loadRegisters(true); }}
                >
                    Limpiar
                </Link>
                <Button
                  variant="contained"
                  sx={{ width: "100%", display: "flex", justifyContent: "center", textTransform: "capitalize", px: 2 }}
                  onClick={() => { setItems([]); setDataLoadingAfterAction(true); loadRegisters(); }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Search size={'20px'}/>
                  </Box>
                </Button>
              </Box>
            </Box>
            <TableComponent 
              items={items}
              columns={columns}
              handleSelectObject={handleSelectObject}
              handleDelete={handleDelete}
              idName={idName}
              deleteButton={true}
              disableDeleteMessage={'Hay registros asociados a esta especialidad, no es posible eliminarla'}
              dataLoading={dataLoadingAfterAction}
            />
            <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Pagination
                count={total}
                page={page}
                onChange={(e: any, value: number) => { if (!interfaceData.loading) setPage(value) }}
              />
            </Box>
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
          name={'especialidad'}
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
                ¿Está seguro que desea eliminar la especialidad?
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