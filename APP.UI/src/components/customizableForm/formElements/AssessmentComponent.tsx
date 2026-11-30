import { useEffect, useState } from 'react';
import { useNode } from "@craftjs/core";
import { Box, TextField, Typography, Tooltip, Switch, Rating } from '@mui/material';
import { useDispatch, useSelector } from "react-redux";
import { updateDesignData } from '../../../context/slices/formSlice';
import { FaInfo } from 'react-icons/fa';
import colorConfigs from '../../../configs/colorConfigs';

interface IAssessmentComponent {
  name?: string;
  label?: string;
  tooltip?: boolean;
  tooltipText?: string;
}

export const AssessmentComponent = ({
  name = 'Etiqueta',
  label = '',
  tooltip = false,
  tooltipText = ''
}: IAssessmentComponent) => {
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
  const [value, setValue] = useState<number>(0);
  const [firstLoad, setFirstLoad] = useState<boolean>(true);

  useEffect(() => {
    dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'VALORACION' }, actionType: 'EDIT' }));
  }, [dispatch, label]);

  useEffect(() => {
    if (firstLoad) {
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'VALORACION', respuesta: value }, actionType: 'EDIT', isUserChange: initialData?.find((d: any) => d.componente_ref == id)?.respuesta === undefined }));
      setFirstLoad(false);
    }
    else
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'VALORACION', respuesta: value }, actionType: 'EDIT', isUserChange: true }));
  }, [dispatch, value]);

  useEffect(() => {
    setValue(initialData.find((d: any) => d.componente_ref == id)?.respuesta ?? 0);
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
      <Rating
        disabled={isReadOnly}
        name="simple-controlled"
        value={value}
        onChange={(event, newValue) => {
          setValue(newValue ?? 0);
        }}
      />
    </div>
  )
}

const AssessmentSettings = () => {
  const {
    actions: { setProp },
    label,
    tooltip,
    tooltipText
  } = useNode<{ props: Record<string, any>; [x: string]: any }>((node) => ({
      ...node.data.props,
      props: node.data.props,
  }));

  return (
    <Box>
      <Typography sx={{ mb: 2 }}>
        Este componente está diseñado para facilitar la obtención de valoraciones del 1 al 5, las cuales se utilizarán para generar estadísticas relevantes. Su uso debe limitarse exclusivamente a la definición de categorías que se presentarán en el dashboard del resumen de empresas, así como en documentos específicos, tales como el informe final. Es importante señalar que estas respuestas no se incluirán en el documento generado que posteriormente será sometido a validación por parte de los empleadores.
      </Typography>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Etiqueta'}</Typography>
        <TextField
          value={label}
          onChange={(e) => setProp((props: IAssessmentComponent) => (props.label = e.target?.value))}
          variant="outlined"
          color="primary"
          fullWidth
          size="small"
          multiline
          minRows={2}
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{'¿Añadir tooltip?'}</Typography>
        <Switch
          checked={tooltip}
          onChange={(e) => setProp((props: IAssessmentComponent) => (props.tooltip = e.target?.checked))}
        />
      </Box>
      {tooltip ?
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Texto del tooltip'}</Typography>
          <TextField
            value={tooltipText}
            onChange={(e) => setProp((props: IAssessmentComponent) => (props.tooltipText = e.target?.value))}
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

const defaultAssessmentComponentProps: IAssessmentComponent = {
  name: 'Valoración',
  label: 'Valoración',
  tooltip: false,
  tooltipText: ''
}

AssessmentComponent.craft = {
  props: defaultAssessmentComponentProps,
  related: {
    toolbar: AssessmentSettings
  }
}