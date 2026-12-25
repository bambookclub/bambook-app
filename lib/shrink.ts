/** The phone's own picture, cut to the shape of a book and made small before it is sent. Browser only. */
export async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 540;
  const scale = Math.max(360 / image.width, 540 / image.height);
  canvas.getContext("2d")!.drawImage(image, (360 - image.width * scale) / 2, (540 - image.height * scale) / 2, image.width * scale, image.height * scale);
  let quality = 0.8, data = canvas.toDataURL("image/jpeg", quality);
  while (data.length > 85000 && quality > 0.3) data = canvas.toDataURL("image/jpeg", (quality -= 0.1));
  return data;
}
