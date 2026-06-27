import { createLgbtdataRetrievalSmokeResult, defaultLgbtdataRoot } from "../lgbtdata.js";

const rootPath = process.argv[2] ?? process.env.LGBTDATA_ROOT ?? defaultLgbtdataRoot;
const result = createLgbtdataRetrievalSmokeResult({ rootPath });

console.log(`lgbtdata root: ${result.rootPath}`);
console.log(`documents: ${result.documentCount}`);
console.log(`chunks: ${result.chunkCount}`);

for (const queryResult of result.queryResults) {
  console.log("");
  console.log(`[${queryResult.label}] ${queryResult.query}`);
  console.log(`insufficientContext: ${queryResult.insufficientContext}`);
  console.log(`sourceDocumentIds: ${queryResult.sourceDocumentIds.join(", ") || "(none)"}`);

  if (queryResult.topChunk !== undefined) {
    console.log(
      `topChunk: ${queryResult.topChunk.title} / ${queryResult.topChunk.sectionHeading} / score ${queryResult.topChunk.score ?? 0}`
    );
  }
}
