import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Box, Paper, CircularProgress, FormControl, MenuItem, Select, SelectChangeEvent, Typography, Button, TextField, Link, Pagination, useMediaQuery } from '@mui/material';
import { useSelector } from 'react-redux';
import { ErrorPage } from '../ErrorPage';
import { IUserData } from '../../context/slices/userSlice';
import { useDispatch } from 'react-redux';
import colorConfigs from '../../configs/colorConfigs';
import { axiosClient } from '../../services/axiosClient';
import SupervidedListPageComponent from './components/EnterpriseListPageComponent';
import { TabLayout } from '../TabLayout';
import { AxiosError, AxiosResponse } from 'axios';
import EnterpriseListPageComponent from './components/EnterpriseListPageComponent';
import { Search } from 'react-bootstrap-icons';
import { InterfaceData,changeLoading } from "../../context/slices/interfaceSlice";
import { ElementsByPageComponent } from '../ElementsByPageComponent';

interface Cycle {
  id_semestre:number;
  nombre:string;
  en_curso:boolean;
}

interface Especialidad {
  id_especialidad:number;
  nombre:string;
  facultad: number;
  codigo: string;
}

export const AssessmentsIndexPage = () => {
  
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(false);
  const [maximunStudets, setMaximuStudents] = useState<any>();
  const [enterprises, setEnterprises] = useState<any>();
  const [selectValueCycle, setSelectValueCycle] = useState<number>(0);
  const [selectValueEsp, setSelectValueEsp] = useState<number >(0);
  const [listCycle, setListCycle] = useState<Cycle[]>([]);
  const [listEspecialidad, setListEspecialidad] = useState<any[]>([]);
  const [searchWord, setSearchWord] = useState('');
  const [ page, setPage ] = useState<number>(1);
  const [ total, setTotal ] = useState<number>(1);
  const [ byPage, setByPage ] = useState<number>(6);
  const isPhoneSize = useMediaQuery('(max-width:600px)');
  const [marginRight, setMarginRight] = useState<number>(0);
  const [error, setError] = useState<boolean>(false);
  useEffect(() => {
    if (isPhoneSize) {
      setMarginRight(6);
    } else {
      setMarginRight(0);
    }
  }, [isPhoneSize]);

  const handleSelectChangeCycle = (event: SelectChangeEvent<number | string>) => {
    const selectedValue = event.target.value;
    if (selectedValue !== undefined) {
      setSelectValueCycle(parseInt(selectedValue.toString()));
    }
  };

  const handleSelectChangeEsp = (event: SelectChangeEvent<number | string>) => {
    const selectedValue = event.target.value;
    if (selectedValue !== undefined) {
      setSelectValueEsp(parseInt(selectedValue.toString()));
    }
  };

  const getCycle = async() =>{
    setLoading(true);
    console.log(localStorage.getItem("token"));
    await axiosClient().get('/rolusuarios/obtener_semestres/').then((response)=>{
      const data: Cycle[] = response.data;
      const cyclesInCurso = data.filter(cycle => cycle.en_curso);
      const cyclesNotInCurso = data.filter(cycle => !cycle.en_curso);
      const sortedCycles = [...cyclesInCurso, ...cyclesNotInCurso];
      setListCycle(sortedCycles);
      console.log(listCycle);
      axiosClient().get('/especialidades/listar_por_usuario/').then((response:AxiosResponse)=>{
        const data: Especialidad[] = response.data;
        setListEspecialidad(data);
      }).catch((error:AxiosError)=>{
        console.log(error);
      })
    }).catch((error)=>{
      console.log(error);
    })
  }

  useEffect(() => {
    getCycle();
  }, []);
  useEffect(() => {
    if (listCycle.length > 0) {
      setSelectValueCycle(listCycle[0].id_semestre);
    }
  }, [listCycle]);
  
  useEffect(() => {
    if (listEspecialidad.length > 0) {
      setSelectValueEsp(listEspecialidad[0].id_especialidad);
      axiosClient().get('/empresas/listar_empresas/?semestre='+selectValueCycle+
        '&especialidad='+listEspecialidad[0].id_especialidad+'&nombre_empresa='+searchWord+'&porPagina='+byPage+'&pagina='+page).then((response:AxiosResponse)=>{
          const data = response.data;
          console.log(data);
          setEnterprises(data.results);
          setTotal(data.totalPaginas);
          setLoading2(false);
          setLoading(false);
        }).catch((error:AxiosError)=>{
          console.log(error);
        } ) 
    }
  }, [listEspecialidad]);

  const changePage = async(page:number) => {
    setPage(page);
    setLoading2(true);
    
    await axiosClient().get('/empresas/listar_empresas/?semestre='+selectValueCycle+
          '&especialidad='+selectValueEsp+'&nombre_empresa='+searchWord+'&porPagina='+byPage+'&pagina='+page).then((response:AxiosResponse)=>{
            const data = response.data;
            console.log('entro a la peticion por page');
            console.log(data);
            setEnterprises(data.results);
            setTotal(data.totalPaginas);
            console.log(loading2);
            setLoading2(false);
          }).catch((error:AxiosError)=>{
            setLoading2(false);
            console.log(error);
          }) 
  }


  const cleanFilters = async() => {
    setSearchWord('');
    setLoading2(true);
    setPage(1);
    axiosClient().get('/empresas/listar_empresas/?semestre='+selectValueCycle+
        '&especialidad='+listEspecialidad[0].id_especialidad+'&nombre_empresa=&porPagina='+byPage+'&pagina='+page).then((response:AxiosResponse)=>{
          const data = response.data;
          console.log(data);
          setEnterprises(data.results);
          setTotal(data.totalPaginas);
          setLoading2(false);
        }).catch((error:AxiosError)=>{
          console.log(error);
        }) 
  }

  const loadSearch = async() => {
    setLoading2(true);
    axiosClient().get('/empresas/listar_empresas/?semestre='+selectValueCycle+
        '&especialidad='+selectValueEsp+'&nombre_empresa='+searchWord+'&porPagina='+byPage+'&pagina='+page).then((response:AxiosResponse)=>{
          const data = response.data;
          console.log(data);
          setEnterprises(data.results);
          setTotal(data.totalPaginas);
          setLoading2(false);
        }).catch((error:AxiosError)=>{
          console.log(error);
        } ) 
  }

  const handleChangeByPage = async(by: number) => {
    setByPage(by);
    setPage(1);
    setLoading2(true);
    console.log('entro a la peticion por page');
    console.log('semestre: '+selectValueCycle);
    console.log('especialidad: '+selectValueEsp);
    console.log('nombre_empresa: '+searchWord);
    console.log('porPagina: '+byPage);
    console.log('pagina: '+page);
    await axiosClient().get('/empresas/listar_empresas/?semestre='+selectValueCycle+
          '&especialidad='+selectValueEsp+'&nombre_empresa='+searchWord+'&porPagina='+byPage+'&pagina='+page).then((response:AxiosResponse)=>{
            const data = response.data;
            console.log('entro a la peticion por bypage');
            console.log(data);
            setEnterprises(data.results);
            setTotal(data.totalPaginas);
            console.log(loading2);
            setLoading2(false);
          }).catch((error:AxiosError)=>{
            setLoading2(false);
            console.log(error);
          }) 
  }

  return (
    
    <Box>
      {loading ?(
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </Box>
      ):(
        <>
      <div>
        <Box sx={{display:"flex", flexDirection:"row", marginTop: "10px"}}>
          <FormControl variant="standard" sx={{margin:"10px 0px 20px 25px", width: "110px", height: "30px"}}>
            <Select
              value={selectValueCycle}
              onChange={handleSelectChangeCycle}
              label="Ciclo y semestre"
              sx={{ fontSize:"15px", textAlign:"center", fontWeight:"530"}}
            >
              {listCycle.map((cycle) => (
                <MenuItem value={cycle.id_semestre}>
                  {cycle.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl variant="standard" sx={{margin:"10px 0px 20px 25px", width: "200px", height: "30px"}}>
            <Select
              value={selectValueEsp}
              onChange={handleSelectChangeEsp}
              label="Especialidad"
              sx={{ fontSize:"15px", textAlign:"center", fontWeight:"530"}}
            >
              {listEspecialidad.map((especialidad) => (
                <MenuItem value={especialidad.id_especialidad}>
                  {especialidad.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <div
          style={{
            marginRight: '20px',
            marginLeft: '20px',
            
          }}
        >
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
                label="Buscar Empresa"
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
                onClick={() => {loadSearch()}}
              >
                <Search size={'20px'}/>
              </Button>
            </div>
          </div>

        </div>
        
          <Box sx={{ marginRight: "20px"}}>
          
            <Box 
              sx={{display:"flex", flexWrap:"wrap", gap: 3, ml:3, mt:2, mr:marginRight, mb:2, justifyContent:'center'}}>
                <EnterpriseListPageComponent
                  maximumEnterprises={byPage}
                  enterprises={enterprises}
                  loading={loading2}
                  idSemestre={selectValueCycle}
                  idEspecialidad={selectValueEsp}
                />
            </Box>
        
            {enterprises?.length !== 0 && (
              <div>
              <ElementsByPageComponent byPageList={[6, 12]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Pagination
                  count={total}
                  page={page}
                  onChange={(e: any, value: number) => { changePage(value)}}
                />
              </Box>
              </div>
              )}
          </Box>
        
      </div>

      </>
      )}

    </Box>
    
  )
}