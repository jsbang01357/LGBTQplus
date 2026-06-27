import { createPublicRagExportZip } from "@gac-center-ai/rag";
import { createLgbtdataPublicRagExportPackage, defaultLgbtdataRoot } from "@gac-center-ai/rag/lgbtdata";

export function createCurrentRagPackage() {
  const rootPath = process.env.LGBTDATA_ROOT ?? defaultLgbtdataRoot;

  return createLgbtdataPublicRagExportPackage({
    rootPath,
    approvedForDemo: false,
    packageName: "trans-medical-public-rag"
  });
}

export function createCurrentRagZip(): Buffer {
  return createPublicRagExportZip(createCurrentRagPackage());
}
