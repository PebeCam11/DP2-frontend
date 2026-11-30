import { useEffect, useState } from "react";
import { FieldType, IColumn, IField, PanelType } from "../../../types";
import { Box, Button, ButtonGroup, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Pagination, TextField, Typography} from "@mui/material";
import { TabLayout } from "../../TabLayout";
import { axiosClient } from "../../../services/axiosClient";
import { toast } from 'react-toastify';
import { changeLoading } from "../../../context/slices/interfaceSlice";
import { useDispatch } from "react-redux";
import { FaBrush, FaSearch } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import Checkbox1 from '@mui/material/Checkbox';

export const CoursesAssignPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);
  const [semester, setSemester] = useState<any>();
  const [courses, setCourses] = useState<any>([]);
  const [checkedCourses, setCheckedCourses] = useState<any>([]);

  useEffect(()=>{
    getActualSemester();
    getCoursesXSemester();
  },[]);

  const getActualSemester = async () =>{
    try{
      const response = await axiosClient().get(`semestres/obtener_semestre_en_curso`);
      if(response){
        const data = response.data;
        setSemester(data);
        setLoading(true);
      }
    } catch (error) {
      setLoading(true);
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  const getCoursesXSemester = async()=>{
    setLoading2(true);
    try{
      const response = await axiosClient().get(`cursos/listar_cursos_todos/`);
      if(response){
        const data = response.data;
        const coursesWithCheckboxes = data.map((dataCourse: any) => ({
          id: dataCourse.id_curso,
          nombre: dataCourse.nombre,
          descripcion: dataCourse.descripcion,
          checkbox: dataCourse.checkbox,
        }));
        setCheckedCourses(new Array(response.data.length).fill(false));
        setCourses(coursesWithCheckboxes);
        setLoading2(true);
      }
    } catch (error){
      setLoading2(false);
      console.log(error);
    } finally {
      setLoading2(false);
    }
  }

  const handleCreateCourseXSemester = async () =>{
    setLoading2(true);
    try{
      const selectedCourses = courses
      .filter((course: any) => course.checkbox)
      .map((course: any) => course.id);

      const object = {
        id_semestre: semester.id_semestre,
        cursos: selectedCourses,
      };

      const result = await axiosClient().post('cursoxsemestre/', object);

      let contador = 0;
      if (result.data && Array.isArray(result.data)) {
        result.data.forEach((item) => {
          if (item.creado === false && item.message) {
            toast.info(item.message);
          }else{
            contador++;
          }
        })
      }

      if(contador === result.data.length){
        if (result.data && Array.isArray(result.data)) {
          result.data.forEach((item) => {
            toast.success(item.message);
          })
        }
      }
      setLoading2(true);
      getCoursesXSemester();
    } catch (error){
      setLoading2(false);
      toast.error("Error al guardar los cambios");
    }
  }
  const arrayButtons = [
    () => {
      const handleClick = () => {
        navigate(`/conf-cursos/mgmt`);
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
      const handleClick2=()=>{
        handleCreateCourseXSemester();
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
          Guardar
        </Button>
      )
    }
  ]

  const handleCheckboxChange = (index: any) => {
    setCourses((prevCourses: any) => {
      const updatedCourses = [...prevCourses];
      updatedCourses[index].checkbox = !updatedCourses[index].checkbox;
      return updatedCourses;
    });
  }
  

  return (
    <>
    {!loading ? (
      <TabLayout title={`Asignar cursos al semestre ${semester ? semester.nombre : "actual"}`} buttons={arrayButtons}>
      <Box>
       {!loading2 ?
        (
          <div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
            {(courses.length === 0 || courses === null)? (
                    <div style={{marginTop: "20px",fontSize: "20px", fontWeight: "600", marginLeft: "30px"}}>
                      No se encontró cursos para este semestre
                    </div>
              ) : (
                <>
                  <Typography>
                    Seleccione los cursos que se dictarán en el semestre en curso
                  </Typography>
                  {courses.map((course:any, i:any) => (
                    <FormControlLabel control={
                    <Checkbox1 id="id_curso" checked={course.checkbox} onChange={(e) => handleCheckboxChange(i)} color="primary"/>
                    } label={course.nombre}
                    />
                    ))
                  }
                </>
              )}
            </div>
          </div>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
            <CircularProgress />
          </Box>
        )}
        </Box>
        </TabLayout>): <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
          <CircularProgress />
        </Box>}
    </>
  );
  
}