import { type PayloadAction, configureStore, createSlice } from "@reduxjs/toolkit";

import { galiocasNetworkApi } from "./galiocas-network-api";

const sessionSlice = createSlice({
  name: "session",
  initialState: {
    token: null as string | null,
    organisationId: null as string | null,
  },
  reducers: {
    setGaliocasNetworkSession: (state, action: PayloadAction<{ token: string | null; organisationId?: string | null }>) => {
      state.token = action.payload.token;
      if (action.payload.organisationId !== undefined) {
        state.organisationId = action.payload.organisationId;
      }
    },
  },
});

export const { setGaliocasNetworkSession } = sessionSlice.actions;
export const galiocasNetworkStore = configureStore({
  reducer: {
    session: sessionSlice.reducer,
    [galiocasNetworkApi.reducerPath]: galiocasNetworkApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(galiocasNetworkApi.middleware),
});
export type GaliocasNetworkRootState = ReturnType<typeof galiocasNetworkStore.getState>;
