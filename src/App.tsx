import { RouterProvider } from "react-router";
import { Provider as ReduxProvider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { store } from "@/app/store";
import { queryClient } from "./lib/query-client";
import { AuthProvider } from "@/app/AuthProvider";
import { router } from "./routers/router";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </QueryClientProvider>
    </ReduxProvider>
  );
}