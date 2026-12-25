import { createContext, useContext } from "react";

export interface CreateTicketDefaults {
  projectId?: string;
  epicId?: string;
}

// opens the create ticket form, provided by the workspace layout
export const CreateTicketContext = createContext<(defaults?: CreateTicketDefaults) => void>(() => {});

export const useCreateTicket = () => useContext(CreateTicketContext);
