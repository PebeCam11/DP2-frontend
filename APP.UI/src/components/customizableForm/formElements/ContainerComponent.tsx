import React, { useState } from 'react'
import { useNode } from '@craftjs/core'
import { Box, Paper, Slider, TextField, ToggleButton, Typography } from '@mui/material';
import { useSelector } from 'react-redux';

interface IContainerComponent {
  name?: string;
  children?: any;
  padding?: number;
  mainCanvas?: boolean;
}

export const ContainerComponent = ({
  name = 'Contenedor',
  children,
  padding = 0
}: IContainerComponent) => {
  const {
    connectors: { connect, drag },
    selected
  } = useNode((node) => ({
    selected: node.events.selected
  }));

  const { isDesign } = useSelector((state: any) => state.form);

  return (
    <Paper
      ref={(ref: any) => isDesign ? connect(drag(ref!)) : connect(ref!)}
      style={{
        width: '100%',
        backgroundColor: 'white',
        minHeight: '30px',
        borderRadius: '10px',
        padding,
        boxSizing: 'border-box'
      }}
    >
      {children}
    </Paper>
  )
}

const ContainerSettings = () => {
  const {
    actions: { setProp },
    padding
  } = useNode<{ props: Record<string, any>; [x: string]: any }>((node) => ({
      ...node.data.props,
      props: node.data.props,
  }));

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 1, fontWeight: 600 }}>{'Padding'}</Typography>
        <Slider
          value={padding}
          onChange={(_, newValue) => setProp((props: IContainerComponent) => (props.padding = newValue as number))}
        />
      </Box>
    </Box>
  )
}

const defaultContainerComponentProps: IContainerComponent = {
  name: 'Contenedor',
  padding: 25
}

ContainerComponent.craft = {
  props: defaultContainerComponentProps,
  related: {
    toolbar: ContainerSettings
  }
}