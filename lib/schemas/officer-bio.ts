import { z } from "zod"
import OfficerBioSchema from "@/lib/generated/zod/modelSchema/OfficerBioSchema"
import ImageCropSchema from "@/lib/generated/zod/modelSchema/ImageCropSchema"

const { shape } = OfficerBioSchema

export const officerBioFormSchema = z.object({
  name:        z.string().min(1, "Name is required"),
  position:    shape.position.min(1, "Position is required"),
  image:       shape.image,
  imageCrop:   ImageCropSchema.omit({id: true}).nullable(),
  description: shape.description.min(1, "Description is required"),
})

export type OfficerBioFormValues = z.infer<typeof officerBioFormSchema>
