import { useEffect, useState } from 'react';
import { useNode } from "@craftjs/core";
import { Box, TextField, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { updateDesignData } from '../../../context/slices/formSlice';

interface ILabelComponent {
  name?: string,
  label?: string
}

export const LabelComponent = ({
  name = 'Etiqueta',
  label = ''
}: ILabelComponent) => {
  const {
    connectors: { connect, drag },
    selected,
    id
  } = useNode((node) => ({
    selected: node.events.selected
  }));

  const { isDesign } = useSelector((state: any) => state.form);

  const dispatch = useDispatch();
  const [hovered, setHovered] = useState<boolean>(false);

  return (
    <div
      ref={(ref: any) => isDesign ? connect(drag(ref!)) : connect(ref!)}
      style={{
        padding: 10,
        marginBottom: 5,
        borderRadius: '10px',
        border: ((selected || hovered) && isDesign) ? '1px dashed gray' : 'none'
      }}
      onMouseEnter={() => { if(isDesign) setHovered(true) }}
      onMouseLeave={() => { if(isDesign) setHovered(false) }}
    >
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
        <Box sx={{ width: 'calc(100% - 30px)'}}>
          <Typography sx={{ mb: 1, fontWeight: 600, overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</Typography>
        </Box>
      </Box>
    </div>
  )
}

const LabelSettings = () => {
  const {
    actions: { setProp },
    label
  } = useNode<{ props: Record<string, any>; [x: string]: any }>((node) => ({
      ...node.data.props,
      props: node.data.props,
  }));

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Etiqueta'}</Typography>
        <TextField
          value={label}
          onChange={(e) => setProp((props: ILabelComponent) => (props.label = e.target?.value))}
          variant="outlined"
          color="primary"
          fullWidth
          size="small"
          multiline
          minRows={2}
        />
      </Box>
    </Box>
  )
}

const defaultLabelComponentProps: ILabelComponent = {
  name: 'Etiqueta',
  label: 'Etiqueta'
}

LabelComponent.craft = {
  props: defaultLabelComponentProps,
  related: {
    toolbar: LabelSettings
  }
}