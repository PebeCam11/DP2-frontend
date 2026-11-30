import React from 'react'
import { useEffect, useState } from 'react';
import { IServices, IField, PanelType, FieldType } from '../types/types';
import { Box, Button, FormControlLabel, Icon, IconButton, MenuItem, TextField, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import Select from 'react-select'
import { FaTimes } from 'react-icons/fa';

interface IObjectForm {
  object: any|undefined;
  type: PanelType;
  fields: IField[];
  loadRegisters: () => void;
  handlePanel: (open: boolean) => void;
  handleDeselect: () => void;
  services: IServices;
  name: string;
  genre: string;
}

export const ObjectForm = <T,>(props: IObjectForm) => {
  const [object, setObject] = useState<any|undefined>(props.object ? { ...props.object } : props.fields.reduce((o, key) => Object.assign(o, {[key.name]: ''}), {}));
  const [type, setType] = useState<PanelType>(props.type);
  const [fields, setFields] = useState<IField[]>(props.fields);
  const [errors, setErrors] = useState<{ fieldName: string; text: string }[]>([]);

  useEffect(() => {
    if (props.type == PanelType.create || props.type == PanelType.edit) {
      setObject(props.object ? { ...props.object } : props.fields.reduce((o, key) => Object.assign(o, {[key.name]: ''}), {}));
      setType(props.type);
      setFields(props.fields);
      getDropdownsOptions(props.fields);
      setErrors([]);
    }
  }, [props])

  const getDropdownsOptions = async(_fields: IField[]) => {
    let choiceFields = _fields.filter((f) => f.type == FieldType.SingleChoice);

    choiceFields.forEach(async(cf) => {
      if (cf.optionsConfig && !cf.optionsConfig.options) {
        await cf.optionsConfig.getOptions().then((response) => {
          let _options = response.data;
          setFields(props.fields.map((f) => {
            return f.name != cf.name ? f : { 
              ...cf,
              optionsConfig: { 
                ...cf.optionsConfig!,
                options: _options[cf.optionsConfig!.optionsName!].map((op: any) => 
                  ({ 
                    value: op.id, 
                    label: op[cf.optionsConfig!.optionsText!] 
                  }))
              }
            }
          }));
        })
      }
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
    
    props.handlePanel(false);
    props.handleDeselect();

    if (object.id) {
      if (!props.services.edit) return;
        await props.services.edit(object).then((response) => {
          props.loadRegisters();
          toast.success(`Registro editado exitosamente`);
        }).catch((err) => {
          console.log(err);
          toast.error(`Sucedió un error, intente de nuevo`);
        })
    }
    else {
      if (!props.services.create) return;
      await props.services.create(object).then((response) => {
        props.loadRegisters();
        toast.success(`Registro creado exitosamente`);
      }).catch((err) => {
        console.log(err);
        toast.error(`Sucedió un error, intente de nuevo`);
      })
    }
  }

  const handleClosePanel = () => {
    props.handlePanel(false);
    props.handleDeselect();
  }

  return (
    <Box sx={{ paddingLeft: 3.5, paddingRight: 3.5, overflowY: 'auto', height: '100%', scrollbarWidth: 0 }}>
      <form autoComplete="off" onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex' }}>
          <Box sx={{ width: '90%' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {type == PanelType.create 
                ? `Nuev${ props.genre == 'M' ? 'o' : 'a' } ${ props.name }` 
                : `Editar ${ props.name } ${object[fields.find((f) => f.id)?.name ?? '']}`}
            </Typography>
          </Box>
          <Box sx={{ width: '10%', mt: -0.5, mr: -0.5 }}>
            <IconButton onClick={handleClosePanel}>
              <FaTimes />
            </IconButton>
          </Box>
        </Box>
        <Box>
        {fields.map((field: IField) => {
          return (
            <>
              {!field.id && <>
                <Typography sx={{ mb: 1, fontWeight: 600 }}>{`${field.label} ${field.required ? '*' : ''}`}</Typography>
                {
                  (field.type == FieldType.Text || field.type == FieldType.Multiline) ?
                    <TextField
                      onChange={(e: any) => { setObject({ ...object, [field.name]: e.target?.value }); setErrors([...errors.filter((e) => e.fieldName != field.name)]) }}
                      variant="outlined"
                      color="primary"
                      fullWidth
                      size="small"
                      multiline={ field.type == FieldType.Multiline }
                      value={object[field.name] ?? ''}
                    />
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
                      onChange={(e: any) => { setObject({ ...object, [field.name]: e.value }); setErrors([...errors.filter((e) => e.fieldName != field.name)]) }}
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
                  : null
                }
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ color: 'red', mt: 0.5 }}>{ errors.find((e) => e.fieldName == field.name)?.text }</Typography>
                </Box>
              </>
              }
            </>
          )
        })}
        </Box>
        <Button 
          variant="contained"
          color="secondary"
          type="submit"
          sx={{ mt: 1 }}

        > Guardar </Button>
      </form>
    </Box>
  )
}