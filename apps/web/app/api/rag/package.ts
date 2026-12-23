import { createPublicRagExportZip } from "@lgbtq/rag";
import { createLgbtdataPublicRagExportPackage, defaultLgbtdataRoot } from "@lgbtq/rag/lgbtdata";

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
