// Adaptador para Vercel: reemplaza "@app/blobs" interno de Meta AI
// Convierte el archivo a URL local sin subirlo a ningun servidor externo
export async function uploadBlob(file: File | Blob): Promise<{ url: string }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ url: String(reader.result) });
    reader.readAsDataURL(file as Blob);
  });
}
export default uploadBlob;
