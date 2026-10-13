import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { TextField } from "@/components/fields/textfield";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/app/hooks";
import { addMembership } from "@/features/auth/authSlice";
import { useCreateWorkspace, useSlugAvailability } from "@/features/workspace/hooks";
import {
  createWorkspaceSchema,
  SLUG_REGEX,
  type CreateWorkspaceInput,
} from "@/features/workspace/schemas";
import { getBrowserTimezone, getTimezones, slugify } from "@/features/workspace/utils";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { WorkspaceMembership } from "@/features/workspace/types";
import type { ApiClientError } from "@/api/axiosInstance";

const SLUG_REASON_MESSAGE = {
  TAKEN: "This URL is already taken. Try another.",
  RESERVED: "This URL is reserved. Choose another.",
  INVALID: "Use lowercase letters, numbers and single hyphens.",
} as const;

interface CreateWorkspaceStepProps {
  onCreated: (workspace: WorkspaceMembership) => void;
}

export function CreateWorkspaceStep({ onCreated }: CreateWorkspaceStepProps) {
  const dispatch = useAppDispatch();
  // stops auto-filling the slug once the user edits it
  const [slugTouched, setSlugTouched] = useState(false);

  // browser timezone first if the list doesn't have it
  const timezones = useMemo(() => {
    const list = getTimezones();
    const browser = getBrowserTimezone();
    return list.includes(browser) ? list : [browser, ...list];
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    control,
    formState: { errors },
  } = useForm<CreateWorkspaceInput>({
    resolver: zodResolver(createWorkspaceSchema),
    mode: "onBlur",
    defaultValues: { name: "", slug: "", timezone: getBrowserTimezone() },
  });

  // live slug check
  const slug = (useWatch({ control, name: "slug" }) ?? "").trim().toLowerCase();
  const debouncedSlug = useDebouncedValue(slug, 400);
  const slugLooksValid = slug.length >= 2 && SLUG_REGEX.test(slug);
  const slugCheck = useSlugAvailability(slugLooksValid ? debouncedSlug : "");
  const slugSettled = slugLooksValid && debouncedSlug === slug && !slugCheck.isFetching;
  const slugReason = slugSettled && slugCheck.data?.available === false ? slugCheck.data.reason : undefined;
  const slugAvailable = slugSettled && slugCheck.data?.available === true;
  const slugChecking = slugLooksValid && !slugSettled;

  const createMutation = useCreateWorkspace();

  const onSubmit = (data: CreateWorkspaceInput) => {
    // already known to be taken or reserved
    if (slugReason) {
      setFocus("slug");
      return;
    }

    createMutation.mutate(data, {
      onSuccess: (workspace) => {
        // add workspace to the user in the store
        dispatch(addMembership(workspace));
        onCreated(workspace);
      },
      onError: (err: ApiClientError) => {
        if (err.code === "SLUG_TAKEN") {
          setError("slug", { message: SLUG_REASON_MESSAGE.TAKEN });
          setFocus("slug");
          return;
        }
        toast.error("Couldn't create workspace", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Workspace name"
        placeholder="Northwind Traders"
        autoComplete="organization"
        autoFocus
        required
        error={errors.name?.message}
        {...register("name", {
          onChange: (e) => {
            if (!slugTouched) setValue("slug", slugify(e.target.value));
          },
        })}
      />

      <div className="flex flex-col gap-1.5">
        <TextField
          label="Workspace URL"
          placeholder="northwind-traders"
          autoComplete="off"
          spellCheck={false}
          required
          error={errors.slug?.message ?? (slugReason ? SLUG_REASON_MESSAGE[slugReason] : undefined)}
          {...register("slug", {
            onChange: (e) => {
              setSlugTouched(e.target.value !== "");
            },
          })}
        />
        {slugChecking && (
          <p aria-live="polite" className="text-xs text-ink-subtle">
            Checking availability
          </p>
        )}
        {slugAvailable && !errors.slug && (
          <p aria-live="polite" className="text-xs text-success">
            Available
          </p>
        )}
      </div>

      <SelectField
        label="Timezone"
        required
        error={errors.timezone?.message}
        {...register("timezone")}
      >
        {timezones.map((tz) => (
          <option key={tz} value={tz}>
            {tz.replace(/_/g, " ")}
          </option>
        ))}
      </SelectField>

      <Button type="submit" size="lg" loading={createMutation.isPending} className="w-full">
        Create workspace
      </Button>

      <p className="text-center text-sm text-ink-muted">
        Were you invited? Open the link in your invitation email.
      </p>
    </form>
  );
}