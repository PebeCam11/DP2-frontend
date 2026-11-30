import React, { useEffect, useRef, useState } from 'react'
import { useNode } from "@craftjs/core";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { updateDesignData, updateFilesToDelete } from '../../../context/slices/formSlice';
import { Box, Paper, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { FaDownload, FaFileUpload, FaInfo, FaRegTrashAlt } from 'react-icons/fa';
import colorConfigs from '../../../configs/colorConfigs';
import FileUpload from './FileUploadComponent';
import UploadFileFilled from '../../../assets/UploadFileFilled.png'
import UploadFileError from '../../../assets/UploadIconError.png'
import { toast } from 'react-toastify'
import Select, { ActionMeta, OnChangeValue } from 'react-select'
import { v4 as uuid } from 'uuid';
import { axiosClient } from '../../../services/axiosClient';

interface IFileComponent {
  name?: string;
  label?: string;
  maxFiles?: number;
  allowedFiles?: { value: string; label: string; }[];
  tooltip?: boolean;
  tooltipText?: string;
}

export const FileComponent = ({
  name = 'Subida de archivos',
  label = '',
  maxFiles = 1,
  allowedFiles = [],
  tooltip = false,
  tooltipText = ''
}: IFileComponent) => {
  const {
    connectors: { connect, drag },
    selected,
    id
  } = useNode((node) => ({
    selected: node.events.selected
  }));

  const { isDesign, data, initialData, isReadOnly } = useSelector((state: any) => state.form);

  const dispatch = useDispatch();
  const [hovered, setHovered] = useState<boolean>(false);
  const [files, setFiles] = useState<any[]>([]);
  const [firstLoad, setFirstLoad] = useState<number>(2);

  useEffect(() => {
    dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'FILE' }, actionType: 'EDIT' }));
  }, [dispatch, label]);

  useEffect(() => {
    if (firstLoad > 0) {
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'FILE', archivos: files.map((f) => ({ file: f.file, id: f.id })) }, actionType: 'EDIT' }));
      setFirstLoad((prev) => prev-1);
    }
    else
      dispatch(updateDesignData({ updatedInput: { componente_ref: id, nombre: label, tipo: 'FILE', archivos: files.map((f) => ({ file: f.file, id: f.id })) }, actionType: 'EDIT', isUserChange: true }));
  }, [dispatch, files]);

  useEffect(() => {
    setFiles(initialData.find((d: any) => d.componente_ref == id)?.archivos ?? []);
  }, [dispatch, initialData]);

  useEffect(() => {
    return () => {
      dispatch(updateDesignData({ updatedInput: { componente_ref: id }, actionType: 'DELETE' }));
    }
  }, [])

  const downloadFile = async (file: any) => {
    try {
      if (file.id) {
        const documento = new Blob([file.file]);
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(documento);
        link.setAttribute('download', file.name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      else {
        const response = await axiosClient().get(`archivos/${file.id_archivo}/`, {
          responseType: "blob"
        });
  
        const blob = new Blob([response.data], {
          type: response.headers["content-type"],
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${file.nombre}${file.tipo_archivo}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      toast.error("Error en la descarga del archivo");
    }
  };

  const handleFileDelete = (fileToDelete: any) => {
    let updatedFiles: any[] = [];
    if (fileToDelete.id) {
      updatedFiles = [...files].filter(
        (file: any) => file.id !== fileToDelete.id
      );
    }
    else {
      updatedFiles = [...files].filter(
        (file: any) => file.id_archivo !== fileToDelete.id_archivo
      );
      dispatch(updateFilesToDelete({ id: fileToDelete.id_archivo }));
    }
    setFiles(updatedFiles);
  };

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
      { !isReadOnly &&
        <FileUpload
          onFileUpload={(file) => {
            const fileInfo = {
              file: file,
              id: uuid(),
              name: file.name,
              size: file.size,
              type: file.type,
              estado: '',
            };
            if (parseInt((fileInfo.size / (1024 * 1024)).toFixed(2)) > 3) {
              fileInfo.estado = "Error";
            }
            if (files.length >= maxFiles) return;
            setFiles([...files, fileInfo]);
          }}
          uploadText="Arrastre o haga clic para subir archivos"
          maxFiles={!maxFiles || maxFiles == 0 ? 100 : maxFiles}
          propsAllowedFiles={allowedFiles.map((f) => (f.value)).join(", ")}
        />}
      {files.map((file: any, index: number) => (
        <Paper elevation={1} style={{ marginBottom: "10px", marginTop: "10px", padding: "10px" }}>
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <img src={file.estado === "Error" ? UploadFileError : UploadFileFilled} alt="Small Image" style={{ marginRight: '10px', marginBottom: '10' }} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div>
                  <h3 style={{ margin: '0', marginBottom: '30', color: file.estado === "Error" ? "red" : "primary" }}>{file.name ?? `${file.nombre}${file.tipo_archivo}`}</h3>
                </div>
                <div>
                  { file.size &&
                    <p style={{ margin: 0, color: file.estado === "Error" ? "red" : "primary", fontSize: '14px' }}>{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  }
                  <p style={{ margin: 0, color: file.estado === "Error" ? "red" : "primary", fontSize: '14px' }}>{file.estado}</p>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'right' }}>
              <FaDownload
                style={{ cursor: 'pointer', paddingRight: 10 }}
                onClick={() => downloadFile(file)}
              />
              {!isReadOnly && 
                <FaRegTrashAlt
                  style={{ cursor: 'pointer', paddingRight: 10 }}
                  onClick={() => handleFileDelete(file)}
                />}
            </div>
          </div>
        </Paper>
      ))}
    </div>
  )
}

const FileSettings = () => {
  const {
    actions: { setProp },
    label,
    maxFiles,
    allowedFiles,
    tooltip,
    tooltipText
  } = useNode<{ props: Record<string, any>; [x: string]: any }>((node) => ({
      ...node.data.props,
      props: node.data.props,
  }));

  const fileTypes = [
    { value: '.pdf', label: 'PDF' },
    { value: '.jpg', label: 'JPG' },
    { value: 'application/msword', label: 'Word' }
  ]

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Etiqueta'}</Typography>
        <TextField
          value={label}
          onChange={(e) => setProp((props: IFileComponent) => (props.label = e.target?.value))}
          variant="outlined"
          color="primary"
          fullWidth
          size="small"
          multiline
          minRows={2}
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Número máximo de archivos aceptados'}</Typography>
        <TextField
          value={maxFiles}
          onChange={(e) => setProp((props: IFileComponent) => (Number(e.target?.value) >= 0 ? props.maxFiles = Number(e.target?.value) : props.maxFiles = 0))}
          variant="outlined"
          color="primary"
          fullWidth
          size="small"
          type="number"
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Tipo de archivos permitidos'}</Typography>
        <Select
          value={allowedFiles}
          onChange={(e: any) => setProp((props: IFileComponent) => (props.allowedFiles = e))}
          options={fileTypes}
          placeholder='Seleccione una opción'
          noOptionsMessage={() => (<>{ 'No hay opciones' }</>)}
          isMulti
        />
      </Box>
      <Box sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{'¿Añadir tooltip?'}</Typography>
        <Switch
          checked={tooltip}
          onChange={(e) => setProp((props: IFileComponent) => (props.tooltip = e.target?.checked))}
        />
      </Box>
      {tooltip ?
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{'Texto del tooltip'}</Typography>
          <TextField
            value={tooltipText}
            onChange={(e) => setProp((props: IFileComponent) => (props.tooltipText = e.target?.value))}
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

const defaultFileComponentProps: IFileComponent = {
  name: 'Subida de archivos',
  label: 'Subida de archivos',
  maxFiles: 0,
  allowedFiles: [],
  tooltip: false,
  tooltipText: ''
}

FileComponent.craft = {
  props: defaultFileComponentProps,
  related: {
    toolbar: FileSettings
  }
}