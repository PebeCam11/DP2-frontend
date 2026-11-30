import React, { useState,useRef, useEffect } from 'react';
import {FaFileUpload } from 'react-icons/fa';
import colorConfigs from '../../../configs/colorConfigs';
interface FileUploadProps {
    onFileUpload: (file: File) => void;
    uploadText: string; // Prop para el texto del componente
    propsAllowedFiles?: string;
    maxFiles?: number;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, uploadText, propsAllowedFiles, maxFiles }) => {
    const [dragging, setDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [allowedFiles, setAllowedFiles] = useState<string>('');

    useEffect(() => {
        console.log(propsAllowedFiles);
        setAllowedFiles(propsAllowedFiles ?? '');
    }, [propsAllowedFiles])

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            onFileUpload(file);

            
          }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileUpload(file);
        }
    };

    const openFileInput = () => {
        // Simular un clic en el input de archivo cuando se hace clic en cualquier parte del componente.
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div
            onDragEnter={handleDragEnter}
            onDragOver={e => e.preventDefault()}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{
                border: `2px dashed ${dragging ? 'blue' : 'gray'}`,
                padding: '20px',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: dragging ? '#f0f0f0' : 'transparent'
            }}
            onClick={openFileInput} // Hace clic en el input de archivo cuando se hace clic en cualquier parte del componente.
        >
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <FaFileUpload alt="Upload" size={'25px'} />
            <div style={{ marginTop: 10 }}>{uploadText}</div>
            { maxFiles !== undefined ? (
            <div style={{ marginTop: 10 }}>{`(Máx: ${maxFiles} archivos)`}</div> ) : <></> }
        </div>
        <input
            type="file"
            accept={!!allowedFiles ? allowedFiles : ''}
            onChange={handleFileSelect}
            style={{ display: 'none' }}
            ref={fileInputRef} // Ref para el input de archivo
        />

    </div>
    );
};

export default FileUpload;
