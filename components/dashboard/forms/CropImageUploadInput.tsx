"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Cropper, { type Area, type Point } from "react-easy-crop"
import { Button } from "@/components/ui/button"
import { cx } from "@/components/dashboard/forms/shared"
import { getImageUrl, ImageFolder, MAX_IMAGE_BYTES } from "@/lib/images.shared"
import { deleteImages, postImage } from "@/lib/images.client"
import { BYTES_IN_MEGABYTE } from "@/lib/utils"
import { ImageCrop } from "@/lib/generated/prisma/client"
import { Label } from "@/components/ui/label"
import { Slider, SliderRange, SliderThumb, SliderTrack } from "@/components/ui/slider"
import SafeCroppedImage from "@/components/global/SafeCroppedImage"

const MIN_ZOOM = 1
const MAX_ZOOM = 10
const ZOOM_STEP = 0.01
const DEFAULT_PREVIEW_WIDTH = 320

/**
 * Form input for choosing one image, cropping it to a fixed aspect ratio, and
 * uploading the uncropped result to storage and updating crop information.
 */
export default function CropImageUploadInput({
  folder,
  aspect,
  path,
  previewWidth = DEFAULT_PREVIEW_WIDTH,
  cropShape = "rect",
  initialCrop,
  onUploaded,
  onCropConfirm,
  onError,
  onBusyChange,
}: {
  /** The folder in storage in which the cropped image should be stored. */
  folder: ImageFolder,
  /** Width divided by height, e.g. 1 for square or 16 / 9 for widescreen. */
  aspect: number,
  /** The path currently in the form field; shown as a preview. */
  path: string | null,
  /** Width of preview image. */
  previewWidth?: number,
  /** Shape of the crop guide. */
  cropShape?: "rect" | "round",
  /** The initial crop state. */
  initialCrop?: Omit<ImageCrop, "id">,
  /** Callback for when the uncropped image is uploaded. Returns its path in storage. */
  onUploaded(path: string): void,
  /** Callback for when choosing, cropping, or uploading fails. */
  onError(message: string): void,
  /** Callback for when the user confirms a crop. */
  onCropConfirm(imageCrop: Omit<ImageCrop, "id">): void,
  /** Callback for when this component starts or stops uploading. */
  onBusyChange?(busy: boolean): void,
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isCropping, setIsCropping] = useState(false)
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(initialCrop?.zoom ?? MIN_ZOOM)
  const [originalAspect, setOriginalAspect] = useState<number | null>(initialCrop?.originalAspect || null)
  const [croppedArea, setCroppedArea] = useState<Area | null>(null)
  const [savedCroppedArea, setSavedCroppedArea] = useState<Area | null>(null)
  const [imageCrop, setImageCrop] = useState<Omit<ImageCrop, "id"> | null>(initialCrop ?? null)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    if (!path || initialCrop) return

    // Has initial path but no crop
    // Load the image to find its original aspect ratio.
    const img = new Image()
    img.onload = () => setOriginalAspect(img.naturalWidth / img.naturalHeight)
    img.src = getImageUrl(path)
  }, [])

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (path) await deleteImages([path])

    const file = e.target.files?.[0]
    // Clear so choosing the same file again still fires onChange
    e.target.value = ""

    if (!file) return
    if (file.size > MAX_IMAGE_BYTES) {
      onError(`${file.name} is larger than the max size of ${MAX_IMAGE_BYTES / BYTES_IN_MEGABYTE} MB`)
      return
    }

    setIsUploading(true)
    onBusyChange?.(true)
    try {
      const bitmap = await createImageBitmap(file)
      setOriginalAspect(bitmap.width / bitmap.height)
      bitmap.close()

      onUploaded(await postImage(file, folder))

      setIsCropping(true)
    } catch (error) {
      onError(`${file.name}: ${(error as Error).message}`)
    } finally {
      setIsUploading(false);
      onBusyChange?.(false);
    }
  }

  const handleConfirm = useCallback(() => {
    if (!croppedArea || !originalAspect) return // Button should've been disabled.

    const { x, y, width, height } = croppedArea
    setSavedCroppedArea(croppedArea)
    setImageCrop({
      zoom: 100 / Math.max(width, height),
      offsetX: x / 100,
      offsetY: y / 100,
      originalAspect,
    })
    setIsCropping(false)
  }, [croppedArea, originalAspect])

  const imageCropToArea = useCallback(
    ({zoom, offsetX, offsetY, originalAspect}: Omit<ImageCrop, "id">) => {
      const flushWithHeight = originalAspect > aspect
      return {
        x: offsetX * 100,
        y: offsetY * 100,
        width: (flushWithHeight ? aspect / originalAspect : 1) * 100 / zoom,
        height: (flushWithHeight ? 1 : originalAspect / aspect) * 100 / zoom,
      }
  }, [aspect])

  useEffect(() => {
    if (imageCrop) onCropConfirm(imageCrop)
  }, [imageCrop])

  const label = isUploading ? "Uploading..." : path ? "Replace image" : "Choose image"
  const previewHeight = Math.round(previewWidth / aspect)

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={isUploading}
        onChange={handleChange}
        className="hidden"
      />

      {isCropping && path ? (
        <div className="space-y-3">
          <div className="relative overflow-hidden" style={{
            width: previewWidth,
            height: previewHeight,
          }}>
            <Cropper
              image={getImageUrl(path)}
              crop={crop}
              zoom={zoom}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              aspect={aspect}
              cropShape={cropShape}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={setCroppedArea}
              initialCroppedAreaPercentages={savedCroppedArea ? savedCroppedArea : initialCrop && imageCropToArea(initialCrop)}
            />
          </div>
          <Label className={`flex max-w-xl items-center gap-3 ${cx.label}`}>
            Zoom
            <Slider
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={ZOOM_STEP}
              disabled={isUploading}
              value={[zoom]}
              onValueChange={([newZoom]) => setZoom(newZoom)}
            >
              <SliderTrack>
                <SliderRange />
              </SliderTrack>
              <SliderThumb />
            </Slider>
          </Label>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" disabled={isUploading || !croppedArea} onClick={handleConfirm} className={cx.btn}>
              Done
            </Button>
            <Button type="button" variant="outline" disabled={isUploading} onClick={() => setIsCropping(false)} className={cx.btn}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <>
          {path && (
            <SafeCroppedImage
              src={getImageUrl(path)}
              alt=""
              width={previewWidth}
              height={previewHeight}
              imageCrop={imageCrop ?? undefined}
              divClassName={cropShape === "rect" ? "rounded" : "rounded-full"}
            />
          )}
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" disabled={isUploading} onClick={() => inputRef.current?.click()} className={cx.btn}>
              {label}
            </Button>
            {path && (
              <Button type="button" variant="outline" disabled={isUploading} onClick={() => setIsCropping(true)} className={cx.btn}>
                Crop
              </Button>
            )}
            {!path && <span className={cx.hint}>No image uploaded</span>}
          </div>
        </>
      )}
    </div>
  )
}
