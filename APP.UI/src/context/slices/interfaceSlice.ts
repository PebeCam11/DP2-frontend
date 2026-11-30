import { createSlice } from "@reduxjs/toolkit";

export type InterfaceData = {
  loading: boolean;
  rubricTabDisabled: boolean;
}

const initialState: InterfaceData = {
  loading: false,
  rubricTabDisabled: false,
}

const interfaceSlice = createSlice({
  name: 'interface',
  initialState,
  reducers: {
    changeLoading: (state, action) => {
      const { loading } = action.payload;
      return {
        ...state,
        loading
      }
    },
    disableRubricTab: (state, action) => {
      const { rubricTabDisabled } = action.payload;
      return {
        ...state,
        rubricTabDisabled
      }
    }
  }
})

export const {
  changeLoading,
  disableRubricTab
} = interfaceSlice.actions;

export default interfaceSlice.reducer;