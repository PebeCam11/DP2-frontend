import React from 'react'
import { Element, useEditor } from '@craftjs/core';
import { TextFieldComponent } from './formElements/TextFieldComponent';
import { Box, Button, Grid, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import { ContainerComponent } from './formElements/ContainerComponent';
import colorConfigs from '../../configs/colorConfigs';
import { DateComponent } from './formElements/DateComponent';
import { DropdownComponent } from './formElements/DropdownComponent';
import { FaKeyboard, FaCalendar, FaCaretDown, FaParagraph, FaAlignLeft, FaCheck, FaSlash, FaFile, FaStar } from 'react-icons/fa';
import { LabelComponent } from './formElements/LabelComponent';
import { RichTextComponent } from './formElements/RichTextComponent';
import { CheckboxComponent } from './formElements/CheckboxComponent';
import { DividerComponent } from './formElements/DividerComponent';
import { FileComponent } from './formElements/FileComponent';
import { AssessmentComponent } from './formElements/AssessmentComponent';
import { IUserData } from '../../context/slices/userSlice';
import { useSelector } from 'react-redux';
import { ROL_COORDINADOR } from '../../constants';

interface IComponent {
  component: JSX.Element,
  tooltipText: string,
  icon: () => JSX.Element
}

export const Toolbox = () => {
  const { connectors, query } = useEditor();
  const { roleName }: IUserData = useSelector((state: any) => state.user);

  const components: IComponent[] = [
    {
      component: <TextFieldComponent />,
      tooltipText: 'Texto',
      icon: FaKeyboard
    },
    {
      component: <DateComponent isDate={true}/>,
      tooltipText: 'Fecha',
      icon: FaCalendar
    },
    {
      component: <DropdownComponent />,
      tooltipText: 'Combobox',
      icon: FaCaretDown
    },
    {
      component: <LabelComponent />,
      tooltipText: 'Etiqueta',
      icon: FaParagraph
    },
    {
      component: <RichTextComponent />,
      tooltipText: 'Texto enriquecido',
      icon: FaAlignLeft
    },
    {
      component: <CheckboxComponent />,
      tooltipText: 'Checkbox',
      icon: FaCheck
    },
    {
      component: <DividerComponent />,
      tooltipText: 'Divisor',
      icon: FaSlash
    },
    {
      component: <FileComponent />,
      tooltipText: 'Subida de archivos',
      icon: FaFile
    },
    {
      component: <AssessmentComponent />,
      tooltipText: 'Valoración',
      icon: FaStar
    }
  ]

  return (
    <Paper sx={{ mb: 3, backgroundColor: 'white', p: 2, borderRadius: '10px', justifyContent: 'center' }}>
      <Box>
        <Typography sx={{ mb: 1, fontWeight: 600 }}>{'Componentes'}</Typography>
      </Box>
      <Box>
        <Grid container spacing={1.5}>
          {
            components.map(({ component, tooltipText, icon: Icon }) => {
              if (tooltipText == 'Valoración' && roleName != ROL_COORDINADOR) return (<></>);
              return (<Grid item>
                <Tooltip title={ tooltipText }>
                  <IconButton
                    sx={{ backgroundColor: colorConfigs.primary, color: 'white', cursor: 'pointer', width: '29px', height: '29px', "&:hover": { color: colorConfigs.primary } }}
                    ref={(ref: any) =>
                      connectors.create(
                          ref!,
                          component
                      )
                    }
                  >
                    <Icon/>
                  </IconButton>
                </Tooltip>
              </Grid>
            )})
          }
        </Grid>
      </Box>
    </Paper>
  )
}