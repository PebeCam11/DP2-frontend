import React, { useEffect, useState } from 'react'
import { useNode } from '@craftjs/core'
import { Box, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { FaInfo } from 'react-icons/fa';
import colorConfigs from '../../../configs/colorConfigs';
import { updateDesignData } from '../../../context/slices/formSlice';

interface IDateComponent {
  name?: string;
  label?: string;
  isDate?: boolean;
  isTime?: boolean;
  tooltip?: boolean;
  tooltipText?: string;
}

export const DateComponent = ({
  name = 'Fecha',
  label = '',
  isDate = true,
  isTime = false,
  tooltip = false,
  tooltipText = ''
}: IDateComponent) => {
  const {
    connectors: { connect, drag },
    selected,
    id
  } = useNode((node) => ({
    selected: node.events.selected
  }));

  const { isDesign, initialData, isReadOnly } = useSelector((state: any) => state.form);

  const dispatch = useDispatch();
  const [hovered, setHovered] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [firstLoad, setFirstLoad] = useState<number>(2);

  useEffect(() => {
    dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'DATE' }, actionType: 'EDIT' }));
  }, [dispatch, label]);

  useEffect(() => {
    if (firstLoad > 0) {
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'DATE', respuesta: value }, actionType: 'EDIT', isUserChange: initialData?.find((d: any) => d.componente_ref == id)?.respuesta === undefined }));
      setFirstLoad((prev) => prev-1);
    }
    else
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'DATE', respuesta: value }, actionType: 'EDIT', isUserChange: true }));
  }, [dispatch, value]);

  useEffect(() => {
    setValue(initialData.find((d: any) => d.componente_ref == id)?.respuesta ?? '');
  }, [dispatch, initialData]);

  useEffect(() => {
    return () => {
      dispatch(updateDesignData({ updatedInput: { componente_ref: id }, actionType: 'DELETE' }));
    }
  }, [])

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
        {tooltip && 
        <Box sx={{ width: '30px'}}>
          <Tooltip title={tooltipText}>
            <Box sx={{ width: '15px', height: '15px', borderRadius: '10px', backgroundColor: colorConfigs.primary, color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '8px' }}>
              <FaInfo />
            </Box>
          </Tooltip>
        </Box>}
      </Box>
      <TextField
        value={ value }
        onChange={(e: any) => { setValue(e.target?.value) }}
        variant="outlined"
        color="primary"
        fullWidth
        size="small"
        type={isDate && isTime ? 'datetime-local' : isDate ? 'date' : 'time'}
        disabled={isReadOnly}
      />
    </div>
  )
}

const DateSettings = () => {
  const {
    actions: { setProp },
    label,
    isDate,
    isTime,
    tooltip,
    tooltipText
  } = useNode<{ props: Record<string, any>; [x: string]: any }>((node) => ({
      ...node.data.props,
      props: node.data.props,
  }));
  
  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600, overflowWrap: 'break-word' }}>{'Etiqueta'}</Typography>
        <TextField
          value={label}
          onChange={(e) => setProp((props: IDateComponent) => (props.label = e.target?.value))}
          variant="outlined"
          color="primary"
          fullWidth
          size="small"
          multiline
          minRows={2}
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{'¿Es tipo fecha?'}</Typography>
        <Switch
          checked={isDate}
          onChange={(e) => { if(isDate && !isTime) return; setProp((props: IDateComponent) => (props.isDate = e.target?.checked)); }}
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{'¿Es tipo hora?'}</Typography>
        <Switch
          checked={isTime}
          onChange={(e) => { if(isTime && !isDate) return; setProp((props: IDateComponent) => (props.isTime = e.target?.checked)); }}
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{'¿Añadir tooltip?'}</Typography>
        <Switch
          checked={tooltip}
          onChange={(e) => setProp((props:IDateComponent) => (props.tooltip = e.target?.checked))}
        />
      </Box>
      {tooltip ?
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Texto del tooltip'}</Typography>
          <TextField
            value={tooltipText}
            onChange={(e) => setProp((props: IDateComponent) => (props.tooltipText = e.target?.value))}
            variant="outlined"
            color="primary"
            fullWidth
            size="small"
            multiline
            minRows={2}
          />
        </Box> : null
      }
    </Box>
  )
}

const defaultDateComponentProps: IDateComponent = {
  name: 'Fecha',
  label: 'Fecha',
  isDate: true,
  isTime: false,
  tooltip: false,
  tooltipText: ''
}

DateComponent.craft = {
  props: defaultDateComponentProps,
  related: {
    toolbar: DateSettings
  }
}