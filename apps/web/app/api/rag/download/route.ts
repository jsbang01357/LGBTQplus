import { createCurrentRagPackage } from "../package";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const ragPackage = createCurrentRagPackage();

  return new Response(JSON.stringify(ragPackage, null, 2), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": 'attachment; filename="trans-medical-rag-package.json"',
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}
