import {
  Box,
  Button,
  CircularProgress,
  Link,
  Pagination,
  Paper,
  TextField,
  Typography,
  useMediaQuery,
} from "@mui/material";
import colorConfigs from "../../configs/colorConfigs";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorPage } from "../ErrorPage";
import { ForwardFill, Search } from "react-bootstrap-icons";
import { useEffect, useState } from "react";
import { axiosClient } from "../../services/axiosClient";
import { useDispatch } from "react-redux";
import { changeLoading } from "../../context/slices/interfaceSlice";
import { ElementsByPageComponent } from "../ElementsByPageComponent";
import { TabLayout } from "../TabLayout";
import { FieldType, IColumn, IField } from "../../types";
import { TableComponent2 } from "../TableComponent2";

const fields: IField[] = [
  {
    id: true,
    name: 'codigoPucp',
    headerName: 'Código',
    show: true,
    minWidth: 100,
    form: true,
    label: 'Código',
    type: FieldType.Text,
    required: false
  },
  {
    id: false,
    name: 'nombre_completo',
    headerName: 'Nombre del supervisor',
    show: true,
    minWidth: 200,
    form: true,
    label: 'Nombre del supervisor',
    type: FieldType.Text,
    required: true,
  },
]

const generateColumns = (fields: IField[]) => {
  let columns: IColumn[] = [];
  fields.map((obj) => {
    if (obj.show)
      columns = [ ...columns, { field: obj.name, headerName: obj.headerName, minWidth: obj.minWidth, showPhone: obj.showPhone } ];
  })
  return columns;
}

interface Usuario {
  id_rolusuario: number;
  codigoPucp: string;
  nombre_completo: string;
}

interface RespuestaAPI {
  count: number;
  totalPaginas: number;
  results: Usuario[];
}

