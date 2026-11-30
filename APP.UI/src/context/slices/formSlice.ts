import { createSlice } from '@reduxjs/toolkit'

interface IFile {
  id_archivo: number;
  nombre: string;
  tipo_archivo: string;
}

export type IKeyword = {
  id_keyword: number;
  nombre: string;
  texto: string;
}

export type IFormInput = {
  componente_ref: string;
  nombre: string;
  tipo: string;
  opciones?: string[];
  respuesta?: string|string[]|any[];
  archivos?: any[];
  requiere_analisis?: boolean;
  tipo_analisis?: string;
  keywords?: string[];
  keyword_analisis?: IKeyword[];
}

export type IForm = {
  data: IFormInput[];
  isLoading: boolean;
  isDesign: boolean;
  initialData?: { 
    id_pregunta?: number;
    componente_ref: string;
    respuesta_id?: number;
    respuesta: string|string[];
    archivos?: IFile[]; 
    requiere_analisis?: boolean;
    tipo_analisis?: string;
    keywords?: string[];
    keyword_analisis?: IKeyword[];
  }[];
  hasChanges: boolean;
  isReadOnly?: boolean;
  filesToDelete?: number[];
  currentFormId?: number;
  showAnalysis?: boolean;
}

const initialForm: IForm = {
  data: [],
  isLoading: false,
  isDesign: false,
  hasChanges: false,
  filesToDelete: [],
  isReadOnly: false,
  currentFormId: 0,
  showAnalysis: false
}

const formSlice = createSlice({
  name: 'form',
  initialState: initialForm,
  reducers: {
    initializeForm(state, action) {
      const { isDesign, initialData, isReadOnly, currentFormId } = action.payload;
      return {
        ...state,
        isLoading: false,
        isDesign,
        initialData: initialData ?? [],
        hasChanges: false,
        isReadOnly,
        filesToDelete: [],
        currentFormId: currentFormId ?? 0,
        showAnalysis: false
      }
    },
    changeDataLoading(state, action) {
      return {
        ...state,
        isLoading: action.payload
      }
    },
    changeIsDesign(state, action) {
      return {
        ...state,
        isDesign: action.payload
      }
    },
    updateDesignData(state, action) {
      let { updatedInput, actionType, isUserChange } = action.payload;
      let newData: IFormInput[] = [];
      newData = [ ...state.data ];
      if (actionType == 'CREATE') {
        newData = [ ...newData, updatedInput ];
      }
      else if (actionType == 'EDIT') {
        if (newData.find((fi) => fi.componente_ref == updatedInput.componente_ref))
          newData = newData.map((fi) => (fi.componente_ref == updatedInput.componente_ref ? { ...fi, ...updatedInput } : fi));
        else
          newData = [ ...newData, updatedInput ];
      }
      else if (actionType == 'DELETE') {
        newData = newData.filter((fi) => fi.componente_ref != updatedInput.componente_ref);
      }

      return {
        ...state,
        data: newData,
        hasChanges: isUserChange === true
      }
    },
    updateHasChanges(state, action) {
      let { hasChanges } = action.payload;
      return {
        ...state,
        hasChanges
      }
    },
    updateShowAnalysis(state, action) {
      let { showAnalysis } = action.payload;
      return {
        ...state,
        showAnalysis
      }
    },
    dismountForm(state, action) {
      return {
        ...state,
        isLoading: true,
        filesToDelete: [],
        hasChanges: false,
        currentFormId: 0,
        showAnalysis: false
      }
    },
    updateFilesToDelete(state, action) {
      let { id } = action.payload;
      return {
        ...state,
        filesToDelete: [ ...(state.filesToDelete ?? []), id ]
      }
    }
  }
})

export const { 
  changeDataLoading,
  changeIsDesign,
  initializeForm,
  updateDesignData,
  dismountForm,
  updateHasChanges,
  updateFilesToDelete,
  updateShowAnalysis
} = formSlice.actions;

export default formSlice.reducer;