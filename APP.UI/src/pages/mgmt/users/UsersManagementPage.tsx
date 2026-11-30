import { TabLayout } from "../../TabLayout";
import { useNavigate} from 'react-router-dom';
import { Box, Button, TextField, CircularProgress, Select, Link, Pagination, Typography, DialogTitle, Dialog, DialogContent, DialogActions } from "@mui/material";
import { useState, useEffect } from "react";
import { Search } from "react-bootstrap-icons";
import { TableComponent } from "../../TableComponent";
import { PanelComponent } from "../../PanelComponent";
import { axiosClient } from '../../../services/axiosClient';
import { FieldType, IColumn, IField, PanelType } from "../../../types";
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux'
import { InterfaceData,changeLoading } from "../../../context/slices/interfaceSlice";
import { ElementsByPageComponent } from "../../ElementsByPageComponent";


//Campos de la tabla
const fields: IField[] = [
  {
    id: false,
    name: 'id_usuario',
    headerName: 'ID',
    show: false,
    minWidth: 0,
    form: false,
    label: 'ID',
    type: FieldType.Text,
    required: false,
  },{
    id: false,
    name: 'codigoPUCP',
    headerName: 'Código',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Código',
    type: FieldType.Text,
    required: true,
    showPhone: true,
  },
  {
    id: false,
    name: 'nombre_apellidos',
    headerName: 'Nombres y Apellidos',
    show: true,
    minWidth: 300,
    form: false,
    label: 'NyA',
    type: FieldType.Multiline,
    required: false,
    showPhone: true,
  },
  {
    id: false,
    name: 'nombre',
    headerName: 'Nombres y Apellidos',
    show: false,
    minWidth: 200,
    form: true,
    label: 'Nombres',
    type: FieldType.Multiline,
    required: true,
  },
  {
    id: false,
    name: 'apellido_p',
    headerName: 'Apellido paterno',
    show: false,
    minWidth: 100,
    form: true,
    label: 'Apellido paterno',
    type: FieldType.Text,
    required: true,
  },
  {
    id: false,
    name: 'apellido_m',
    headerName: 'Apellido materno',
    show: false,
    minWidth: 100,
    form: true,
    label: 'Apellido materno',
    type: FieldType.Text,
    required: true,
  },
  {
    id: false,
    name: 'correo',
    headerName: 'Correo electrónico',
    show: true,
    minWidth: 300,
    form: true,
    label: 'Correo electrónico',
    type: FieldType.Text,
    required: true,
  },
  {
    id: false,
    name: 'telefono',
    headerName: 'Telefono de Contacto',
    show: false,
    minWidth: 100,
    form: true,
    label: 'Telefono de Contacto',
    type: FieldType.Text,
    required: false,
  },
  {
    id: false,
    name: 'borrable',
    headerName: 'borrable',
    show: false,
    minWidth: 400,
    form: false,
    label: 'borrable',
    type: FieldType.Text,
    required: false,
  }
]

const generateColumns = (fields: IField[]) => {
  let columns: IColumn[] = [];
  fields.map((obj) => {
    if (obj.show)
      columns = [ ...columns, { field: obj.name, headerName: obj.headerName, minWidth: obj.minWidth, showPhone: obj.showPhone } ];
  })
  return columns;
}

