import { Navigate, Outlet } from "react-router-dom";

interface IProtectedRoute {
    token: string;
}

export const ProtectedRoute = ({ token }: IProtectedRoute) => {
    return token ? <Outlet/> : <Navigate to = {'/Login'} />
}