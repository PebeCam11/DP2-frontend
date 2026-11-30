import React from 'react'
import { IBreadLink, IField, IPage, PanelType } from '../types';
import { useState, useEffect, useMemo } from 'react';
import { GridRowParams, GridActionsCellItem, DataGrid } from '@mui/x-data-grid';
import { FaPen, FaTrash } from 'react-icons/fa';
import { BreadComponent } from '../components/BreadComponent';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { ObjectForm } from '../components/ObjectForm';
import { ToastContainer, toast } from 'react-toastify';
import { panelStyles } from '../styles/panelStyles';

interface IObjectPage {
  page: IPage;
}

interface GridColDef {
  field: string;
  headerName: string;
  minWidth: number;
  type?: string;
  renderCell?: any;
  valueGetter?: any;
  getActions?: any;
}

export const ObjectPage = <T,>({ page }: IObjectPage) => {
  
const [name, setName] = useState<string>(page.name);
  const [links, setLinks] = useState<IBreadLink[]>(page.links);
  const [fields, setFields] = useState<IField[]>(page.fields); 
  const [openPanel, setOpenPanel] = useState(false);
  const [selected, setSelected] = useState<T|undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [objects, setObjects] = useState<T[]>([]);
  useEffect(() => {
    setName(page.name);
    setLinks(page.links);
    setFields(page.fields);
    setLoading(true);
    loadRegisters();
  }, [page])

  const loadRegisters = async() => {
    await page.services.get().then((response) => {
      setObjects(response.data[page.name.toLowerCase()].map((item: any) => {
        let newObject: any = {};
        page.fields.forEach((field: IField) => {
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

  const actionsColumn: GridColDef = {
    field: 'actions',
    headerName: '',
    type: 'actions',
    minWidth: 50,
    getActions: (params: GridRowParams) => [
      <GridActionsCellItem icon={<FaPen/>} label="Editar" onClick={(e) => handleEdit(e, params)} />,
      <GridActionsCellItem icon={<FaTrash/>} label="Eliminar" onClick={(e) => handleDelete(e, params)} />,
    ]
  }

  const generateColumns = (field: IField[]) => {
    let columns: GridColDef[] = [];
    field.map((obj) => {
      if (obj.show)
        columns = [ ...columns, { field: obj.name, headerName: obj.headerName, minWidth: obj.minWidth } ];
    })
    columns = [ ...columns, actionsColumn ];
    return columns;
  }

  const columns: GridColDef[] = useMemo(
    () => generateColumns(page.fields),
    [page.fields]
  );

  const handleEdit = (e: any, { row }: any) => {
    setSelected(row);
    setOpenPanel(true);
  }

  const handleDelete = async(e: any, { row }: any) => {
    if (!page.services.delete) return;
    setLoading(true);
    await page.services.delete(row.id).then((response) => {
      loadRegisters();
      toast.success(`Registro eliminado exitosamente`);
    }).catch((err) => {
      console.log(err);
      setLoading(false);
      toast.error(`Sucedió un error, intente de nuevo`);
    })
  }

  const handleDeselect = () => {
    setSelected(undefined);
    setOpenPanel(false);
  }

  const handlePanel = (open: boolean) => {
    setOpenPanel(open);
  }

  return (
    <>
      {!loading ? <>
        <BreadComponent links={links} />
        <Box sx={{ padding: '30px', paddingTop: '10px' }}>

          <Box sx={{ marginBottom: '20px'}}>
            <Typography variant={'h6'}>{ name }</Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, marginBottom: '20px' }}>
            <Button variant='contained' color='primary' onClick={() => { setOpenPanel(true) }}>
              Nuevo
            </Button>
            <Button variant='outlined' color='primary'>
              Filtrar
            </Button>
          </Box>

          <DataGrid
            columns={columns}
            rows={objects as any[]}
            rowHeight={40}
            columnHeaderHeight={40}
          />

        </Box>
        <Box
          sx={{ ...panelStyles.panel, ...(openPanel && panelStyles.panelOpen) }}
          display="flex"
          flexDirection="column"
        >
          <ObjectForm<T>
            object={selected}
            type={selected ? PanelType.edit : PanelType.create}
            fields={fields} 
            loadRegisters={loadRegisters}
            handlePanel={handlePanel}
            handleDeselect={handleDeselect}
            services={page.services}
            name={page.name.substr(0, page.name.length-1)}
            genre={page.genre}
          />
        </Box>
        {openPanel && <Box sx={panelStyles.overlay} onClick={() => { handleDeselect(); }}/>}
      </> : <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>}
      <ToastContainer/>
    </>
  )
}