export const UsersManagementPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const interfaceData: InterfaceData = useSelector((state: any) => state.interface);
  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate('/usuarios/import');
      }
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Importar usuarios
        </Button>
        
      )
    },
    () => {
      const handleClick = () => {
        setOpenPanel(true);
        setSelected(undefined);
      }
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'none',
          }}
          onClick={() => handleClick()}
        >
          Nuevo usuario
        </Button>
        
      )
    }
  ]
  const [searchWord, setSearchWord] = useState('');

  const cleanFilters = async() => {
    setSearchWord('');
    setLoading2(true);
    setPage(1);
    await axiosClient().get(`/usuarios/listar_usuarios_con_filtro`,{
      params: {
        porPagina: byPage,
        buscador: '',
        pagina: 1,
      }
    }).then((response) => {
      const data = response.data;
      console.log(data);
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
        newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        if(newObject['codigoPUCP'] === '' || newObject['codigoPUCP'] === null || newObject['codigoPUCP'] === undefined){
          newObject['codigoPUCP'] = '-';
        }
        return newObject;
      }));
      setTotal(data.totalPaginas);
      setLoading2(false);
    }).catch((err) => {
      console.log(err);
      setLoading2(false);
    })
  }
  const [ openPanel, setOpenPanel ] = useState<boolean>(false);
  const [ selected, setSelected ] = useState<any>();
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ items, setItems ] = useState<any[]>([]);
  const [ columns, setColumns ] = useState<IColumn[]>(generateColumns(fields));
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loading2, setLoading2 ] = useState<boolean>(false);
  const idName = "id_usuario";
  const [ byPage, setByPage ] = useState<number>(5);
  
  useEffect(() => {
    loadRegisters();
  }, [])

  useEffect(() => {
    if (!loading) {
      setLoading2(true);
      loadRecharge(1);
    }
  }, [byPage])

  const loadRegisters = async() => {
    setLoading(true);
    await axiosClient().get(`/usuarios/listar_usuarios_con_filtro`,{
      params: {
        porPagina: byPage,
        buscador: '',
        pagina: 1,
      }
    }).then((response) => {
      const data = response.data;
      console.log(data);
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
        newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        if(newObject['codigoPUCP'] === '' || newObject['codigoPUCP'] === null || newObject['codigoPUCP'] === undefined){
          newObject['codigoPUCP'] = '-';
        }
        return newObject;
      }));
      console.log(items);
      setTotal(data.totalPaginas);
      setLoading(false);
    }).catch((err) => {
      console.log(err);
      setLoading(false);
    })
  }

  const loadSearch = async() => {
    setLoading2(true);
    await axiosClient().get(`/usuarios/listar_usuarios_con_filtro`,{
      params: {
        porPagina: byPage,
        buscador: searchWord,
        pagina: 1,
      }
    }).then((response) => {
      const data = response.data;
      console.log(data);
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
        newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        if(newObject['codigoPUCP'] === '' || newObject['codigoPUCP'] === null || newObject['codigoPUCP'] === undefined){
          newObject['codigoPUCP'] = '-';
        }
        return newObject;
      }));
      setLoading2(false);
      setTotal(data.totalPaginas);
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

  const handleCreate = (object: any) => {
    setLoading2(true);
    axiosClient().post(`/usuarios/`, {
      nombre: object.nombre,
      apellido_p: object.apellido_p,
      apellido_m: object.apellido_m,
      correo: object.correo,
      telefono: object.telefono,
      codigoPUCP: object.codigoPUCP,
    }).then((response) => {
      toast.success('El usuario ha sido registrado correctamente');
      axiosClient().get(`/usuarios/listar_usuarios_con_filtro`,{
        params: {
          porPagina: byPage,
          buscador: '',
          pagina: page,
        }
      }).then((response) => {
        const data = response.data;
        console.log(data);
        setItems(data.results.map((item: any) => {
          let newObject: any = {};
          fields.forEach((field: IField) => {
          newObject[field.name] = item[field.name];
          })
          newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
          return newObject;
        }));
        setTotal(data.totalPaginas);
        setLoading2(false);
      }).catch((err) => {
        console.log(err);
        setLoading2(false);
      })
    }).catch((err) => {
      console.log(err);
      setLoading2(false);
      toast.error('El usuario no ha sido registrado');
    })
  }
  
  const handleEdit = (object: any) => {
    setLoading2(true);
    console.log(object.id_usuario);
    axiosClient().patch(`/usuarios/${object.id_usuario}/`, {
      nombre: object.nombre,
      apellido_p: object.apellido_p,
      apellido_m: object.apellido_m,
      correo: object.correo,
      telefono: object.telefono,
      codigoPUCP: object.codigoPUCP,
    }).then((response) => {
      console.log(response);
      toast.success('El usuario ha sido editado correctamente');
      loadRecharge(1);
    }).catch((err) => {
      console.log(err);
      toast.error('El usuario no ha sido editado');
    })
  }

  const [idDelete, setIdDelete] = useState<number>(0);
  const handleDelete = (id: number) => {
    setIdDelete(id);
    setOpenDialog(true);
  }

  const handleConfirmDelete = ()  => {
    axiosClient().delete(`/usuarios/${idDelete}`).then((response) => {
      console.log(response);
      toast.success('El usuario ha sido eliminado correctamente');
      cleanFilters();
      
    }).catch((err) => {
      console.log(err);
      toast.error('El usuario no puede ser eliminado, tiene roles asignados');
    })
  }

  const loadRecharge = async(value: number) => {
    setPage(value);
    setLoading2(true);
    await axiosClient().get(`/usuarios/listar_usuarios_con_filtro`,{
      params: {
        porPagina: byPage,
        buscador: searchWord,
        pagina: value,
      }
    }).then((response) => {
      const data = response.data;
      console.log(data);
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
        newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        if(newObject['codigoPUCP'] === '' || newObject['codigoPUCP'] === null || newObject['codigoPUCP'] === undefined){
          newObject['codigoPUCP'] = '-';
        }
        return newObject;
      }));
      setTotal(data.totalPaginas);
      setLoading2(false);
    }).catch((err) => {
      console.log(err);
      setLoading2(false);
    })
  }

  const handleChangeByPage = (by: number) => {
    setByPage(by);
    setPage(1);
  }

  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  
  return (
    <>
    <TabLayout title={"Usuarios"} buttons={arrayButtons}>
      <div>
        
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
              label="Buscar Usuario"
              variant="outlined"
              size="small"
              value={searchWord}
              onChange={(e) => setSearchWord(e.target.value)}
              sx={{
                width: '100%',
              }}
            />
          </div>
          
          <div style={{ 
            display: 'flex',
            flex: '10%',
            alignItems: 'center',
            justifyContent: 'center',
            paddingRight: '15px',
            }}>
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
        </div>

        <div>
        {!loading ?
          <Box>
            <TableComponent 
              items={items}
              columns={columns}
              handleSelectObject={handleSelectObject}
              handleDelete={handleDelete}
              idName={idName}
              deleteButton={true}
              disableDeleteMessage={'Hay registros asociados a este usuario, no es posible eliminarlo'}
              dataLoading={loading2}
            /> 
            {!loading2 ?
            <div>
              <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Pagination
                  count={total}
                  page={page}
                  onChange={(e: any, value: number) => { loadRecharge(value) }}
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
          name={'Usuario'}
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
                ¿Está seguro que desea eliminar el usuario?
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
        </div>
      </div>
    </ TabLayout>
    </>
  )
}