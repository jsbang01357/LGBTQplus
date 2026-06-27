import { createCurrentRagZip } from "../package";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const zip = createCurrentRagZip();
  const body = new Uint8Array(zip);

  return new Response(body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": 'attachment; filename="trans-medical-rag-package.zip"',
      "Content-Length": String(zip.length),
      "Content-Type": "application/zip"
    }
  });
}
