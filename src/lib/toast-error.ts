import { toast } from "sonner";
import type { ApiClientError } from "@/api/axiosInstance";

// onError handler: toastError("Couldn't save the change")
export const toastError = (title: string) => (err: ApiClientError) =>
  toast.error(title, { description: err.message || "Check your connection and try again." });
