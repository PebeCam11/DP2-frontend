import { useEffect, useState } from "react";
import { FieldType, IColumn, IField } from "../../types";
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Pagination, TextField, Typography } from "@mui/material";
import { TabLayout } from "../TabLayout";
import { TableComponent } from "../TableComponent";
import { axiosClient } from "../../services/axiosClient";
import {toast} from 'react-toastify';
import { ElementsByPageComponent } from "../ElementsByPageComponent";
import {Link} from "@mui/material";
import { Search } from "react-bootstrap-icons";
import {Select} from "@mui/material";
import { useNavigate } from "react-router-dom";
import {FormControl, InputLabel, MenuItem} from "@mui/material";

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
    name: 'tema',
    headerName: 'Tema',
    show: true,
    minWidth: 200,
    form: false,
    label: 'Tema',
    type: FieldType.Text,
    required: true,
    helperText: 'Ejemplo: FCI',
    showPhone: true
  },
  {
    id: false,
    name: 'titulo',
    headerName: 'Título',
    show: true,
    minWidth: 300,
    form: false,
    label: 'Título',
    type: FieldType.Text,
    required: true,
    showPhone: true

  }
]

interface publication {
  id_publicacion: number,
  tema: string,
  titulo: string
}

export const PublicationsManagementPage = () => {
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ byPage, setByPage ] = useState<number>(5);
  const [ items, setItems ] = useState([]);
  const [ columns, setColumns ] = useState<IColumn[]>();
  const [ loading, setLoading ] = useState<boolean>(true);
  const [ codigoNombre, setCodigoNombre ] = useState<string>('');
  const [ openDialog, setOpenDialog ] = useState<boolean>(false);
  const [ idDelete, setIdDelete ] = useState<number>(0);
  const [ loading2, setLoading2 ] = useState<boolean>(false);
  const [ profile, setProfile ] = useState<string>('');
  const navigate = useNavigate();

  const idName = "id_publicacion";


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
    axiosClient().get('/publicaciones/listar_publicaciones', 
    {params: { pagina: page, porPagina: byPage, buscador: codigoNombre, perfil_filtro: profile }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: publication) => {
          const newObject = {
            id_publicacion: -1,
            tema: '',
            titulo: '',
            borrable: true
          };
          newObject['id_publicacion'] = item['id_publicacion'];
          newObject['tema'] = item['tema'];
          newObject['titulo'] = item['titulo'];
          newObject['borrable'] = true;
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
    axiosClient().get('/publicaciones/listar_publicaciones', 
    {params: { pagina: page, porPagina: byPage, buscador: '', perfil_filtro: '' }}).then((response) => {
      if (response.data.results) {
        setItems(response.data.results.map((item: publication) => {
          const newObject = {
            id_publicacion: -1,
            tema: '',
            titulo: '',
            borrable: true
          };
          newObject['id_publicacion'] = item['id_publicacion'];
          newObject['tema'] = item['tema'];
          newObject['titulo'] = item['titulo'];
          newObject['borrable'] = true;
          return newObject;
        }));
        setTotal(response.data.totalPaginas);
        console.log(response.data.results)
      }
      setLoading(false);
    }).catch((err) => {
      console.log(err);
      setLoading(false);
    })
  }

  const handleChangeByPage = (by: number) => {
    setByPage(by);
  }
  

  const handleDelete = (id: number) => {
    setOpenDialog(true);
    setIdDelete(id);
  }

  const handleConfirmDelete = () => {
    setLoading2(true);
    axiosClient().delete(`/publicaciones/${idDelete}/`).then(() => {
      toast.success('La publicación se eliminó correctamente');
      if(items.length === 1 && page !== 1) setPage(page - 1)
      else loadRegisters();
    }).catch((err) => {
      toast.error('Hubo un error al intentar eliminar la publicación');
      console.log(err);
    }).finally(() => {
    })
  }

  const arrayButtons = [
    () => {
      const handleClick = () => {
        // handleCreate();
        navigate('/conf-publicaciones/create')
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
          Nueva publicación
        </Button>
      )
    }
  ]

  return (
    <>

      <TabLayout title={ 'Publicaciones' } buttons={ arrayButtons }>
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
              // justifyContent: 'center',
              marginRight: '20px',
              }}>
              <TextField
                label="Buscar publicación"
                variant="outlined"
                size="small"
                value={codigoNombre}
                onChange={(e) => setCodigoNombre(e.target?.value)}
                sx={{
                  width: '70%',
                }}
              />
              <FormControl sx={{ marginLeft:'2%', width:'28%' }} size="small">
                <InputLabel>Perfiles</InputLabel>
                <Select
                  value={profile}  
                  onChange={(e)=>{setProfile(e.target.value)}}
                  label=""
                  sx={{  textAlign:"left", fontWeight:"500"}}
                >
                  <MenuItem value='ALUMNO'>
                    Alumno
                  </MenuItem>
                  <MenuItem value='SUPERVISOR'>
                    Supervisor
                  </MenuItem>
                </Select>
              </FormControl>
            </div>
            
            <div style={{ 
              display: 'flex',
              flex: '10%',
              alignItems: 'center',
              justifyContent: 'center'}}>
              <Link 
              component="button"
              variant="body2"
              onClick={() => {setCodigoNombre(''); setProfile('');cleanRegisters();}}>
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
                handleSelectObject={(item)=>{navigate(`/conf-publicaciones/${item.id_publicacion}/edit`)}}
                handleDelete={handleDelete}
                idName={idName}
                deleteButton={true}
                // disableDeleteMessage={'Hay registros asociados a esta facultad, no es posible eliminarla'}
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
                  ¿Está seguro que desea eliminar la publicación?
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