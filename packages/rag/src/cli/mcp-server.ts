import {
  defaultTransMedicalRagMcpOptions,
  runTransMedicalRagMcpServer
} from "../mcp-server.js";

const rootPath = process.argv[2] ?? defaultTransMedicalRagMcpOptions.rootPath;

await runTransMedicalRagMcpServer({
  ...defaultTransMedicalRagMcpOptions,
  ...(rootPath === undefined ? {} : { rootPath })
});
