export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

/** Same wording as the backend, so the message is the same whether we or the server catch it. */
export function validateFile(file: File): string | null {
  if (!/\.(pdf|txt)$/i.test(file.name)) return 'Please upload a PDF or a .txt file.'
  if (file.size > MAX_UPLOAD_BYTES) return 'That file is larger than 5 MB.'
  return null
}
