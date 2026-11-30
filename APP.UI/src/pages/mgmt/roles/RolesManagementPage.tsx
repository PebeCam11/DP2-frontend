import { TabLayout } from "../../TabLayout";
import { useNavigate} from 'react-router-dom';
import { Box, Button, TextField, CircularProgress, Select, Link, Pagination, useMediaQuery } from "@mui/material";
import { useState, useEffect } from "react";
import { Search } from "react-bootstrap-icons";
import { TableComponent } from "../../TableComponent";
import { PanelComponent } from "../../PanelComponent";
import { FieldType, IColumn, IField, PanelType, Role } from "../../../types";
import { axiosClient } from "../../../services/axiosClient";
import { ElementsByPageComponent } from "../../ElementsByPageComponent";
import { useDispatch, useSelector } from 'react-redux'
import { InterfaceData,changeLoading } from "../../../context/slices/interfaceSlice";
import { toast } from "react-toastify";
interface Rol{
  id_rol: number;
  codigo: string;
  nombre: string;
}

export const RolesManagementPage = () => {
  const [rolesCheckBox, setRolesCheckBox] = useState<string[]>([]);
  const fields: IField[] = [
    {
      id: true,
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
      minWidth: 100,
      form: false ,
      label: 'Código',
      type: FieldType.Text,
      required: false,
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
      name: 'correo',
      headerName: 'Correo electrónico',
      show: false,
      minWidth: 200,
      form: true,
      label: 'Correo electrónico',
      type: FieldType.Text,
      required: false,
      disabled: true,
    },
    {
      id: false,
      name: 'roles_lista',
      headerName: 'Roles',
      show: true,
      minWidth: 400,
      form: true,
      label: 'Roles',
      type: FieldType.Checkbox,
      required: false,
      checkboxOptions: rolesCheckBox,
      showPhone: true,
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
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [roles, setRoles] = useState<Rol[]>([]);

  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate('/conf-roles/import');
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
          Importar por rol
        </Button>
        
      )
    }
  ]
  const [flag, setFlag] = useState<boolean>(false);
  //Tabla
  const [ openPanel, setOpenPanel ] = useState<boolean>(false);
  const [ selected, setSelected ] = useState<any>();
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ items, setItems ] = useState<any[]>([]);
  const [ columns, setColumns ] = useState<IColumn[]>(generateColumns(fields));
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ loading2, setLoading2 ] = useState<boolean>(false);
  const [ byPage, setByPage ] = useState<number>(5);
  const idName = "id";

  const getData = async() => {
    await axiosClient().get('/usuarios/listar_usuarios_con_roles/?buscador=&porPagina='+byPage+'&pagina=1&rolfiltro='+'').then((response) => {
      const data = response.data;
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
          newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        newObject['roles_lista'] = [];
        item['roles'].map((it: any) => {
          newObject['roles_lista'].push(it.nombre);
        })
        return newObject;
      }));
      dispatch(changeLoading({ loading: false }));
      setTotal(data.totalPaginas);
      axiosClient().get(`/roles/`).then((response) => {
        setRoles(response.data);
        setFlag(true);

      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      })
    
    })
    setLoading(false);
  }

  useEffect(() => {
    setRoles(roles.filter((rol) => rol.nombre !== 'Administrador' && rol.nombre !== 'Asistente'));
    const roleNames = roles.map((rol) => rol.nombre);
    // Filtrar el nombre 'Administrador'
    const filteredRoles = roleNames.filter((nombre) => nombre === 'Supervisor' || nombre === 'Alumno');
    // Actualizar el estado de rolesCheckBox
    setRolesCheckBox(filteredRoles); 
    console.log('Items:');
    console.log(items);
    console.log('Roles:');
    console.log(rolesCheckBox);
  }, [flag])

  const [searchWord, setSearchWord] = useState<string>('');
  const [selectedRol, setSelectedRol] = useState<string>('');
  
  const cleanFilters = () => {
    setRoles(roles.filter((rol) => rol.nombre !== 'Administrador'));
    setSearchWord('');
    setSelectedRol('SELECCIONA UN ROL');
    setLoading2(true);
    loadRegisters();
  }

  useEffect(() => {
    getData();
  }, [])

  useEffect(() => {
    if (!loading) {
      setLoading2(true);
      loadRegisters();
    }
  }, [byPage])

  const loadRegisters = () => {
    setPage(1);
    axiosClient().get('/usuarios/listar_usuarios_con_roles/?buscador=&porPagina='+byPage+'&pagina=1&rolfiltro='+'').then((response) => {
      const data = response.data;
      console.log(data);
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
          newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        newObject['roles_lista'] = [];
        item.roles.map((item: any) => {
          newObject['roles_lista'].push(item.nombre);
        })
        return newObject;
      }));
      setLoading2(false);
      setTotal(data.totalPaginas);
    }).catch((err) => {
      console.log(err);
    })
  }

  const loadSearch = async() => {
    setLoading2(true);
    console.log(selectedRol);
    await axiosClient().get('/usuarios/listar_usuarios_con_roles/?buscador='+searchWord+'&porPagina='+byPage+'&pagina=1&rolfiltro='+selectedRol).then((response) => {
      const data = response.data;
      console.log(data);
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
        newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        newObject['roles_lista'] = [];
        item.roles.map((it: any) => {
          newObject['roles_lista'].push(it.nombre);
        })
        return newObject;
      }));
      console.log(items);
      setLoading2(false);
      setTotal(data.totalPaginas);
    }).catch((err) => {
      console.log(err);
    })
  }

  const loadRecharge = async(value:number) => {
    setPage(value);
    setLoading2(true);
    console.log(selectedRol);
    await axiosClient().get('/usuarios/listar_usuarios_con_roles/?buscador='+searchWord+'&porPagina='+byPage+'&pagina='+value+'&rolfiltro='+selectedRol).then((response) => {
      const data = response.data;
      console.log(data);
      setItems(data.results.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
        newObject[field.name] = item[field.name];
        })
        newObject['nombre_apellidos'] = item['nombre'] + ' ' + item['apellido_p'] + ' ' + item['apellido_m'];
        newObject['roles_lista'] = [];
        item.roles.map((item: any) => {
          newObject['roles_lista'].push(item.nombre);
        })
        return newObject;
      }));
      console.log(items);
      setLoading2(false);
      setTotal(data.totalPaginas);
    }).catch((err) => {
      console.log(err);
    })
  }

  const handlePanel = (open: boolean) => {
    setOpenPanel(open);
  } 
  
  const handleDeselect = () => {
    setSelected(undefined);
  }

  const handleSelectObject = (object: any) => {
    object['roles_id'] = roles;
    setSelected(object);
    setOpenPanel(true);
  }

  const handleCreate = (object: any) => {
    console.log(object);
    // CREATE SERVICE
  }
  
  const handleEdit = (object: any) => {
    setLoading2(true);
    axiosClient().post('/rolusuarios/asignar_roles_usuarios/', {
      id_usuario: object.id_usuario,
      roles: object.roles,
    }).then((response) => {
      console.log(response);
      toast.success('Se editaron los roles correctamente');
      loadRegisters();
    }).catch((err) => {
      setLoading2(false);
      toast.success('No se pudo editar los roles correctamente');
      console.log(err);
    } )
  }

  const handleDelete = (id: number) => {
    console.log(id);
    // DELETE SERVICE
  }

  const handleChangeByPage = (by: number) => {
    setByPage(by);
    setPage(1);
  }
  const isPhoneSize = useMediaQuery('(max-width:800px)');
  const [ collapsed, setCollapsed ] = useState<boolean>(isPhoneSize ? false : true);
  useEffect(() => {
    if (isPhoneSize)
      setCollapsed(false);
    else
      setCollapsed(true);
  }, [isPhoneSize])
  return (
    <>
    <TabLayout title={"Roles"} buttons={arrayButtons}>
      <div>
        { collapsed ?
          <div
            style={{
              display: 'flex',
              width: '100%',

            }}
          >
            <div 
            style={{
              display: 'flex',flex: '60%',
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
            <div 
            style={{
              display: 'flex',flex: '25%',
              alignItems: 'center',
              justifyContent: 'center',
              }}>
              <Select 
                native
                sx={{
                  width: '100%',
                  height: '68%',
                }}
                value={selectedRol}
                onChange={(e) => setSelectedRol(e.target.value)}
              >
                <option value='SELECCIONA UN ROL'>Selecciona un rol</option>
                {
                  roles.map((rol, index) => (
                    <option key={index} value={rol.codigo} >{rol.nombre}</option>
                  ))
                }
              </Select>
            </div>
            <div style={{ 
              display: 'flex',
              flex: '10%',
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
                onClick={() => loadSearch()}
              >
                <Search size={'20px'}/>
              </Button>
            </div>
          </div> :
          <div>
            <div
            style={{
              display: 'flex',
              width: '100%',

            }}
          >
            <div 
            style={{
              display: 'flex',flex: '60%',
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
            <div 
            style={{
              display: 'flex',flex: '40%',
              alignItems: 'center',
              justifyContent: 'center',
              }}>
              <Select 
                native
                sx={{
                  width: '100%',
                  height: '68%',
                }}
                value={selectedRol}
                onChange={(e) => setSelectedRol(e.target.value)}
              >
                <option value='SELECCIONA UN ROL'>Selecciona un rol</option>
                {
                  roles.map((rol, index) => (
                    <option key={index} value={rol.codigo} >{rol.nombre}</option>
                  ))
                }
              </Select>
            </div>
            
            </div>
            <div style={{
              display: 'flex',
              width: '100%',

            }}>
            <div style={{ 
              display: 'flex',
              flex: '60%',
              alignItems: 'center',
              justifyContent: 'center'}}>
              <Link 
              component="button"
              variant="body2"
              onClick={() => {cleanFilters()}}>
                Limpiar
              </Link>
            </div>
            <div style={{ display: 'flex',flex: '40%',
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
                onClick={() => loadSearch()}
              >
                <Search size={'20px'}/>
              </Button>
            </div>
            </div>
          </div>
        }

        <div>
        {!loading ?
          <Box>
            <TableComponent 
              items={items}
              columns={columns}
              handleSelectObject={handleSelectObject}
              handleDelete={handleDelete}
              idName={idName}
              deleteButton={false}
              dataLoading={loading2}
              disableDeleteMessage="No se puede eliminar un usuario con roles asignados"
            /> 
            {!loading2 ?
            <div>
            <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: '20px' }}>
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
          type={PanelType.edit}
          genre={'O'}
          name={selected ? selected.nombre_apellidos : ''}
        />
        </div>
      </div>
    </ TabLayout>
    </>
  )
}