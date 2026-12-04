"use client";

import { createContext, useContext } from "react";

export interface AdminConfig {
  /** Da li je UploadThing podešen (UPLOADTHING_TOKEN). */
  storageReady: boolean;
}

const AdminConfigContext = createContext<AdminConfig>({ storageReady: false });

export function AdminConfigProvider({ value, children }: { value: AdminConfig; children: React.ReactNode }) {
  return <AdminConfigContext value={value}>{children}</AdminConfigContext>;
}

export function useAdminConfig(): AdminConfig {
  return useContext(AdminConfigContext);
}
