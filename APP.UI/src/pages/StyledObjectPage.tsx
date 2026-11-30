import React from 'react'
import { IBreadLink, IStyledField, IStyledPage } from '../types';
import { useState, useEffect, useMemo } from 'react';
import { BreadComponent } from '../components/BreadComponent';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import Select from 'react-select'

interface IStyledObjectPage {
  page: IStyledPage;
}

export const StyledObjectPage = <T,>({ page }: IStyledObjectPage) => {
  const [name, setName] = useState<string>(page.name);
  const [links, setLinks] = useState<IBreadLink[]>(page.links);
  const [fields, setFields] = useState<IStyledField[]>(page.fields);
  const [collapsedItems, setCollapsedItems] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [objects, setObjects] = useState<T[]>([]);
  const [filterOptions, setFilterOptions] = useState<{ label: string; value: string}[]|undefined>(undefined);
  const [selectedFilterOption, setSelectedFilterOption] = useState<{ label: string; value: string }|undefined>(undefined)
  const [hoveredItem, setHoveredItem] = useState<number>(0);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setName(page.name);
    setLinks(page.links);
    setFields(page.fields);
    setLoading(true);
    loadRegisters();
  }, [page])

  useEffect(() => {
    loadFilteredRegisters();
  }, [selectedFilterOption])

  const loadRegisters = async() => {
    await page.services.get().then((response) => {
      setObjects(response.data[page.name.toLowerCase()].map((item: any) => {
        let newObject: any = {};
        page.fields.forEach((field: IStyledField) => {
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

  const loadFilteredRegisters = async() => {
    if (!page.services.filter) return;
    await page.services.filter({}).then((response) => { // TODO
      setObjects(response.data[page.name.toLowerCase()].map((item: any) => {
        let newObject: any = {};
        page.fields.forEach((field: IStyledField) => {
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

  const handleCollapse = (id: number, collapse: boolean) => {
    let _collapsedItems = { ...collapsedItems };
    _collapsedItems[id] = collapse;
    setCollapsedItems(_collapsedItems);
  }

  const handleRedirect = (id: any) => {
    if (!id) return;
    navigate(`${location.pathname}/${id}/${page.onClickItemURL ?? ''}`);
  }

  return (
    <>
      {!loading 
        ? <>
            <BreadComponent links={links} />
            <Box sx={{ p: '30px', pt: '10px' }}>

              <Box sx={{ mb: '20px'}}>
                <Typography variant={'h6'}>{ name }</Typography>
              </Box>

              {page.services.filter && 
                <Select
                  value={selectedFilterOption ?? {}}
                  onChange={(e: any) => setSelectedFilterOption(e)}
                  options={filterOptions ?? []}
                  placeholder='Seleccione una opción'
                  noOptionsMessage={() => (<>{ 'No hay opciones' }</>)}
                  isLoading={!filterOptions}
                  loadingMessage={() => (<>{ 'Cargando opciones' }</>)}
                />
              }
              {objects.map((obj: any) => {
                return (
                  <>
                    <Box 
                      sx={{
                        width: '100%', 
                        mt: 2, 
                        mb: 2, 
                        display: 'flex', 
                        boxShadow: `2px 2px 2px 1px rgba(0,0,0,${hoveredItem == obj["id"] ? '0.2' : '0'})`,
                        borderRadius: '5px',
                        border: '0.5px solid gray',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleRedirect(obj["id"])}
                      onMouseOver={() => setHoveredItem(obj["id"])}
                      onMouseLeave={() => setHoveredItem(0)}
                    >
                      <Box sx={{ p: 3 }}>
                        {fields.map((field: IStyledField) => {
                          if (field.id) return null;
                          return (
                            <Box sx={{ width: `${field.width * 100}%` }}>
                              {field.customViewField 
                                ? field.customViewField( obj[field.name] )
                                : <Typography>{ obj[field.name] }</Typography> 
                              }
                            </Box>
                          )
                        })}
                      </Box>
                    </Box>
                  </>
                );
              })
              }
            </Box>
          </>
        : <Box sx={{ display: 'flex', justifyContent: 'center', mt: '20px' }}> 
            <CircularProgress /> 
          </Box>
      }
      <ToastContainer/>
    </>
  )
}