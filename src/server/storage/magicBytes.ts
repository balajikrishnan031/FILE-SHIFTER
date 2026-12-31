/**
 * Validates that a binary buffer's magic-byte signature doesn't obviously
 * contradict sensitive declared extensions (e.g. a renamed EXE claiming to be PDF/PNG).
 */
export function validateMagicSignature(
  buffer: Buffer,
  ext: string
): { valid: boolean; reason?: string } {
  if (buffer.length < 4) return { valid: true };
  const e = ext.toLowerCase();
  const hex = buffer.subarray(0, 12).toString("hex").toUpperCase();

  // Reject Windows PE / ELF / Mach-O executables masquerading as media/docs
  if (hex.startsWith("4D5A") || hex.startsWith("7F454C46")) {
    return { valid: false, reason: "Executable binary content is not permitted for conversion." };
  }

  if (e === "pdf" && !hex.startsWith("25504446")) {
    return { valid: false, reason: "Uploaded file does not have a valid PDF header (%PDF)." };
  }
  if (e === "png" && !hex.startsWith("89504E470D0A1A0A")) {
    return { valid: false, reason: "Uploaded file does not have a valid PNG header." };
  }
  if ((e === "jpg" || e === "jpeg") && !hex.startsWith("FFD8FF")) {
    return { valid: false, reason: "Uploaded file does not have a valid JPEG header." };
  }
  if (e === "gif" && !hex.startsWith("47494638")) {
    return { valid: false, reason: "Uploaded file does not have a valid GIF header." };
  }
  if (e === "zip" || e === "docx") {
    if (!hex.startsWith("504B0304") && !hex.startsWith("504B0506") && !hex.startsWith("504B0708")) {
      return { valid: false, reason: `Uploaded file does not have a valid ${e.toUpperCase()} archive header.` };
    }
  }
  return { valid: true };
}