export const SurveyResultsStudentsIndexPage = () => {
  const { idSemestre, idHorario } = useParams();
  if (!parseInt(idSemestre ?? "") && !parseInt(idHorario ?? ""))
    return <ErrorPage />;
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState("");
  const dispatch = useDispatch();
  const [byPage, setByPage] = useState<number>(5);
  const [page, setPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(1);
  const [supervisor, setSupervisor] = useState<RespuestaAPI>();
  const [loadingArch, setLoadingArch] = useState<boolean>(false);
  const [loadingArch2, setLoadingArch2] = useState<boolean>(true);
  
  const [items, setItems] = useState<any[]>([]);
  const [columns, setColumns] = useState<IColumn[]>(generateColumns(fields));
  const [selected, setSelected] = useState<any>();
  const idName = "id_rolusuario";

  const [subtitulo, setSubtitulo] = useState<string>(
    "Encuesta de retiro de curso"
  );
  const handleClick = () => {
    navigate(`/conf-encuestas/${idSemestre}/resultados/main`);
  };
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };

  const handleClear = () => {
    setInputValue("");
    setLoadingArch(true);
    setPage(1);
    axiosClient()
      .get(
        `rolusuarioxhorarios/listar_supervisores?id_horario=${idHorario}&buscador=${""}&pagina=${page}&porPagina=${byPage}`
      )
      .then((response) => {
        const data = response.data;
        setSupervisor(data);
        setTotal(data?.totalPaginas);
        console.log(data);
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setLoadingArch(false);
      });
  };

  const handleClickResult = (idAlumno: number) => {
    navigate(
      `/conf-encuestas/${idSemestre}/resultados/${idHorario}/alumno/${idAlumno}/view`
    );
  };
  const handleSearch = () => {
    setLoadingArch(true);
    axiosClient()
      .get(
        `rolusuarioxhorarios/listar_supervisores?id_horario=${idHorario}&buscador=${inputValue}&pagina=${page}&porPagina=${byPage}`
      )
      .then((response) => {
        const data = response.data;
        setSupervisor(data);
        setTotal(data?.totalPaginas);
        console.log(data);
      })
      .catch((error) => {
        console.log(error);
      }).finally(() => {
        setLoadingArch(false);
      });
  };
  const handleChangeByPage = (by: number) => {
    setByPage(by);
    setPage(1);
  };

  useEffect(() => {
    setLoadingArch2(true);
    axiosClient()
      .get(
        `rolusuarioxhorarios/listar_supervisores?id_horario=${idHorario}&buscador=${inputValue}&pagina=${page}&porPagina=${byPage}`
      )
      .then((response) => {
        const data = response.data;
        setSupervisor(data);
        setTotal(data?.totalPaginas);
        console.log(data);
        setItems(response.data.results.map((item:any)=>{
          let newObject: any = {};
            newObject['id_rolusuario'] = item['id_rolusuario']; 
            newObject['codigoPucp'] = item['codigoPucp'];  
            newObject['nombre_completo'] =  item['nombre_completo'];
            return newObject;
        }));
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setLoadingArch2(false);
      });
  }, []);

  const arrayButtons = [
    () => {
      return (
        <Button
          variant="outlined"
          color="primary"
          sx={{
            textTransform: "none",
          }}
          onClick={() => handleClick()}
        >
          Regresar
        </Button>
      );
    },
  ];

  const handleDelete = (id:number)=>{

  }

  return (
    <TabLayout
      title={"Consultar resultados - 2023-2"}
      subtitle={subtitulo}
      buttons={arrayButtons}
    >
      {!loadingArch2 ? (
        <>
          <Box sx={{ marginTop: "20px" }}>
            <Box sx={{ display: "flex", mb: 2, gap: 2 }}>
              <Box sx={{ width: "90%" }}>
                <TextField
                  label="Buscar supervisor"
                  variant="outlined"
                  color="primary"
                  fullWidth
                  size="small"
                  onChange={handleChange}
                  value={inputValue}
                />
              </Box>

              <div
                style={{
                  display: "flex",
                  flex: "5%",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => {
                    handleClear();
                  }}
                >
                  Limpiar
                </Link>
              </div>
              <div
                style={{
                  display: "flex",
                  flex: "5%",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Button
                  variant="contained"
                  color="primary"
                  sx={{
                    textTransform: "none",
                    width: "2px",
                  }}
                  onClick={() => {
                    handleSearch();
                  }}
                >
                  <Search size={"20px"} />
                </Button>
              </div>
              {/* <Button
                  sx={{
                    marginLeft: "50px",
                    borderRadius: "var(--borderRadius, 4px)",
                    border: "1px solid var(--Primary, #1C2536)",
                    background: "var(--Primary, #1C2536)",
                    width: "40px",
                    height: "40px",
                    "&:hover": { backgroundColor: "var(--Primary, #1C2536)" },
                  }}
                  onClick={handleSearch}
                >
                  <Search
                    style={{ height: "20px", width: "20px", color: "#FFF" }}
                  />
                </Button> */}
            </Box>
          </Box>

          <Box
            sx={{
              marginTop: "20px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                marginBottom: "15px",
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  color: colorConfigs.primary,
                  marginLeft: "60px",
                }}
              >
                Código
              </Typography>

              <Typography
                sx={{
                  fontWeight: 600,
                  color: colorConfigs.primary,
                  marginLeft: "80px",
                }}
              >
                Nombre del supervisor
              </Typography>
            </Box> */}

            {!loadingArch ? (
              <>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    height: "360px",
                    width: "100%",
                  }}
                >
                  {supervisor &&
                  supervisor.results &&
                  supervisor.results.length > 0 ? (
                    <>
                      {/* {supervisor?.results.map((item) => (
                        <Paper
                          style={{
                            display: "flex",
                            flexDirection: "row",
                            height: "44px",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                            marginBottom: "10px",
                          }}
                        >
                          <Box sx={{ display: "flex", flexDirection: "row",overflowWrap: 'break-word',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis', }}>
                            <Typography
                            sx={{
                              fontSize:"14px",
                              fontWeight: "400",
                              marginLeft: "52px",
                            }}
                            >
                              {item.codigoPucp}
                            </Typography>
                            <Typography
                            sx={{
                              fontSize: "14px",
                              fontWeight: "400",
                              marginLeft: "58px",
                              textOverflow: 'ellipsis'
                            }}
                            >
                              Hola {item.nombre_completo}
                            </Typography>
                            <div>
                              <Typography
                              sx={{
                                fontSize:"14px",
                                fontWeight: "400",
                                marginLeft: "52px",
                              }}
                              >
                                {item.nombre_completo}
                              </Typography>
                            </div>
                          </Box>
                          <Button
                            sx={{
                              background: "#FFF",
                              "&:hover": { backgroundColor: "#FFF" },
                            }}
                            onClick={() => {
                              handleClickResult(item.id_rolusuario);
                            }}
                          >
                            <ForwardFill
                              style={{ height: "20px", width: "20px" }}
                            />
                          </Button>
                        </Paper>
                      ))} */}
                      <TableComponent2
                        items={items}
                        columns={columns}
                        handleSelectObject={handleClickResult}
                        handleDelete={handleDelete}
                        idName={idName}
                        deleteButton={false}
                        disableDeleteMessage={''}
                        dataLoading={loadingArch}
                      />
                    </>
                  ) : (
                    <></>
                  )}
                </Box>

                {/* {enterprises?.length !== 0 && ( */}
                <div>
                <ElementsByPageComponent byPageList={[5, 10, 20]} currentByPage={byPage} handleChangeByPage={handleChangeByPage} />
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <Pagination
                      count={total}
                      page={page}
                      onChange={(e: any, value: number) => {
                        setPage(value);
                      }}
                    />
                  </Box>
                </div>
              </>
            ) : (
              <Box
                sx={{
                  marginTop: "20px",
                  fontSize: "20px",
                  fontWeight: "600",
                  marginLeft: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CircularProgress />
              </Box>
            )}

            {/* )} */}
          </Box>
        </>
      ) : (
        <Box
          sx={{
            marginTop: "20px",
            fontSize: "20px",
            fontWeight: "600",
            marginLeft: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress />
        </Box>
      )}
    </TabLayout>
  );
};
