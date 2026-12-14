"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cx, FormRootErrors, SubmitButton } from "./shared"
import { updateOfficerBio, createOfficerBio } from "@/lib/form-actions"
import { officerBioFormSchema, OfficerBioFormValues } from "@/lib/schemas/officer-bio"
import { useState } from "react"
import CropImageUploadInput from "./CropImageUploadInput"
import { toast } from "@/components/ui/use-toast"

const ASPECT_RATIO = 1

export default function OfficerBioForm({ initialValues }: { initialValues?: OfficerBioFormValues }) {
  const [pendingUploads, setPendingUploads] = useState(0)
  const isUpdating = !!initialValues

  const form = useForm<OfficerBioFormValues>({
    resolver: zodResolver(officerBioFormSchema),
    defaultValues: initialValues ?? { name: "", description: "", image: null, position: "", imageCrop: null },
  })

  async function onSubmit(values: OfficerBioFormValues) {
    form.clearErrors("root")
    const result = await (isUpdating ? updateOfficerBio : createOfficerBio)(values)
    if (!result.ok) {
      form.setError(result.field ?? "root", { message: result.error })
    }

    const { dismiss } = toast({ title: (isUpdating ? "Update" : "Create") + " bio successfully!"})
    setTimeout(dismiss, 5000)
  }

  return (
    <div className={cx.card}>
      <h3 className="mb-6 text-xl font-bold text-white">Edit Officer Bio</h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <FormField control={form.control} name="image" render={({ field }) => (
              <FormItem>
                <FormLabel className={cx.label}>Profile Picture</FormLabel>
                <FormControl>
                  <CropImageUploadInput
                    folder="officers"
                    aspect={ASPECT_RATIO}
                    path={field.value}
                    previewWidth={240}
                    cropShape="round"
                    initialCrop={initialValues?.imageCrop ?? undefined}
                    onUploaded={(path) => field.onChange(path)}
                    onCropConfirm={(imageCrop) => form.setValue("imageCrop", imageCrop, { shouldDirty: true })}
                    onError={(message) => form.setError("image", { message })}
                    onBusyChange={(busy) => {
                      if (busy) form.clearErrors("image")
                      setPendingUploads((count) => count + (busy ? 1 : -1))
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="space-y-6">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel className={cx.label}>Name</FormLabel>
                  <FormControl>
                    <Input {...field} className={cx.input} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="position" render={({ field }) => (
                <FormItem>
                  <FormLabel className={cx.label}>Position</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Ex.: Tech Officer" className={cx.input} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </div>

          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem>
              <FormLabel className={cx.label}>Description</FormLabel>
              <FormControl>
                <Textarea {...field} rows={4} placeholder="Introduce yourself…" className={cx.textarea} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormRootErrors formErrors={form.formState.errors} />

          <SubmitButton label={isUpdating ? "Save Changes" : "Create Bio"} disabled={pendingUploads > 0 || form.formState.isSubmitting} />
        </form>
      </Form>
    </div>
  )
}
