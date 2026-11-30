import { MainPage } from "../pages/main/MainPage";
import { CoursesIndexPage } from "../pages/courses-index/CoursesIndexPage";
import { Role } from "../types";
import { FaHome, FaFolder, FaBookmark, FaBuilding, FaGraduationCap, FaCalendar, FaUser, FaPeopleArrows, FaAddressCard, FaUserGraduate, FaFile, FaStar, FaCheckSquare } from "react-icons/fa";
import { DeliverableEditPage } from "../pages/deliverable-edit/DeliverableEditPage";
import { CourseSectionsEditPage } from "../pages/course-sections-edit/CourseSectionsEditPage";
import DeliverableViewPage from "../pages/deliverable-view/DeliverableViewPage";
import { DeliverableAssignPage } from "../pages/deliverable-assignment/DeliverableAssignPage";
import { DeliverableAssignFormPage } from "../pages/deliverable-assignment/DeliverableAssignFormPage";
import { SpecialtiesManagementPage } from "../pages/mgmt/specialties/SpecialtiesManagementPage";
import { FacultiesManagementPage } from "../pages/mgmt/faculties/FacultiesManagementPage";
import { SemestersManagementPage } from "../pages/mgmt/semesters/SemestersManagementPage";
import { UsersManagementPage } from "../pages/mgmt/users/UsersManagementPage";
import { UsersImportPage } from "../pages/mgmt/users/UsersImportPage";
import { GroupsManagementCoursesIndexPage } from "../pages/mgmt/groups/GroupsManagementCoursesIndexPage";
import { SchedulesManagementCoursesIndexPage } from "../pages/mgmt/schedules/SchedulesManagementCoursesIndexPage";
import { RolesManagementPage } from "../pages/mgmt/roles/RolesManagementPage";
import { RolesManagementImportPage } from "../pages/mgmt/roles/RolesManagementImportPage";
import { EnrollmentManagementSchedulesIndexPage } from "../pages/mgmt/enrollment/EnrollmentManagementSchedulesIndexPage";
import { EnrollmentManagementRolesIndexPage } from "../pages/mgmt/enrollment/EnrollmentManagementRolesIndexPage";
import { EnrollmentManagementAssignmentPage } from "../pages/mgmt/enrollment/EnrollmentManagementAssignmentPage";
import { EnrollmentManagementAssignmentImportPage } from "../pages/mgmt/enrollment/EnrollmentManagementAssignmentImportPage";
import { CoursesManagementPage } from "../pages/mgmt/courses/CoursesManagementPage";
import { CoursesAssignPage } from "../pages/mgmt/courses/CoursesAssignPage";
import { GroupsManagementPage } from "../pages/mgmt/groups/GroupsManagementPage";
import { SchedulesManagementPage } from "../pages/mgmt/schedules/SchedulesManagementPage";
import { BasicInformationPage } from "../pages/basic-information/BasicInformationPage";
import { AvailabilityManagementPage } from "../pages/availability/AvailabilityManagementPage";
import { AvailabilitySelectPage } from "../pages/availability/AvailabilitySelectPage";
import { SupervisedListSchedulesIndexPage } from "../pages/supervised/SupervisedListSchedulesIndexPage";
import { SupervisedListPage } from "../pages/supervised/SupervisedListPage";
import { SupervisedStudentPage } from "../pages/supervised/SupervisedStudentPage";
import { StudentsIndexPage } from "../pages/employer/StudentsIndexPage";
import { StudentViewPage } from "../pages/employer/StudentViewPage";
import { StudentApprovePage } from "../pages/employer/StudentApprovePage";
import { StudentFilesDetailPage } from "../pages/employer/StudentFilesDetailPage";
import { StudentObservationPage } from "../pages/employer/StudentObservationPage";
import { AssessmentsIndexPage } from "../pages/fci-user/AssessmentsIndexPage";
import { CompanyInformationPage } from "../pages/fci-user/CompanyInformationPage";
import { AdditionalCompanyInformationPage } from "../pages/fci-user/AdditionalCompanyInformationPage";
import { FciCoursesIndexPage } from "../pages/fci-user/FciCoursesIndexPage";
import { FciSentIndexPage } from "../pages/fci-user/FciSentIndexPage";
import { FciSentViewPage } from "../pages/fci-user/FciSentViewPage";
import { SurveyStudentAnswersPage } from "../pages/surveys/SurveyStudentAnswersPage";
import { PortalMainPage } from "../pages/portal/PortalMainPage";
import { PortalPublicationPage } from "../pages/portal/PortalPublicationPage";
import { SurveyQuestionsIndexPage } from "../pages/surveys/SurveyQuestionsIndexPage";
import { SurveyQuestionsFormPage } from "../pages/surveys/SurveyQuestionsFormPage";
import { SurveyResultsMainPage } from "../pages/surveys/SurveyResultsMainPage";
import { SurveyResultsStudentsIndexPage } from "../pages/surveys/SurveyResultsStudentsIndexPage";
import { SurveyResultsStudentViewPage } from "../pages/surveys/SurveyResultsStudentViewPage";
import { ReportsMainPage } from "../pages/reports/ReportsMainPage";
import { PublicationsManagementPage } from "../pages/publications/PublicationsManagementPage";
import { PublicationCreatePage } from "../pages/publications/PublicationCreatePage";
import { PublicationEditPage } from "../pages/publications/PublicationEditPage";
import { PublicationPreviewPage } from "../pages/publications/PublicationPreviewPage";
import { EnrolledStudentsManagementPage } from "../pages/mgmt/enrollment/EnrolledStudentsManagementPage";
import { EnrollmentManagementAssignmentTabPage } from "../pages/mgmt/enrollment/EnrollmentManagementAssignmentTabPage";
import { SurveyMainPage } from "../pages/surveys/SurveyMainPage";

