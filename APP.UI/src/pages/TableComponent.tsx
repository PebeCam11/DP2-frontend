import React, { useEffect, useState } from 'react';
import { Button, CircularProgress, IconButton, Pagination, Paper, Tooltip, Typography, useMediaQuery } from '@mui/material';
import { IColumn } from '../types';
import { Box } from '@mui/material';
import { FaPen, FaTrash } from 'react-icons/fa';
import colorConfigs from '../configs/colorConfigs';
import { useSelector } from 'react-redux';

interface ITableComponent {
  items: any[];
  columns: IColumn[];
  handleSelectObject: (object: any) => void;
  handleDelete: (id: number) => void;
  idName: string;
  deleteButton?: boolean;
  disableDeleteMessage?: string;
  dataLoading?: boolean;
}

export const TableComponent = (props: ITableComponent) => {
  const [ items, setItems ] = useState<any[]>(props.items);
  const [ columns, setColumns ] = useState<any[]>(props.columns);

  const isPhoneSize = useMediaQuery('(max-width:600px)');

  useEffect(() => {
    setItems(props.items);
    setColumns(props.columns);
  }, [props.items, props.columns])
  
  return (
    <Box>
      <Box sx={{ display: 'flex', width: 'calc(100% - 70px)' }}>
        {columns.map((column: IColumn, colIndex: number) => (
          <Box 
            key={colIndex}
            sx={{
              width: column.minWidth,
              p: 2,
              display: isPhoneSize ? (column.showPhone ? 'block' : 'none') : 'block'
            }}
          >
            <Typography sx={{ fontWeight: 600, color: colorConfigs.primary }}>{ column.headerName }</Typography>
          </Box>
        ))}
      </Box>
        {props.dataLoading && 
          <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress /> </Box>
        }
        {items.length == 0 && !props.dataLoading &&
          <Paper
            sx={{
              display: 'flex',
              width: '100%',
              minWidth: 100,
              mb: 1.5,
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              p: 2
            }}
          >
            <Typography sx={{ fontWeight: 600, color: colorConfigs.primary }}>{ 'No se encontraron registros' }</Typography>
          </Paper>
        }
      {!props.dataLoading && items.map((item: any, index: number) => (
        <Paper 
          key={index}
          sx={{
            display: 'flex',
            width: '100%',
            mb: 1.5,
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Box sx={{ display: 'flex', width: 'calc(100% - 70px)' }}>
            {columns.map((column: IColumn, colIndex: number) => (
              <Box
                key={colIndex}
                sx={{
                  width: column.minWidth,
                  p: 2,
                  overflowWrap: 'break-word',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: isPhoneSize ? (column.showPhone ? 'block' : 'none') : 'block',
                }}
              >
                {column.field !== 'roles_lista' ? (
                  <div>
                    {item[column.field] === '-' ? 
                    <Typography>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{item[column.field]}</Typography>
                    : <Typography>{item[column.field]}</Typography>}
                  </div>
                ) : (
                  <div>
                    {item['roles_lista'].map((it: string, index: number) => (
                      <Button
                        key={index}
                        style={{
                          border: it === 'Alumno' ? '1px solid red' 
                          : it === 'Supervisor' ? '1px solid blue' 
                          : it === 'Usuario FCI' ? '1px solid yellow' 
                          : it === 'Coordinador' ? '1px solid green'
                          : it === 'Asistente' ? '1px solid orange'
                          : '1px solid black',
                          pointerEvents: 'none', 
                          cursor: 'not-allowed', 
                          height: '22px',
                          marginLeft: index === 0 ? '0px' : '5px',
                          color: it === 'Alumno' ? 'red' 
                          : it === 'Supervisor' ? 'blue' 
                          : it === 'Usuario FCI' ? 'yellow' 
                          : it === 'Coordinador' ? 'green'
                          : it === 'Asistente' ? 'orange'
                          : 'black',
                        }}
                      >
                        {it}
                      </Button>
                    ))}
                  </div>
                )}
              </Box>
            ))}
          </Box>

          <Box sx={{ display: 'flex', mr: 2, width: '70px' }}>
            <IconButton sx={{ color: colorConfigs.primary, fontSize: 15 }} onClick={() => props.handleSelectObject({ ...item })}>
              <FaPen />
            </IconButton>
          {props.deleteButton ?
            item['borrable'] ?
              (<IconButton sx={{ color: 'red', fontSize: 15 }} onClick={() => props.handleDelete(item[props.idName])}>
                <FaTrash />
              </IconButton>) :
              (<Tooltip title={props.disableDeleteMessage ?? ''}>
                <IconButton sx={{ color: 'gray', fontSize: 15 }}>
                  <FaTrash />
                </IconButton>
              </Tooltip>)
            : null}
          </Box>
        </Paper>
      ))}
    </Box>
  );
};
