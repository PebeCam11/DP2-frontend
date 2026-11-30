import { useNode } from "@craftjs/core";
import { Box, Button, Checkbox, FormControlLabel, FormGroup, IconButton, Paper, Switch, TextField, Tooltip, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { FaInfo, FaTrash } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import colorConfigs from "../../../configs/colorConfigs";
import { toast } from 'react-toastify';
import { IKeyword, updateDesignData } from "../../../context/slices/formSlice";
import { IUserData } from "../../../context/slices/userSlice";
import { ROL_COORDINADOR } from "../../../constants";
import Select from 'react-select';

interface ICheckboxComponent {
  name?: string;
  label?: string;
  options?: string[];
  tooltip?: boolean;
  tooltipText?: string;
  analysisEnabled?: boolean;
  analysisType?: { label: string; value: string; };
  keywords?: { label: string; value: string; }[];
}

export const CheckboxComponent = ({
  name = 'Caja de texto',
  label = '',
  options = [],
  tooltip = false,
  tooltipText = '',
  analysisEnabled = false,
  analysisType = { label: 'Seleccione un tipo', value: '' },
  keywords = []
}: ICheckboxComponent) => {
  const {
    connectors: { connect, drag },
    selected,
    id
  } = useNode((node) => ({
    selected: node.events.selected
  }));

  const { isDesign, initialData, isReadOnly, showAnalysis } = useSelector((state: any) => state.form);

  const dispatch = useDispatch();
  const [hovered, setHovered] = useState<boolean>(false);
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [firstLoad, setFirstLoad] = useState<number>(2);
  const [keywordAnalysis, setKeywordAnalysis] = useState<IKeyword[]>([]);

  useEffect(() => {
    dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'CHECKBOX', opciones: options }, actionType: 'EDIT' }));
  }, [dispatch, label, options]);

  useEffect(() => {
    dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'CHECKBOX', opciones: options, requiere_analisis: analysisEnabled, tipo_analisis: analysisType.value, keywords: keywords.map((k) => (k.value)) }, actionType: 'EDIT' }));
  }, [dispatch, analysisEnabled, analysisType, keywords])

  useEffect(() => {
    if (firstLoad > 0) {
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'CHECKBOX', respuesta: selectedValues, opciones: options }, actionType: 'EDIT' }));
      setFirstLoad((prev) => prev-1);
    }
    else
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'CHECKBOX', respuesta: selectedValues, opciones: options }, actionType: 'EDIT', isUserChange: true }));
  }, [dispatch, selectedValues]);

  useEffect(() => {
    setSelectedValues(JSON.parse((initialData.find((d: any) => d.componente_ref == id)?.respuesta ?? '[]').replaceAll(/'/g, '"')) ?? []);
    setKeywordAnalysis(initialData.find((d: any) => d.componente_ref == id)?.keyword_analisis ?? []);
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
      <FormGroup aria-label="position">
        {options.map((o: string, index: number) => {
          return (
            <FormControlLabel
              key={index}
              sx={{ width: '100%' }}
              value="end"
              control={
                <Checkbox
                  disabled={isReadOnly}
                  checked={!!selectedValues.find((sv) => sv == o)}
                  onChange={(e) => {
                    if (e.target?.checked == true)
                      setSelectedValues((sv) => ([ ...sv, o]));
                    else
                      setSelectedValues((sv) => (sv.filter((s) => s != o)));
                  }}
                />
              }
              label={
                <Typography sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  { o }
                </Typography>
              }
              labelPlacement="end"
            />
          )
        })}
      </FormGroup>
      {showAnalysis && analysisEnabled &&
        <Paper sx={{ my: 2, backgroundColor: 'white', p: 2, borderRadius: '10px', justifyContent: 'center' }}>
          <Typography sx={{ mb: 1, fontWeight: 600 }}>{analysisType.label}</Typography>
          {keywordAnalysis.map((k) => (
            <Box key={k.id_keyword} sx={{ mb: 1 }}>
              <Typography sx={{ mb: 1, fontWeight: 600 }}>#{k.nombre}</Typography>
              <Typography sx={{ overflowWrap: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k.texto}</Typography>
            </Box>
          ))
          }
        </Paper>
      }
    </div>
  )
}

const CheckboxSettings = () => {
  const {
    actions: { setProp },
    label,
    options,
    tooltip,
    tooltipText,
    analysisEnabled,
    analysisType,
    keywords
  } = useNode<{ props: Record<string, any>; [x: string]: any }>((node) => ({
      ...node.data.props,
      props: node.data.props,
  }));

  const { roleName }: IUserData = useSelector((state: any) => state.user);
  const [newOption, setNewOption] = useState<string>('');
  const [newKeyword, setNewKeyword] = useState<string>('');
  const anTypes: { label: string; value: string; }[] = [
    { value: '', label: 'Seleccione un tipo' },
    { value: 'RESUMEN', label: 'Resumen' },
    { value: 'SENTIMIENTO', label: '¿Qué siente?' },
    { value: 'HACE', label: '¿Qué hace?' },
    { value: 'DICE', label: '¿Qué dice?' },
    { value: 'TEMA', label: '¿Sobre qué tema habla?' },
    { value: 'OPINIÓN', label: '¿Qué opinión tiene de?' }
  ];

  const handleDeleteOption = (label: string) => {
    setProp((props: ICheckboxComponent) => (props.options = options.filter((op: string) => op != label)));
  }

  const handleDeleteKeyword = (label: string) => {
    setProp((props: ICheckboxComponent) => (props.keywords = keywords.filter((op: any) => op.label != label)));
  }

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Etiqueta'}</Typography>
        <TextField
          value={label}
          onChange={(e) => setProp((props: ICheckboxComponent) => (props.label = e.target?.value))}
          variant="outlined"
          color="primary"
          fullWidth
          size="small"
          multiline
          minRows={2}
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Opciones'}</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <TextField
            value={newOption}
            onChange={(e) => setNewOption(e.target?.value)}
            variant="outlined"
            color="primary"
            fullWidth
            size="small"
          />
          <Button 
            variant="contained"
            color="primary"
            onClick={() => {
              if (!newOption) {
                toast.warn('Debe ingresar por lo menos un caracter para la opción');
                return;
              }
              if (options.find((op: string) => op == newOption)) {
                toast.warn('Ya existe una opción con esa descripción');
                return;
              }
              if (options)
                setProp((props: ICheckboxComponent) => (props.options = [ ...options, newOption ]));
              setNewOption('');
            }}
          > Añadir </Button>
        </Box>
        <Box sx={{ mt: 2 }}>
          {
            options.map((o: string, index: number) => (
              <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${colorConfigs.info}`, py: 0.5 }}>
                <Box sx={{ mb: 0.5, p: 1, overflowWrap: 'break-word', width: '80%' }}>
                  { o }
                </Box>
                <Box>
                  <IconButton sx={{ fontSize: '15px', color: 'red' }} onClick={() => handleDeleteOption(o)}>
                    <FaTrash />
                  </IconButton>
                </Box>
              </Box>
            ))
          }
        </Box>
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{'¿Añadir tooltip?'}</Typography>
        <Switch
          checked={tooltip}
          onChange={(e) => setProp((props:ICheckboxComponent) => (props.tooltip = e.target?.checked))}
        />
      </Box>
      {tooltip ?
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Texto del tooltip'}</Typography>
          <TextField
            value={tooltipText}
            onChange={(e) => setProp((props: ICheckboxComponent) => (props.tooltipText = e.target?.value))}
            variant="outlined"
            color="primary"
            fullWidth
            size="small"
            multiline
            minRows={2}
          />
        </Box> : null
      }

      {/* TEXT ANALYSIS */}
      {roleName == ROL_COORDINADOR && 
        <>
          <Box sx={{ mb: 2 }}>
            <Typography sx={{ fontWeight: 600 }}>{'¿Desea realizar análisis de texto?'}</Typography>
            <Switch
              checked={analysisEnabled}
              onChange={(e) => setProp((props: ICheckboxComponent) => (props.analysisEnabled = e.target?.checked))}
            />
          </Box>
          <>
          {analysisEnabled &&
            <>
              <Box sx={{ mb: 2 }}>
                <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Tipo de análisis'}</Typography>
                <Select
                  value={analysisType}
                  onChange={(e: any) => setProp((props: ICheckboxComponent) => (props.analysisType = e))}
                  options={anTypes}
                  placeholder='Seleccione un tipo'
                  noOptionsMessage={() => (<>{ 'No hay opciones' }</>)}
                />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography>
                  Para el tipo de análisis seleccionado, ingrese las palabras clave relevantes para facilitar la búsqueda y el enfoque del análisis del texto. Recuerde ingresar palabras referentes a la información que se mostrará en el dashboard de las empresas.
                </Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Palabras clave'}</Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <TextField
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target?.value)}
                    variant="outlined"
                    color="primary"
                    fullWidth
                    size="small"
                  />
                  <Button 
                    variant="contained"
                    color="primary"
                    onClick={() => {
                      if (!newKeyword) {
                        toast.warn('Debe ingresar por lo menos un caracter para la palabra clave');
                        return;
                      }
                      if (keywords.find((op: any) => op.label == newKeyword)) {
                        toast.warn('Ya existe una palabra clave con ese nombre');
                        return;
                      }
                      if (keywords)
                        setProp((props: ICheckboxComponent) => (props.keywords = [ ...keywords, { label: newKeyword, value: newKeyword } ]));
                      setNewKeyword('');
                    }}
                  > Añadir </Button>
                </Box>
                <Box sx={{ mt: 2 }}>
                  {
                    keywords.map((o: any, index: number) => (
                      <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${colorConfigs.info}`, py: 0.5 }}>
                        <Box sx={{ mb: 0.5, p: 1, overflowWrap: 'break-word', width: '80%' }}>
                          { o.label }
                        </Box>
                        <Box>
                          <IconButton sx={{ fontSize: '15px', color: 'red' }} onClick={() => handleDeleteKeyword(o.label)}>
                            <FaTrash />
                          </IconButton>
                        </Box>
                      </Box>
                    ))
                  }
                </Box>
              </Box>
            </>}
          </>
        </>}
    </Box>
  )
}

const defaultCheckboxComponentProps: ICheckboxComponent = {
  name: 'Checkbox',
  label: 'Checkbox',
  options: [],
  tooltip: false,
  tooltipText: '',
  analysisEnabled: false,
  analysisType: { label: 'Seleccione un tipo', value: '' },
  keywords: []
}

CheckboxComponent.craft = {
  props: defaultCheckboxComponentProps,
  related: {
    toolbar: CheckboxSettings
  }
}