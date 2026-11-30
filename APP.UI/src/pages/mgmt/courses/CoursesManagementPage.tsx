import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../../types";
import { Box, Button, ButtonGroup, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,Link, Pagination, TextField, Typography,  useMediaQuery} from "@mui/material";
import { TabLayout } from "../../TabLayout";
import { axiosClient } from "../../../services/axiosClient";
import {toast} from 'react-toastify';
import { InterfaceData,changeLoading } from "../../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { FaBrush, FaSearch } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { Search } from "react-bootstrap-icons";
import { TableComponent } from "../../TableComponent";
import { PanelComponent } from "../../PanelComponent";
import { ElementsByPageComponent } from "../../ElementsByPageComponent";
import { useSelector } from "react-redux";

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
    name: 'id_curso',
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
    helperText: 'Ejemplo: INF391, INF392',
    showPhone: true
  },
  {
    id: false,
    name: 'nombre',
    headerName: 'NombreCurso',
    show: true,
    minWidth: 100,
    form: true,
    label: 'Nombre',
    type: FieldType.Text,
    required: true,
    showPhone: true
  },
  {
    id: false,
    name: 'descripcion',
    headerName: 'Descripción',
    show: false,
    minWidth: 300,
    form: true,
    label: 'Descripción',
    type: FieldType.Text,
    required: true
  },
]

