import { configureStore } from "@reduxjs/toolkit";
import formReducer from './slices/formSlice';
import userReducer from './slices/userSlice';
import interfaceReducer from "./slices/interfaceSlice";

export default configureStore({
  reducer: {
    form: formReducer,
    user: userReducer,
    interface: interfaceReducer
  }
})