import { useState} from "react";
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { Box, TextField, Typography } from '@mui/material';
import Icon_Final_2 from '../../public/Icon_Final_2.jpg';
import { useGoogleLogin } from "@react-oauth/google";
import { errorOutput,  } from "../helpers/LoginFunctions";
import axios from 'axios';
import Stack from '@mui/material/Stack';
import { REACT_APP_API_URL, ROL_ADMINISTRADOR, ROL_COORDINADOR, ROL_EMPLEADOR, ROL_USUARIO_FCI } from "../constants";
import { ILoginToken } from "../types";
import jwtDecode from "jwt-decode";
import { useDispatch } from "react-redux";
import { initializeUserData } from "../context/slices/userSlice";
// import { useNavigate } from "react-router-dom";
import {CircularProgress} from "@mui/material";
import { AxiosError } from "axios";
import {toast, ToastContainer} from 'react-toastify';


export const Login = () => {
    const dispatch = useDispatch();
    const [mail, setMail] = useState('')
    const [password, setPassword] = useState('')
    const [entering, setEntering] =useState(false)
    // const [token, setToken] = useState('')
    // const navigate = useNavigate()
    const [errorMsg, setErrorMsg] = useState('');

    // const tokenAuxPrueba = localStorage.getItem('token');
    // console.log("Token: ", tokenAuxPrueba);
    const handleLoginPassword = async () => {
        try {
            const apiResPass = await axios.post(REACT_APP_API_URL + 'rolusuarios/obtener_token_password/', {
                correo: mail,
                password: password,
            });
            
            // console.log(apiResPass.data)
            // Guardamos el token en el local storage
            localStorage.setItem('token', apiResPass.data);
            localStorage.setItem("expire_time", `${Date.now() + 3600000}`)
            // verificamos que este correctamente guardado
                    
            const tokenAux = localStorage.getItem('token');
            // console.log("Token: ", tokenAux);
            // if(tokenAux !== '' && tokenAux !== null) setToken(tokenAux)

            let roleName = '';
            if (tokenAux) {
                const decodedToken: ILoginToken = jwtDecode(tokenAux);
                const { usuario, rol } = decodedToken;
                const { id_usuario, correo, nombre, apellido_m, apellido_p } = usuario;
                roleName = rol.nombre;
                dispatch(initializeUserData({ userId: id_usuario, roleId: rol.id_rol, email: correo, roleName: rol.nombre, userName: nombre + ' ' + apellido_p + ' ' + apellido_m }));
                
                // const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
                //     headers: { Authorization: `Bearer ${decodedToken}` },
                // }).then(res => res.data);
                // localStorage.setItem("profile_photo", userInfo.picture)
            }
            if (roleName == ROL_ADMINISTRADOR)
                window.location.href = '/facultades/mgmt';
            else if (roleName == ROL_USUARIO_FCI)
                window.location.href = '/valoraciones/index';
            else if (roleName == ROL_EMPLEADOR)
                window.location.href = '/alumnos/index';
            else if (roleName == ROL_COORDINADOR)
                window.location.href = '/cursos/index';
            else
                window.location.href = '/inicio';
        } catch (error) {
            if (error instanceof AxiosError){
                console.error("Error al iniciar sesión:", error);
                if (error.response && error.response.status === 401) {
                    setErrorMsg(error.response.data.error);
                }else if (error.response && error.response.status === 404) {
                    setErrorMsg(error.response.data.error);
                    toast.error('Usted no se encuentra registrado en nuestra base de datos. Por favor, comuníquese con su coordinador del curso')
                }
                 else {
                    setErrorMsg('Ocurrió un error al iniciar sesión.');
                }
            }
        }
    };
    
    const login = useGoogleLogin({
        onSuccess: async (response) => {
            // obtén el token de acceso
            const accessToken = response.access_token;
            // obtén el correo del usuario desde la API de Google People
            try {
                // Obtenemos el token
                try {
                    setEntering(true)
                    const url = REACT_APP_API_URL + 'rolusuarios/obtener_token/';
                    const apiRes = await axios.get(url, {
                        headers: {
                            'Token-Access': accessToken
                        }
                    });
                    // console.log(apiRes)

                    const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
                            headers: { Authorization: `Bearer ${response.access_token}` },
                        }).then(res => res.data);


                    // console.log(response)
                    // Guardamos el token en el local storage
                    localStorage.setItem('token', apiRes.data);
                    localStorage.setItem("expire_time", `${Date.now() + 3600000}`)
                    localStorage.setItem("profile_photo", userInfo.picture)

                    // verificamos que este correctamente guardado
                    
                    const tokenAux = localStorage.getItem('token');
                    // console.log("Token: ", tokenAux);
                    // if(tokenAux !== '' && tokenAux !== null) setToken(tokenAux)

                    let roleName = '';
                    if (tokenAux) {
                        const decodedToken: ILoginToken = jwtDecode(tokenAux);
                        const { usuario, rol } = decodedToken;
                        console.log(usuario)
                        const { id_usuario, correo, nombre, apellido_m, apellido_p } = usuario;
                        roleName = rol.nombre;
                        dispatch(initializeUserData({ userId: id_usuario, roleId: rol.id_rol, email: correo, roleName: rol.nombre, userName: nombre + ' ' + apellido_p + ' ' + apellido_m }));
                    }
                    if (roleName == ROL_ADMINISTRADOR)
                        window.location.href = '/facultades/mgmt';
                    else if (roleName == ROL_USUARIO_FCI)
                        window.location.href = '/valoraciones/index';
                    else if (roleName == ROL_EMPLEADOR)
                        window.location.href = '/alumnos/index';
                    else if (roleName == ROL_COORDINADOR)
                        window.location.href = '/cursos/index';
                    else
                        window.location.href = '/inicio';
                    // console.log(apiRes.data); // maneja la respuesta de la API
                } catch (error) {
                    setEntering(false)
                    if (error instanceof AxiosError){
                        console.error(error); // maneja cualquier error que ocurra al obtener el correo
                        if (error.response && error.response.status === 401) {
                            setErrorMsg(error.response.data.error);
                        }else if (error.response && error.response.status === 404) {
                            // setErrorMsg(error.response.data.error);
                            toast.error('Usted no se encuentra registrado en nuestra base de datos. Por favor, comuníquese con su coordinador del curso')
                        }
                         else {
                            setErrorMsg('Ocurrió un error al iniciar sesión.');
                        }
                    }
                }
            } catch (error) {
                setEntering(false)
                if (error instanceof AxiosError){
                    console.error(error); // maneja cualquier error que ocurra al obtener el correo
                    if (error.response && error.response.status === 401) {
                        setErrorMsg(error.response.data.error);
                    }else if (error.response && error.response.status === 404) {
                        // setErrorMsg(error.response.data.error);
                        toast.error('Usted no se encuentra registrado en nuestra base de datos. Por favor, comuníquese con su coordinador del curso')
                    }
                        else {
                        setErrorMsg('Ocurrió un error al iniciar sesión.');
                    }
                }
            }
        },
        onError: errorOutput



        
    })

    // useEffect(()=>{

    // }, [token])

    return(
        
        <>
        
            {/* <Grid container component="main" sx={{width:'100vw', minHeight: '100vh', height: '100%', margin: '-0px'}}> */}

                <Grid
                    container component="main"
                    // xs={24}
                    // sm={12}
                    direction="column"
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                        background: 'linear-gradient(180deg, #042354, #000111)',
                        backgroundRepeat: 'no-repeat',
                        backgroundColor: (t) =>
                        t.palette.mode === 'light' ? t.palette.grey[50] : t.palette.grey[900],
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        width:'100vw', height: '100vh', minWidth:'280px', minHeight: '600px'
                    }}
                >

                    <Grid item xs={2} sm={1} sx={{minWidth: '230px', width: '30%', height: '100%', backgroundColor: 'white', borderRadius: '1.5%'}}>
                        <Box
                            sx={{
                                my: 4,
                                mx: 4,
                                flexDirection: 'column',
                                // alignItems: 'left',
                                display: 'flex',
                                justifyContent: 'center'
                            }}
                        >
                            
                            {/* <Typography component="h1" variant="h2" sx={{marginTop: "0%"}}>
                                ¡Hola de nuevo!
                            </Typography> */}
                            <Box 
                                sx={{ 
                                    display: 'flex', 
                                    justifyContent: 'center', 
                                    alignItems: 'center',
                                    width: '100%', 
                                    height: '100%',
                                    marginTop: '0%' 
                                }}>
                                <img src={Icon_Final_2} alt="Logo" style={{ width: '50%' }} />
                            </Box>

                            {!entering ? (
                                <>
                                    <Button 
                                        variant="contained" 
                                        color="primary" 
                                        size="large"

                                        sx={{ 
                                            width: '100%', 
                                            marginTop: '8%', 
                                            textTransform: 'capitalize', 
                                            borderRadius: 1,
                                        }} 
                                        onClick={() => {login()}}
                                    >
                                        <img src="/Google.svg" width={18} height={18}>
                                            
                                        </img>
                                    
                                        &nbsp;&nbsp;&nbsp;Iniciar sesión con Google      
                                    </Button>
                                    <Stack direction="row" alignItems="center"spacing={5} sx={{ marginTop: '6%',}}>
                                        
                                        <hr
                                            style={{
                                                color: "grey",
                                                backgroundColor: "grey",
                                                height: 0.7,
                                                width: '40%'
                                            }}
                                        />

                                        <Typography variant="h6" sx={{marginTop: "0%"}}>
                                            O
                                        </Typography>

                                        <hr
                                            style={{
                                                color: "grey",
                                                backgroundColor: "grey",
                                                height: 0.7,
                                                width: '40%',
                                            }}
                                        />

                                    </Stack>
                                    <TextField
                                        size="small"
                                        // margin="normal"
                                        required
                                        fullWidth
                                        id="email"
                                        label="Correo Electrónico"
                                        name="email"
                                        autoComplete="email"
                                        autoFocus
                                        value={mail}
                                        onChange={(e)=>{setMail(e.target.value)}}
                                        sx={{ 
                                            marginTop: "7%",
                                            '& .MuiInputLabel-outlined': {
                                                fontSize: '0.95rem',  // Ajusta el tamaño de la fuente aquí
                                            }
                                        }}
                                    />
                                    <TextField
                                        size="small"
                                        // margin="normal"
                                        required
                                        fullWidth
                                        name="password"
                                        label="Contraseña"
                                        type="password"
                                        id="password"
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(e)=>{setPassword(e.target.value)}}
                                        sx={{ 
                                            marginTop: "5%",
                                            '& .MuiInputLabel-outlined': {
                                                fontSize: '0.95rem',  // Ajusta el tamaño de la fuente aquí
                                            }
                                        }}
                                    />
                                    <Typography 
                                        color="error" 
                                        variant="body2" 
                                        sx={{ minHeight: '1.5em', marginTop: '0.5em' }}
                                    >
                                        {errorMsg}
                                    </Typography>          
                                    <Button
                                        variant="outlined"
                                        size="large"
                                        sx={{
                                            width: '100%',
                                            textTransform: 'capitalize',
                                            marginTop: "5%",
                                            borderRadius: 1,
                                            // width: '40%'
                                        }}
                                        onClick={() => {handleLoginPassword()}}
                                    >
                                        Ingresar
                                    </Button>
                                </>) : 
                                (<>
                                    <Box sx={{width: '100%', marginTop: '10%', display: 'flex', justifyContent: 'center'}}> 
                                        <CircularProgress /> 
                                    </Box>
                                    <Typography component="h1" variant="h5" sx={{width: '100%', marginTop: '2%', display: 'flex', justifyContent: 'center'}}>
                                            Ingresando
                                    </Typography>
                                </>)}
                            

                        </Box>
                    </Grid>
                
                </Grid>
                <ToastContainer/>

            {/* </Grid> */}
        </>
    )
}