import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'
import routes from './routes/routes'
import { ThemeProvider } from '@mui/material'
import { theme } from './themes/mainTheme'
import 'react-toastify/dist/ReactToastify.min.css';
import { Provider } from 'react-redux'
import store from './context/store'
import { Login } from './pages/Login'
import { ProtectedRoute } from './components/ProtectedRoute'
import { LoadProperties } from './pages/LoadProperties'
import { ErrorPage } from './pages/ErrorPage'
import { ILoginToken } from './types'
import jwtDecode from 'jwt-decode'
import { PortalPublicationPage } from './pages/portal/PortalPublicationPage'
import { PortalMainPage } from './pages/portal/PortalMainPage'

function App() {
  
  return (
    <Provider store={store}>
      <ThemeProvider theme={ theme }>
        <LoadProperties />
        <BrowserRouter>
          <Routes>
            <Route path="/Login" element={<Login />} />
            <Route path="/portal" element={<PortalMainPage />} />
            <Route path="/portal/:idPublication/view" element={<PortalPublicationPage />} />
            {/* Colocar usuario */}
            <Route element={<ProtectedRoute token={localStorage.getItem('token') ?? ''} />} >
              <Route path='/' element={<MainLayout/>}>
              {
                routes.map(({ path, component: Component, childRoutes, isTab, roles }) => {
                  const lsToken = localStorage.getItem('token');
                  let roleName = '';
                  if (lsToken) {
                    const decodedToken: ILoginToken = jwtDecode(lsToken);
                    const { rol } = decodedToken;
                    roleName = rol.nombre;
                  }
                  return (
                    <>
                    { roles?.find((r) => r == roleName) ?
                      <>
                        { !isTab ?
                          <>
                            {Component !== undefined &&
                              <Route path={ path } element={ <Component /> } />}
                          </> :
                          <>
                            { childRoutes?.map(({ path, component: Component }) => {
                                return (
                                  <>
                                    {Component !== undefined &&
                                      <Route path={ path } element={ <Component /> } />}
                                  </>
                                )
                              })
                            }
                          </> }
                        </> :
                        <Route path={ path } element={ <ErrorPage /> } />
                      }
                    </>
                  )
                })
              }
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  )
}

export default App