type Route = {
  name: string;
  isTab?: boolean;
  tabValue?: number;
  path: string;
  component?: (props: any) => JSX.Element;
  icon?: () => JSX.Element;
  inMenu: boolean;
  roles?: Role[];
  childRoutes?: Route[];
};

const routes: Route[] = [
  {
    name: "Inicio",
    path: "/inicio",
    component: MainPage,
    inMenu: true,
    icon: FaHome,
    roles: [Role.Supervisor, Role.Alumno]
  },
  {
    name: "Información Básica",
    path: "/informacion",
    component: BasicInformationPage,
    inMenu: true,
    icon: FaFile,
    roles: [Role.Alumno]
  },
  {
    name: "Selección de disponibilidad",
    path: "inicio/disponibilidad/alumno",
    component: AvailabilitySelectPage,
    inMenu: false,
    roles: [Role.Alumno]
  },
  {
    name: "Disponibiidad",
    path: "/inicio/disponibilidad/supervisor",
    component: AvailabilityManagementPage,
    inMenu: false,
    roles: [Role.Supervisor]
  },
  {
    name: "Entregables",
    path: "/cursos/index",
    component: CoursesIndexPage, 
    inMenu: true,
    icon: FaBookmark,
    roles: [Role.Coordinador, Role.Supervisor, Role.Alumno]
  },
  {
    name: "Supervisados",
    path: "/supervisados/horarios/index",
    component: SupervisedListSchedulesIndexPage, 
    inMenu: true,
    icon: FaUser,
    roles: [Role.Supervisor]
  },
  {
    name: "Supervisados",
    path: "/supervisados/horarios/:idHorario/alumnos",
    component: SupervisedListPage, 
    inMenu: false,
    icon: FaUser,
    roles: [Role.Supervisor]
  },
  {
    name: "Supervisados",
    path: "/supervisados/horarios/:idHorario/alumnos/:idAlumno",
    component: SupervisedStudentPage, 
    inMenu: false,
    icon: FaUser,
    roles: [Role.Supervisor]
  },
  {
    name: "Cursos View",
    path: "/cursos/:id_curso/view/entregables",
    component: CourseSectionsEditPage,
    inMenu: false,
    roles: [Role.Coordinador, Role.Supervisor, Role.Alumno]
  },
  {
    name: "Cursos View",
    path: "/cursos/:id_curso/view/mis-entregables",
    component: CourseSectionsEditPage,
    inMenu: false,
    roles: [Role.Supervisor]
  },
  {
    name: "Cursos View",
    path: "/cursos/:id_curso/view/entregables-generales",
    component: CourseSectionsEditPage,
    inMenu: false,
    roles: [Role.Supervisor]
  },
  {
    name: "Cursos View",
    path: "/cursos/:id_curso/view/entregables-asignados",
    component: CourseSectionsEditPage,
    inMenu: false,
    roles: [Role.Alumno]
  },
  {
    name: "Entregable - Configuración",
    path: "/cursos/:idCurso/entregable/:idEntregable/edit/configuracion",
    component: DeliverableEditPage, 
    inMenu: false,
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Entregable - Rúbrica",
    path: "/cursos/:idCurso/entregable/:idEntregable/edit/rubrica",
    component: DeliverableEditPage, 
    inMenu: false,
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Entregable - Secciones",
    path: "/cursos/:idCurso/entregable/:idEntregable/edit/secciones",
    component: DeliverableEditPage, 
    inMenu: false,
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Entregable - Formulario",
    path: "/cursos/:idCurso/entregable/:idEntregable/edit/seccion/:idSeccion/edit",
    component: DeliverableEditPage,
    inMenu: false,
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Entregable - Instrucciones",
    path: "/cursos/:idCurso/entregable/:idEntregable/view/instrucciones",
    component: DeliverableViewPage, 
    inMenu: false, 
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Entregable - Comentarios",
    path: "/cursos/:idCurso/entregable/:idEntregable/view/comentarios",
    component: DeliverableViewPage, 
    inMenu: false, 
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Entregable - Entregas",
    path: "/cursos/:idCurso/entregable/:idEntregable/view/entregas",
    component: DeliverableViewPage, 
    inMenu: false, 
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Entregable - Entregas - Detalle",
    path: "/cursos/:idCurso/entregable/:idEntregable/view/entrega/:idEntrega/view",
    component: DeliverableViewPage,
    inMenu: false,
    roles: [Role.Coordinador, Role.Supervisor],
  },
  {
    name: "Asignación - Instrucciones",
    path: "/cursos/:idCurso/entregable/:idEntregable/assign/instrucciones",
    component: DeliverableAssignPage, 
    inMenu: false, 
    roles: [Role.Alumno],
  },
  {
    name: "Asignación - Comentarios",
    path: "/cursos/:idCurso/entregable/:idEntregable/assign/comentarios",
    component: DeliverableAssignPage, 
    inMenu: false, 
    roles: [Role.Alumno],
  },
  {
    name: "Asignación - Formulario",
    path: "/cursos/:idCurso/entregable/:idEntregable/assign/form",
    component: DeliverableAssignFormPage, 
    inMenu: false, 
    roles: [Role.Alumno, Role.Supervisor, Role.Coordinador, Role.Empleador, Role.UsuarioFci],
  },
  {
    name: "Matrícula",
    path: "/matricula/horarios/mgmt",
    component: EnrollmentManagementSchedulesIndexPage, 
    inMenu: true,
    icon: FaUserGraduate,
    roles: [Role.Coordinador],
  },
  {
    name: "Matrícula",
    path: "/matricula/horarios/:idHorario/roles/index",
    component: EnrollmentManagementRolesIndexPage, 
    inMenu: false,
    roles: [Role.Coordinador],
  },
  {
    name: "Matrícula",
    path: "/matricula/horarios/:idHorario/roles/:idRol/mgmt",
    component: EnrollmentManagementAssignmentTabPage, 
    inMenu: false,
    roles: [Role.Coordinador],
  },
  {
    name: "Matrícula",
    path: "/matricula/horarios/:idHorario/roles/:idRol/mgmt/assign",
    component: EnrollmentManagementAssignmentTabPage, 
    inMenu: false,
    roles: [Role.Coordinador],
  },
  {
    name: "Matrícula",
    path: "/matricula/horarios/:idHorario/roles/:idRol/mgmt/enrolled",
    component: EnrollmentManagementAssignmentTabPage, 
    inMenu: false,
    roles: [Role.Coordinador],
  },
  {
    name: "Matrícula",
    path: "/matricula/horarios/:idHorario/roles/:idRol/import",
    component: EnrollmentManagementAssignmentImportPage, 
    inMenu: false,
    roles: [Role.Coordinador],
  },
  {
    name: 'Reportes',
    path: '/reportes/main', 
    component: ReportsMainPage,
    icon: FaFile,
    inMenu: true,
    roles: [Role.Coordinador]
  },
  {
    name: "Configuración",
    isTab: true,
    tabValue: 1,
    path: '',
    inMenu: true,
    childRoutes: [
      {
        name: "Cursos",
        path: "/conf-cursos/mgmt",
        component: CoursesManagementPage, 
        inMenu: true,
        icon: FaBookmark,
        roles: [Role.Coordinador],
      },
      {
        name: "Cursos - Asignación",
        path: "/conf-cursos/assign",
        component: CoursesAssignPage, 
        inMenu: false,
        roles: [Role.Coordinador],
      },
      {
        name: "Grupos - Configuracion",
        path: "/conf-grupos/cursoSemestre/:idCursoSemestre/mgmt",
        component: GroupsManagementPage, 
        inMenu: false,
        roles: [Role.Coordinador],
      },
      {
        name: "Grupos",
        path: "/conf-grupos/mgmt",
        component: GroupsManagementCoursesIndexPage, 
        inMenu: true,
        icon: FaPeopleArrows,
        roles: [Role.Coordinador],
      },
      {
        name: "Horarios - Configuracion",
        path: "/conf-horarios/cursoSemestre/:idCursoSemestre/mgmt",
        component: SchedulesManagementPage, 
        inMenu: false,
        roles: [Role.Coordinador],
      },
      {
        name: "Horarios",
        path: "/conf-horarios/mgmt",
        component: SchedulesManagementCoursesIndexPage, 
        inMenu: true,
        icon: FaFolder,
        roles: [Role.Coordinador],
      },
      {
        name: "Roles",
        path: "/conf-roles/mgmt",
        component: RolesManagementPage, 
        inMenu: true,
        icon: FaAddressCard,
        roles: [Role.Coordinador],
      },
      {
        name: "Roles",
        path: "/conf-roles/import",
        component: RolesManagementImportPage, 
        inMenu: false,
        roles: [Role.Coordinador],
      },
      {
        name: 'Encuestas',
        path: '/conf-encuestas/main', 
        component: SurveyMainPage,
        icon: FaCheckSquare,
        inMenu: true,
        roles: [Role.Coordinador]
      },
      {
        name: 'Encuestas',
        path: '/conf-encuestas/:idSemestre/secciones/index', 
        component: SurveyQuestionsIndexPage,
        inMenu: false,
        roles: [Role.Coordinador]
      },
      {
        name: 'Encuestas',
        path: '/conf-encuestas/:idSemestre/secciones/:idSeccion/edit', 
        component: SurveyQuestionsFormPage,
        inMenu: false,
        roles: [Role.Coordinador]
      },
      {
        name: 'Encuestas',
        path: '/conf-encuestas/:idSemestre/resultados/main', 
        component: SurveyResultsMainPage,
        inMenu: false,
        roles: [Role.Coordinador]
      },
      {
        name: 'Encuestas',
        path: '/conf-encuestas/:idSemestre/resultados/:idHorario/index', 
        component: SurveyResultsStudentsIndexPage,
        inMenu: false,
        roles: [Role.Coordinador]
      },
      {
        name: 'Encuestas',
        path: '/conf-encuestas/:idSemestre/resultados/:idHorario/alumno/:idAlumno/view', 
        component: SurveyResultsStudentViewPage,
        inMenu: false,
        roles: [Role.Coordinador]
      },
      {
        name: "Publicaciones",
        path: "/conf-publicaciones/mgmt",
        component: PublicationsManagementPage,
        icon: FaFolder,
        inMenu: true,
        roles: [Role.Coordinador],
      },
      {
        name: "Publicaciones",
        path: "/conf-publicaciones/create",
        component: PublicationCreatePage,
        inMenu: false,
        roles: [Role.Coordinador],
      },
      {
        name: "Publicaciones",
        path: "/conf-publicaciones/:idPublication/edit",
        component: PublicationEditPage,
        inMenu: false,
        roles: [Role.Coordinador],
      },
      {
        name: "Publicaciones",
        path: "/conf-publicaciones/:idPublication/preview",
        component: PublicationPreviewPage,
        inMenu: false,
        roles: [Role.Coordinador],
      }
    ],
    roles: [Role.Coordinador]
  },
  {
    name: 'Facultades',
    path: '/facultades/mgmt',
    component: FacultiesManagementPage,
    inMenu: true,
    icon: FaBuilding,
    roles: [Role.Admin],
  },
  {
    name: 'Especialidades',
    path: '/especialidades/mgmt',
    component: SpecialtiesManagementPage,
    inMenu: true,
    icon: FaGraduationCap,
    roles: [Role.Admin],
  },
  {
    name: 'Semestres',
    path: '/semestres/mgmt',
    component: SemestersManagementPage,
    inMenu: true,
    icon: FaCalendar,
    roles: [Role.Admin],
  },
  {
    name: 'Usuarios',
    path: '/usuarios/mgmt',
    component: UsersManagementPage,
    inMenu: true,
    icon: FaUser,
    roles: [Role.Admin],
  },
  {
    name: 'Usuarios - Importar',
    path: '/usuarios/import',
    component: UsersImportPage,
    inMenu: false,
    roles: [Role.Admin],
  },
  {
    name: 'Alumnos',
    path: '/alumnos/index',
    component: StudentsIndexPage,
    inMenu: true,
    icon: FaBookmark,
    roles: [Role.Empleador],
  },
  {
    name: 'Alumno - Detalle',
    path: '/alumnos/:idAlumno/semestre/:idSemestre/horario/:idHorario/view',
    component: StudentViewPage,
    inMenu: false,
    roles: [Role.Empleador],
  },
  {
    name: 'Alumno - Aprobación',
    path: '/alumnos/alumno/:idAlumno/semestre/:idSemestre/horario/:idHorario/entregable/:idEntregableAlumno/approve',
    component: StudentApprovePage,
    inMenu: false,
    roles: [Role.Empleador],
  },
  {
    name: 'Alumno - Archivos',
    path: '/alumnos/alumno/:idAlumno/semestre/:idSemestre/horario/:idHorario/entregable/:idEntregableAlumno/files',
    component: StudentFilesDetailPage,
    inMenu: false,
    roles: [Role.Empleador],
  },
  {
    name: 'Alumno - Observación',
    path: '/alumnos/alumno/:idAlumno/semestre/:idSemestre/horario/:idHorario/entregable/:idEntregableAlumno/observation',
    component: StudentObservationPage,
    inMenu: false,
    roles: [Role.Empleador],
  },
  {
    name: 'Valoraciones',
    path: '/valoraciones/index',
    component: AssessmentsIndexPage,
    inMenu: true,
    icon: FaStar,
    roles: [Role.UsuarioFci],
  },
  {
    name: 'Información empresa',
    path: '/valoraciones/empresa/:idEmpresa/semestre/:idSemestre/especialidad/:idEspecialidad/info',
    component: CompanyInformationPage,
    inMenu: false,
    roles: [Role.UsuarioFci],
  },
  {
    name: 'Información adicional empresa',
    path: '/valoraciones/empresa/:idEmpresa/semestre/:idSemestre/especialidad/:idEspecialidad/add',
    component: AdditionalCompanyInformationPage,
    inMenu: false,
    roles: [Role.UsuarioFci],
  },
  {
    name: 'Entregas',
    path: '/cursos/fci/index', 
    component: FciCoursesIndexPage,
    icon: FaBookmark,
    inMenu: true,
    roles: [Role.UsuarioFci],
  },
  {
    name: 'Entregas - Horario',
    path: '/cursos/fci/:idHorario/entregas/index',
    component: FciSentIndexPage,
    inMenu: false,
    roles: [Role.UsuarioFci, Role.Coordinador, Role.Supervisor],
  },
  {
    name: 'Entrega - Detalle',
    path: '/cursos/fci/:idHorario/entregas/:idEntrega/view',
    component: FciSentViewPage,
    inMenu: false,
    roles: [Role.UsuarioFci, Role.Coordinador, Role.Supervisor],
  },

  // NUEVOS

  {
    name: 'Encuesta - Alumno',
    path: '/inicio/encuesta', 
    component: SurveyStudentAnswersPage,
    inMenu: false,
    roles: [Role.Alumno]
  },
  {
    name: 'Encuesta - Alumno',
    path: '/inicio/encuesta', 
    component: SurveyStudentAnswersPage,
    inMenu: false,
    roles: [Role.Alumno]
  }
];

export default routes;
