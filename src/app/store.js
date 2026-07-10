import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../feature/auth/authSlice"
import { authApi } from "../feature/auth/authApi";
import { userApi } from "../feature/user/userApi";
import {degreeApi} from "../feature/degree/degreeApi"

export const store = configureStore({
    reducer: {
       
        auth: authReducer,

        [authApi.reducerPath]:authApi.reducer,
      
        [userApi.reducerPath]:userApi.reducer,
   
        [degreeApi.reducerPath]:degreeApi.reducer,
    },
    

    middleware: (getDefaultMiddleware)=>
        getDefaultMiddleware().concat(
            authApi.middleware,
            userApi.middleware,
            degreeApi.middleware,       
        )
})

