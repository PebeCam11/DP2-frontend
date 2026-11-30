import { createSlice } from "@reduxjs/toolkit";

export type IUserData = {
  userId: number;
  userName: string;
  roleId: number;
  roleName: string;
  email: string;
  roleList: { id: string; name: string; }[];
}

const initialUserData: IUserData = {
  userId: 0,
  userName: '',
  roleId: 0,
  roleName: '',
  email: '',
  roleList: []
}

const userSlice = createSlice({
  name: 'user',
  initialState: initialUserData,
  reducers: {
    initializeUserData(state, action) {
      const { userId, roleId, roleName, email, userName } = action.payload;
      return {
        ...state,
        userId,
        roleId,
        roleName,
        email,
        userName
      }
    },
    loadRoles(state, action) {
      const { roleList } = action.payload;
      return {
        ...state,
        roleList
      }
    }
  }
})

export const {
  initializeUserData,
  loadRoles
} = userSlice.actions;

export default userSlice.reducer;