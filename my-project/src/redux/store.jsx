import { configureStore } from '@reduxjs/toolkit';
import userConfigReducer from './userConfigSlice';

const store = configureStore({
  reducer: {
    userConfig: userConfigReducer,
  },
});

export default store;