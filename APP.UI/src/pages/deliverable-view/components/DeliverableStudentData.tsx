import React from 'react';
import { Box, Typography } from '@mui/material';

export const DeliverableStudentData = ({code = "", name = "", p_name = "", m_name = "", grade = "", maxGrade = "", status = "", calificable = "", revStatus = ""}) => {
    let colorStatus
    const gradeNoNull = `${grade !== 'null' ? grade : "-"}/${maxGrade}`

    switch (status) {
        case "OBSERVADO":
            colorStatus = "#C11D1D"
            break;
        case "ASIGNADO":
            colorStatus = "#F0AE19"
            break;
        case "ENTREGADO":
            colorStatus = "#0A819B"
            break;
        case "PLAZO VENCIDO":
            colorStatus = "#949BA6"
            break;
        case "APROBADO":
            colorStatus = "#0A819B"
            break;
        case "REVISADO":
            colorStatus = "#19AF66"
            break;
        default:
            break;
    }

    return(
        <>
            <Box
                sx={{
                display:"flex", 
                flexDirection:"row",
                width: '100%',
                marginTop: '8px',
                marginBottom: '8px',
            }}>
                 <Typography sx={{display: 'flex', justifyContent: 'center', width:'8%'}}>
                    {code}
                </Typography>

                <Typography sx={{width:'40%', marginLeft: '7%'}}>
                    {name} {p_name} {m_name}
                </Typography>

                <Typography sx={{width:'22.5%', justifyContent:'center', display: 'flex'}}>
                    
                    {calificable === "true" ? gradeNoNull : revStatus }
                </Typography>

                <Box sx={{display: 'flex', justifyContent: 'center', width: '12%', marginLeft: '10.5%'}}>
                    <Typography sx={{
                        border: 2, 
                        borderRadius: 1,
                        marginTop: "0%", 
                        display: 'flex', 
                        justifyContent: 'center', 
                        width: '75%',
                        color: colorStatus,
                        fontWeight: 'bold',
                        fontSize: 10
                    }}>
                        {status}
                    </Typography>
                </Box>
                    
            </Box>

        </>
    )
}