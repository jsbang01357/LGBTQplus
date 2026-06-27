import { resolve } from "node:path";
import {
  defaultLgbtdataRoot,
  writeLgbtdataPublicRagExportPackage
} from "../lgbtdata.js";

const rootPath = process.argv[2] ?? process.env.LGBTDATA_ROOT ?? defaultLgbtdataRoot;
const outputDirectory = resolve(process.argv[3] ?? "../../data/public-rag");

const result = writeLgbtdataPublicRagExportPackage({
  rootPath,
  outputDirectory
});

console.log(`public RAG export: ${result.outputDirectory}`);
console.log(`manifest: ${result.manifestPath}`);
console.log(`zip: ${result.zipPath}`);
console.log(`documents: ${result.manifest.documentCount}`);
console.log(`chunks: ${result.manifest.chunkCount}`);
