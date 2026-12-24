/**
 * @see https://react.dev/reference/react/useState
 */
import { useState } from "react";
import {
  type CropDraft,
  cropImage,
  getFrame,
  getUncropped,
} from "@/editor/crop";
import type { ShapeStore } from "@/editor/useShapes";

/** Controls the crop of an image: the selected one or the top one. */
export function useCrop({
  shapes,
  selectedId,
  setSelectedId,
  updateShape,
}: ShapeStore) {
  const [cropDraft, setCropDraft] = useState<CropDraft | null>(null);

  /** Image that the crop button affects. */
  const images = shapes.filter((shape) => shape.type === "image");
  const croppable = images.find(({ id }) => id === selectedId) ?? images.pop();

  /** Starts to crop the image or cancels the crop in progress. */
  function toggleCrop() {
    setCropDraft(
      cropDraft || !croppable
        ? null
        : { image: croppable, frame: getFrame(croppable) },
    );
  }

  /** Makes the crop frame as large as the whole image. */
  function resetCrop({ image }: CropDraft) {
    setCropDraft({ image, frame: getFrame(getUncropped(image)) });
  }

  /** Applies the crop frame to the image and selects the image. */
  function applyCrop({ image, frame }: CropDraft) {
    updateShape(cropImage(image, frame));
    setSelectedId(image.id);
    setCropDraft(null);
  }

  return {
    cropDraft,
    setCropDraft,
    canCrop: croppable !== undefined,
    toggleCrop,
    resetCrop,
    applyCrop,
  };
}
