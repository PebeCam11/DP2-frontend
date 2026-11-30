import { courseStyle } from "../../styles/courseStyle";
import { Button } from "@mui/material";
import { TabLayout } from "../TabLayout";
import CoursesManagementComponent from "./components/CoursesManagementComponent";
import CourseModal from "./components/CourseModal";
import { useState } from "react";
import axios from "axios";

export default function CoursesManagementPageOld() {
  
  const [modalCourse, setModalCourse] = useState<boolean>();

  const entryModal = ()=>{
    setModalCourse(true);
  }

  const exit = () => {
    setModalCourse(false);
  };

  const arrayButton = [
    () => {
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: "capitalize",
          }}
          onClick={() => {}}
        >
          Asignar cursos al semestre actual
        </Button>
      );
    },
    () => {
      return (
        <Button
          variant="contained"
          color="primary"
          sx={{
            textTransform: "capitalize",
          }}
          onClick={() => {entryModal()}}
        >
          Crear Curso
        </Button>
      );
    },
  ];

  return (
    <div style={courseStyle.courseGround}>
      <TabLayout title={"Cursos"} buttons={arrayButton}>
        <CoursesManagementComponent modalCourse={modalCourse}/>
      </TabLayout>
      {modalCourse && <CourseModal exit={exit}/>}
    </div> 
  );
}
