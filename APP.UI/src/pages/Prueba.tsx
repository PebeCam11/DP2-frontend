import { Box, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import React, { useEffect, useState } from 'react'
import axios from 'axios';

type Usuario = {
    id_usuario: number;
    nombre: string;
    apellido_p: string;
    correo: string;
};

export const Prueba = () => {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);

    useEffect(() => {
        // Obtén el token del localStorage.
        const token = localStorage.getItem('token');
        console.log("Token: ", token);
        axios.get('http://localhost:8000/api/usuarios', {
            // Envia el token en los headers del request.
            headers: {
                'Token-Access': token
            }
        })
        .then((response) => {
            setUsuarios(response.data);
        })
        .catch((error) => {
            console.error(error);
        });
    }, []);

    return (
        <>
        <Box sx={{ minWidth: 650 }}>
            <Table>
            <TableHead>
                <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Apellido</TableCell>
                <TableCell>Correo Electrónico</TableCell>
                {/* Agrega aquí más celdas si tienes más campos */}
                </TableRow>
            </TableHead>
            <TableBody>
                {usuarios.map((usuario) => (
                <TableRow key={usuario.id_usuario}>
                    <TableCell>{usuario.id_usuario}</TableCell>
                    <TableCell>{usuario.nombre}</TableCell>
                    <TableCell>{usuario.apellido_p}</TableCell>
                    <TableCell>{usuario.correo}</TableCell>
                    {/* Agrega aquí más celdas si tienes más campos */}
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </Box>
        </>
    )
}