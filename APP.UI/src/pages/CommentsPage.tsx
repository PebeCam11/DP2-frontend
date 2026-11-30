import { useEffect, useState } from "react"
import { PanelComponent } from "./PanelComponent";
import { FieldType, IColumn, IField, PanelType } from "../types";
import axios from "axios";
import { Box, Button, CircularProgress, Pagination } from "@mui/material";
import { TabLayout } from "./TabLayout";
import { TableComponent } from "./TableComponent";

const fields: IField[] = [
  {
    id: true,
    name: 'id',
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
    name: 'body',
    headerName: 'Body',
    show: true,
    minWidth: 300,
    form: true,
    label: 'Body',
    type: FieldType.Multiline,
    required: true
  },
  {
    id: false,
    name: 'postId',
    headerName: 'Post Id',
    show: true,
    minWidth: 100,
    form: true,
    label: 'Post',
    type: FieldType.Checkbox,
    required: true,

    optionsConfig : {
      optionsId: 'id',
      getOptions: () => {
          return axios.get(`https://dummyjson.com/posts`)
      },
      optionsName: 'posts',
      optionsText: 'Roles'
    }
  }
]

const generateColumns = (fields: IField[]) => {
  let columns: IColumn[] = [];
  fields.map((obj) => {
    if (obj.show)
      columns = [ ...columns, { field: obj.name, headerName: obj.headerName, minWidth: obj.minWidth } ];
  })
  return columns;
}

export const CommentsPage = () => {
  const [ openPanel, setOpenPanel ] = useState<boolean>(false);
  const [ selected, setSelected ] = useState<any>();
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ items, setItems ] = useState<any[]>([]);
  const [ columns, setColumns ] = useState<IColumn[]>(generateColumns(fields));
  const [ loading, setLoading ] = useState<boolean>(true);

  const idName = "id";

  useEffect(() => {
    loadRegisters();
  }, [])

  const loadRegisters = async() => {
    await axios.get(`https://dummyjson.com/comments`).then((response) => {
      setItems(response.data.comments.map((item: any) => {
        let newObject: any = {};
        fields.forEach((field: IField) => {
          newObject[field.name] = item[field.name];
        })
        return newObject;
      }));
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

  const handleSelectObject = (object: any) => {
    setSelected(object);
    setOpenPanel(true);
  }

  const handleCreate = (object: any) => {
    console.log(object);
    // CREATE SERVICE
  }
  
  const handleEdit = (object: any) => {
    console.log(object);
    // EDIT SERVICE
  }

  const handleDelete = (id: number) => {
    console.log(id);
    // DELETE SERVICE
  }

  const arrayButtons = [
    () => {
      const handleClick = () => {
        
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
          Nuevo comentario
        </Button>
      )
    }
  ]

  return (
    <TabLayout title={ 'Comentarios' } buttons={ arrayButtons }>
      <Box>
        <Box>
          {/* FILTROS */}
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
            /> 
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: '20px' }}>
              <Pagination
                count={total}
                page={page}
                onChange={(e: any, value: number) => setPage(value)}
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
          genre={'M'}
          name={'comentario'}
        />
      </Box>
    </TabLayout>
  )
}