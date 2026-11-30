import { Box, Button, Checkbox, FormControlLabel, FormGroup, IconButton, TextField, Typography } from "@mui/material";
import { useState, useEffect, useCallback } from "react";
import { panelStyles } from "../../../../styles/panelStyles";
import { FieldType, IField, PanelType } from "../../../../types";
import { FaTimes } from "react-icons/fa";
import Select from 'react-select'

interface IPanelComponent {
  object: any|undefined;
  isOpen: boolean;
  onCreate: (object: any) => void;
  onEdit: (object: any) => void;
  fields: IField[];
  genre: 'M'|'F' | 'O';
  name: string;
  type: PanelType;
  handlePanel: (open: boolean) => void;
  handleDeselect: () => void;
}   

export const PanelComponent = <T,>(props: IPanelComponent) => {
  const [ openPanel, setOpenPanel ] = useState<boolean>(props.isOpen);
  const [ object, setObject ] = useState<any|undefined>(props.object ? props.object : props.fields.reduce((o, key) => Object.assign(o, {[key.name]: ''}), {}));
  const [ type, setType ] = useState<PanelType>(props.type);
  const [ fields, setFields ] = useState<IField[]>(props.fields);
  const [ errors, setErrors ] = useState<{ fieldName: string; text: string }[]>([]);

  useEffect(() => {
    setOpenPanel(props.isOpen);
    setFields(props.fields);
    setObject(props.object ?? {});
    getDropdownsOptions(props.fields);
    setType(props.type);
    setErrors([]);
  }, [props.isOpen, props.fields, props.object, props.type])

  const escFunction = useCallback((event: any) => {
    if (event.key === "Escape") {
      props.handlePanel(false);
      props.handleDeselect();
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", escFunction, false);
    return () => {
      document.removeEventListener("keydown", escFunction, false);
    };
  }, [escFunction]);

  const getDropdownsOptions = (_fields: IField[]) => {
    let choiceFields = _fields.filter((f) => f.type == FieldType.SingleChoice);

    Promise.all(choiceFields.map(cf => {
      return cf.optionsConfig!.getOptions()
        .then(response => {
          return { cf, data: response.data };
        });
    })).then((response: any) => {
      let _fields = [...props.fields];
      response.forEach(({ cf, data }: any) => {
        let _options = data;
        _fields = _fields.map((f) => {
          return f.name != cf.name ? f : { 
            ...cf,
            optionsConfig: { 
              ...cf.optionsConfig!,
              options: _options.map((op: any) => 
                ({ 
                  value: op[cf.optionsConfig!.optionsId], 
                  label: typeof cf.optionsConfig!.optionsText == 'string' 
                    ? op[cf.optionsConfig!.optionsText]
                    : cf.optionsConfig!.optionsText.reduce(function(pre: any, cur: any) {
                        return pre.concat(op[cur] + ' ');
                      })
                }))
            }
          }
        });
      })
      setFields(_fields);
    });
  }

  const handleSubmit = async(e: any) => {
    e.preventDefault();

    let isValid = true;
    let _errors: { fieldName: string, text: string }[] = [];
    fields.forEach((f: IField) => {
      if (!object[f.name] && f.required) {
        isValid = false;
        _errors = [ ..._errors, { fieldName: f.name, text: 'El campo es obligatorio' }];
        return;
      }
      if (f.validation) {
        let errorMessage = f.validation(object[f.name]);
        if (errorMessage) {
          isValid = false;
          _errors = [ ..._errors, { fieldName: f.name, text: errorMessage }];
        }
      }
    });

    if (_errors.length > 0) setErrors(_errors);
    
    if (!isValid) return;
    if (type == PanelType.edit) {
      if(props.genre == 'O'){
        const roles_chosen: number[] = [];
        object['roles_id'].map((r: any) => {
          object['roles_lista'].forEach((rl: any) => {
            if(rl === r.nombre)
              roles_chosen.push(r.id_rol);
          })
        });
        object['roles'] = roles_chosen;
      }
      props.onEdit(object);
      props.handlePanel(false);
      props.handleDeselect();
    }
    else {
      props.onCreate(object);
      props.handlePanel(false);
    }
  }

  return (
    <>
      <Box
        sx={{ ...panelStyles.panel, ...(openPanel && panelStyles.panelOpen) }}
        display="flex"
        flexDirection="column"
      >
        <Box sx={{ paddingLeft: 3.5, paddingRight: 3.5, overflowY: 'auto', height: '100%', scrollbarWidth: 0 }}>
          <form autoComplete="off" onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', position: 'sticky', top: 0 }}>
              <Box sx={{ width: '90%' }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  {type == PanelType.create 
                    ? `Nuev${ props.genre == 'M' ? 'o' : 'a' } ${ props.name }` 
                    : props.genre == 'O' ? (object[fields.filter((f) => f.name === 'nombre_apellidos')[0].name] ?? '') 
                    : (`Editar ${ props.name }`)}
                </Typography>
              </Box>
              <Box sx={{ width: '10%', mt: -0.5, mr: -0.5 }}>
                <IconButton onClick={() => { props.handlePanel(false); props.handleDeselect(); }}>
                  <FaTimes />
                </IconButton>
              </Box>
            </Box>
            <Box>
            {fields.map((field: IField) => {
              return (
                <Box key={field.name}>
                  {!field.id && field.form && <Box sx={{ mb: 2 }}>
                    <Typography sx={{ mb: 1, fontWeight: 600 }}>{`${field.label} ${field.required ? '*' : ''}`}</Typography>
                    {
                      (field.type == FieldType.Text || field.type == FieldType.Multiline) ?

                      (<TextField
                          onChange={(e: any) => { setObject({ ...object, [field.name]: e.target?.value }); setErrors([...errors.filter((e) => e.fieldName != field.name)]) }}
                          variant="outlined"
                          color={field.disabled === true ? "error" : 'primary' }
                          fullWidth
                          disabled= {field.disabled}
                          //variant={field.disabled === true ? 'filled' : 'outlined' }
                          size="small"
                          multiline={ field.type == FieldType.Multiline }
                          value={field.disabled ===true ? (field.name !== 'correo' ? object['nombre']='Horario ' + (object['codigo'] || '') : object[field.name])   : object[field.name] ?? ''}
                        />)
                      : field.type == FieldType.Number ?
                        <TextField
                          onChange={(e: any) => { setObject({ ...object, [field.name]: e.target?.value }); setErrors([...errors.filter((e) => e.fieldName != field.name)]) }}
                          variant="outlined"
                          color="primary"
                          fullWidth
                          type="number"
                          size="small"
                          value={object[field.name] ?? ''}
                        />
                      : field.type == FieldType.SingleChoice ?
                        <Select
                          value={object[field.name] ? { value: object[field.name], label: field.optionsConfig?.options?.find((op: any) => op.value == object[field.name])?.label } : {}}
                          onChange={(e: any) => setObject({ ...object, [field.name]: e.value })}
                          options={field.optionsConfig?.options ?? []}
                          placeholder='Seleccione una opción'
                          noOptionsMessage={() => (<>{ 'No hay opciones' }</>)}
                          isLoading={!field.optionsConfig?.options}
                          loadingMessage={() => (<>{ 'Cargando opciones' }</>)}
                        />
                      : field.type == FieldType.Date ?
                        <TextField
                          value={object[field.name] ?? ''}
                          onChange={(e: any) => { setObject({ ...object, [field.name]: e.target?.value }); setErrors([...errors.filter((e) => e.fieldName != field.name)]) }}
                          variant="outlined"
                          color="primary"
                          fullWidth
                          size="small"
                          type="date"
                        />
                      : field.type == FieldType.Checkbox ?
                        <>
                        {/* <Typography sx={{ mb: 1, fontWeight: 600 }}>{`${field.label} ${field.required ? '*' : ''}`}</Typography> */}
                        <FormGroup aria-label="position">
                          {field.checkboxOptions!.map((o: string, index: number) => {
                            return (
                              <FormControlLabel
                                key={index}
                                sx={{ width: '100%' }}
                                value="end"
                                control={
                                  <Checkbox
                                  checked={Boolean(object[field.name] && object[field.name].find((sv: string) => sv.trim() === o.trim()))}
                                    onChange={(e) => {
                                      if (e.target?.checked === true)
                                        setObject({ ...object, [field.name]: [ ...object[field.name] ?? [], o ] })
                                      else
                                        setObject({ ...object, [field.name]: object[field.name].filter((s: string) => s !== o) })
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
                        </>
                      : null
                    }
                    {field.helperText && <Box sx={{ mt: 0.5 }}>
                      <Typography>{ field.helperText }</Typography>
                    </Box>}
                    <Box sx={{ mt: 0.5 }}>
                      <Typography sx={{ color: 'red' }}>{ errors.find((e) => e.fieldName == field.name)?.text }</Typography>
                    </Box>
                  </Box>
                  }
                </Box>
              )
            })}
            </Box>
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                justifyContent: 'end'
              }}
            >
              <Button 
                variant="contained"
                color="primary"
                type="submit"
                sx={{ mt: 1 }}
              > 
                Guardar
              </Button>
            </Box>
          </form>
        </Box>
      </Box>
      {openPanel && <Box sx={panelStyles.overlay} onClick={() => { props.handlePanel(false); props.handleDeselect(); }}/>}
    </>
  )
}