import { useState, useEffect } from "react";
import sizeConfigs from "../configs/sizeConfigs";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Typography,
  Box,
  Button,
  Avatar,
  CircularProgress,
} from "@mui/material";
import colorConfigs from "../configs/colorConfigs";
import routes from "../routes/routes";
import Select from "react-select";
import { ILoginToken, Role } from "../types";
import { useSelector } from "react-redux";
import { IUserData, initializeUserData, loadRoles } from "../context/slices/userSlice";
import { axiosClient } from "../services/axiosClient";
import { useDispatch } from "react-redux";
import jwtDecode from "jwt-decode";
import { InterfaceData, changeLoading } from "../context/slices/interfaceSlice";
import { FaCaretDown, FaCaretRight } from "react-icons/fa";
import { deepOrange } from "@mui/material/colors";

interface ISidebar {
  collapsed: boolean;
  handleCollapseSidebar: () => void;
}

export const Sidebar = (props: ISidebar) => {
  const { roleId, roleName, roleList }: IUserData = useSelector((state: any) => state.user);
  const [selectedRole, setSelectedRole] = useState<number>(roleId);
  const [collapsed, setCollapsed] = useState<boolean>(props.collapsed);
  const [roleOptions, setRoleOptions] = useState<{ value: string; label: string}[]>([]);
  const [loadingMenus, setLoadingMenus] = useState<boolean>(true);
  const [selectedTabs, setSelectedTabs] = useState<{ tabValue: number; selected: boolean }[]>(routes.filter((r) => !!r.tabValue).map((r) => ({ tabValue: r.tabValue!, selected: false })));

  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleRoleChange = (selectedOption: any) => {
    setSelectedRole(selectedOption.value);
    setSelectedTabs([ ...selectedTabs ].map((t) => ({ ...t, selected: false })));
    dispatch(changeLoading({ loading: true }));
    setLoadingMenus(true);
    axiosClient().get(`/rolusuarios/obtener_nuevo_token/?id_rol=${selectedOption.value}`).then((response) => {
      localStorage.setItem('token', response.data);
      const lsToken = localStorage.getItem('token');
      if (lsToken) {
        const decodedToken: ILoginToken = jwtDecode(lsToken);
        const { usuario, rol } = decodedToken;
        const { id_usuario, correo, nombre, apellido_m, apellido_p } = usuario;
        dispatch(initializeUserData({ userId: id_usuario, roleId: rol.id_rol, email: correo, roleName: rol.nombre, userName: nombre + ' ' + apellido_p + ' ' + apellido_m }));
      }
      navigate('/inicio');
    }).catch((err) => {
      console.log(err);
    }).finally(() => {
      dispatch(changeLoading({ loading: false }));
      setLoadingMenus(false);
    });
  };

  useEffect(() => {
    axiosClient().get('/rolusuarios/obtener_roles/').then((response) => {
      if (response.data) {
        let roles = response.data.map((r: any) => ({ id: r.id_rol, name: r.nombre }));
        dispatch(loadRoles({ roleList: roles }));
        setSelectedRole(roleId ?? roles[0].id);
        setLoadingMenus(false);
      }
    }).catch((err) => {
      console.log(err);
    })
  }, [])

  useEffect(() => {
    let roles = [ ...roleList ];
    setRoleOptions(roles.map((r) => ({ value: r.id, label: r.name })));
  }, [roleList])

  useEffect(() => {
    setCollapsed(props.collapsed);
  }, [props.collapsed]);

  const checker = (arr: string[], target: string[]) => target.every((v: string) => arr.includes(v));

  return (
    <Box
      sx={{
        display: !collapsed ? 'block' : 'none',
        width: !collapsed ? sizeConfigs.sidebar.width : '0px',
        minHeight: 'calc(100vh - 50px)',
        height: '100%',
        flexShrink: 0,
        boxSizing: "border-box",
        borderRight: "0px",
        backgroundColor: colorConfigs.sidebar.bg,
        overflowY: 'auto'
      }}
    >
      <Box
        sx={{ display: "flex", flexDirection: "column", width: "100%", pt: 2 }}
      >
        {roleOptions.length > 1 && 
          <>
            <Box sx={{ px: 2 }}>
              <Select
                value={{ value: selectedRole, label: roleOptions.find((r) => r.value == selectedRole.toString())?.label }}
                options={roleOptions.map((ro) => ({ label: ro.label, value: Number(ro.value) }))}
                onChange={handleRoleChange}
                styles={{
                  control: (base) => ({
                    ...base,
                    background: colorConfigs.info,
                    borderColor: colorConfigs.info,
                    color: "white",
                  }),
                  singleValue: (provided) => ({
                    ...provided,
                    color: "white",
                  }),
                }}
                placeholder="Seleccione una opción"
                noOptionsMessage={() => <>{"No hay opciones"}</>}
                loadingMessage={() => <>{"Cargando opciones"}</>}
                isLoading={roleList.length == 0}
              />
            </Box>
            <Box
              sx={{
                height: "1px",
                backgroundColor: colorConfigs.secondary,
                m: 1.6,
              }}
            ></Box>
          </>}
        {loadingMenus && <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}> <CircularProgress color={"secondary"} /> </Box>}
        {routes.map(({ name, path, inMenu, icon: IconComponent, roles, isTab, childRoutes, tabValue }, index: number) => {
          let selected = location.pathname.split("/")[1] == path.split("/")[1];
          let color = selected ? "secondary" : "primary";
          return inMenu && roles?.find((r) => r == roleOptions.find((ro) => ro.value == selectedRole.toString())?.label) && !loadingMenus && !isTab ? (
            <Box sx={{ px: 2, mb: 1 }} key={index}>
              <Link to={path} style={{ textDecoration: "none" }}>
                <Button
                  variant="contained"
                  color={color as any}
                  sx={{ width: "100%", display: "flex", justifyContent: "start", textTransform: "capitalize", color: colorConfigs.gray, px: "30px" }}
                >
                  {IconComponent ? (
                    <Box sx={{ fontSize: 15 }}>
                      <IconComponent />
                    </Box>
                  ) : null}
                  <Typography sx={{ fontWeight: 600, ml: "10px" }}>
                    {name}
                  </Typography>
                </Button>
              </Link>
            </Box>
          ) : isTab && childRoutes && tabValue && !loadingMenus && roles?.find((r) => r == roleOptions.find((ro) => ro.value == selectedRole.toString())?.label) ?
          <>
            <Box 
              sx={{ px: 2, mb: 1 }}
              onClick={() => setSelectedTabs([...selectedTabs].map((t) => (t.tabValue == tabValue ? { ...t, selected: !t.selected } : { ...t })))}
            >
              <Button
                variant="contained"
                color={ selectedTabs.find((t) => t.tabValue == tabValue && t.selected == true) != null ? "info" : "primary" }
                sx={{ width: "100%", display: "flex", justifyContent: "start", textTransform: "capitalize", color: colorConfigs.gray, px: "30px" }}
              >
                <Box sx={{ fontSize: 15 }}>
                  <>
                    { selectedTabs.find((t) => t.tabValue == tabValue && t.selected == true) != null ? <FaCaretDown /> : <FaCaretRight /> }
                  </>
                </Box>
                <Typography sx={{ fontWeight: 600, ml: "10px" }}>
                  {name}
                </Typography>
              </Button>
            </Box>
            <>
            { selectedTabs.find((t) => t.tabValue == tabValue && t.selected == true) != null &&
              <Box>
              { childRoutes.map(({ name, path, icon: IconComponent, roles, inMenu }, index: number) => {
                let selected = location.pathname.split("/")[1] == path.split("/")[1];
                let color = selected ? "secondary" : "primary";
                return inMenu && roles?.find((r) => r == roleOptions.find((ro) => ro.value == selectedRole.toString())?.label) && !loadingMenus ?
                  <Box sx={{ px: 2, mb: 1 }} key={index}>
                    <Link to={path} style={{ textDecoration: "none" }}>
                      <Button
                        variant="contained"
                        color={color as any}
                        sx={{ width: "100%", display: "flex", justifyContent: "start", textTransform: "capitalize", color: colorConfigs.gray, px: "30px" }}
                      >
                        <Box sx={{ px: 2, display: 'flex', alignItems: 'center' }}>
                          {IconComponent ? (
                            <Box sx={{ fontSize: 15 }}>
                              <IconComponent />
                            </Box>
                          ) : null}
                          <Typography sx={{ fontWeight: 600, ml: "10px" }}>
                            {name}
                          </Typography>
                        </Box>
                      </Button>
                    </Link>
                  </Box> : null
                })
              }
              </Box>
            }
            </>
          </>
          : null
        })}
      </Box>
    </Box>
  );
};