export const CoursesManagementPage = () => {
  const [openPanel, setOpenPanel] = useState<boolean>(false);
  const [selected, setSelected] = useState<any>();
  const [page, setPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(1);
  const [byPage, setByPage] = useState<number>(5);
  const [items, setItems] = useState<any[]>([]);
  const [columns, setColumns] = useState<IColumn[]>(generateColumns(fields));
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [idDelete, setIdDelete] = useState<number>(0);
  const [codigoNombre, setCodigoNombre] = useState<string>('');
  
  const [ dataLoadingAfterAction, setDataLoadingAfterAction ] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const interfaceData: InterfaceData = useSelector((state: any) => state.interface);
  const isPhoneSize = useMediaQuery('(max-width:600px)');
  const idName = "id_curso";
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(()=>{
    loadCourses();
  },[])

  useEffect(() => {
    if (!dataLoadingAfterAction) {
      setItems([]);
      setDataLoadingAfterAction(true);
      loadCourses();
    }
  }, [page, byPage])

  const loadCourses = (cleaning: boolean = false) => {
    setDataLoadingAfterAction(true);
    let params = !cleaning
    ? { pagina: page , porPagina: byPage, buscador: codigoNombre}
    : { pagina: page, porPagina: byPage, buscador: ""}
    axiosClient().get('cursos/listar_cursos/',
    {params: params}).then((response)=>{
      if(response.data.results){
        console.log("response", response.data.results);
        setItems(response.data.results.map((item:any)=>{
          let newObject: any = {};
            newObject['id_curso'] = item['id_curso'];
            newObject['nombre'] =  item['nombre'];
            newObject['descripcion'] = item['descripcion'];
            newObject['codigo'] = item['codigo'];
            newObject['especialidad'] = item['especialidad'];
            newObject['borrable'] = item['borrable'];
            return newObject;
        }));
        setTotal(response.data.totalPaginas);
      }
      setLoading(false);
      setDataLoadingAfterAction(false);
    }).catch((error)=>{
      console.log(error);
      setLoading(false);
      setDataLoadingAfterAction(false);
    })
  }

  const handlePanel = (open: boolean) =>{
    setOpenPanel(open);
  }

  const handleDeselect = () =>{
    setSelected(undefined);
  }

  const handleSelectObject = (object: any) =>{
    setSelected(object);
    setOpenPanel(true);
  }

  const handleChangeByPage = (by: number) =>{
    setByPage(by);
    setPage(1);
  }

  const handleCreate = (object: any) =>{
    
    dispatch(changeLoading({ loading: true }));
    setItems([]);
    axiosClient().post("/cursos/", object).then((response)=>{
      toast.success("El se curso se creó correctamente");
      loadCourses();
      dispatch(changeLoading({ loading: false }));
      
    }).catch((error)=>{
      toast.error("Hubo un error al intentar crear el curso");
      console.log(error);
    }).finally(()=>{
      loadCourses();
    })
  }

  const handleEdit = (object: any)=>{
    setDataLoadingAfterAction(true);
    setItems([]);
    axiosClient().patch(`cursos/${object['id_curso']}/`, object).then((response)=>{
      toast.success("El se curso se editó correctamente");
    }).catch((error)=>{
      toast.error("Hubo un error al intentar editar el curso");
      console.log(error);
    }).finally(()=>{
      loadCourses();
    })
  }

  const handleDelete = (id:number)=>{
    setOpenDialog(true);
    setIdDelete(id);
  }

  const handleConfirmDelete = ()=>{
    setDataLoadingAfterAction(true);
    setItems([]);
    axiosClient().delete(`cursos/${idDelete}/`).then((response) => {
      toast.success('El curso se eliminó correctamente');
      loadCourses();
    }).catch((error) => {
      toast.error('Hubo un error al intentar eliminar el curso');
      console.log(error);
    }).finally(() => {
      loadCourses();
    })
  }
  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(`/conf-cursos/assign`);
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
          Asignar cursos al semestre actual
        </Button>
      )
    },
    () => {
      const handleClick2=()=>{
        setOpenPanel(true);
      }
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: 'capitalize'
          }}
          onClick={()=> handleClick2()}
        >
          Nuevo Curso
        </Button>
      )
    }
  ]

  
  return (
    <TabLayout title={ 'Cursos' } buttons={ arrayButtons }>
      <Box>
        <Box sx={{ display: 'flex', flexDirection: isPhoneSize ? 'column' : 'row', mb: 2, gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, width: isPhoneSize ? '100%' : '80%', marginRight: '20px' }}>
            <TextField
              onChange={(e: any) => setCodigoNombre(e.target?.value)}
              variant="outlined"
              color="primary"
              fullWidth
              size="small"
              value={codigoNombre}
              label={'Buscar curso'}
            />
          </Box>
          
          <Box sx={{ display: 'flex',flex: '10%', gap: 2, height: 30, justifyContent: 'center', alignItems: 'center' }}>
            <Link 
              component="button"
              variant="body2"
              sx={{ width: "100%", display: "flex", flex: '10%',justifyContent: "center", textTransform: "capitalize", px: 2 }}
              onClick={() => { setItems([]); setCodigoNombre(''); setDataLoadingAfterAction(true); loadCourses(true); }}
            >
              Limpiar
            </Link>
            </Box>
            <Box style={{ display: 'flex',flex: '5%',
          alignItems: 'center',
          justifyContent: 'center',
         }}>
            <Button
              variant="contained"
              sx={{ width: "100%", display: "flex", justifyContent: "center", textTransform: "capitalize", px: 2 }}
              onClick={() => { setItems([]); setDataLoadingAfterAction(true); loadCourses(); }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Search size={'20px'}/>
              </Box>
            </Button>      
          </Box>
        </Box>

        {!loading ? 
            <Box>
              <TableComponent 
                items={items}
                columns={columns}
                handleSelectObject={handleSelectObject}
                handleDelete={handleDelete}
                idName={idName}
                deleteButton={true}
                disableDeleteMessage={'Hay registros asociados a este curso, no es posible eliminarlo'}
                dataLoading={dataLoadingAfterAction}
              />
              
              {!dataLoadingAfterAction ?
                <div>
                  <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Pagination
                      count={total}
                      page={page}
                      onChange={(e: any, value: number) => { if (!interfaceData.loading) setPage(value) }}
                    />
                  </Box>
                </div>: null
              }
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
          type={selected? PanelType.edit: PanelType.create}
          genre={'M'}
          name={'curso'}
        />
        {
          openDialog && 
          <Dialog open={openDialog} onClose={()=>setOpenDialog(false)}>
            <DialogTitle>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Confirmación
              </Typography>
            </DialogTitle>

            <DialogContent>
              <Typography>
                ¿Está seguro que desea eliminar el curso?
              </Typography>
            </DialogContent>

            <DialogActions>
              <Button
                variant="outlined"
                color="primary"
                sx={{
                  textTransform: 'capitalize'
                }}
                onClick={()=>setOpenDialog(false)}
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