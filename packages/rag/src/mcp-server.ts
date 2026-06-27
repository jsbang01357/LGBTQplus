import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema
} from "@modelcontextprotocol/sdk/types.js";
import {
  createLgbtdataPublicRagExportPackage,
  defaultLgbtdataRoot,
  type CreateLgbtdataPublicRagExportOptions
} from "./lgbtdata.js";
import {
  createPublicRagExportFiles,
  createPublicRagExportZip
} from "./public-export.js";

const resourceUris = {
  manifest: "rag://trans-medical/manifest.json",
  documents: "rag://trans-medical/documents.jsonl",
  chunks: "rag://trans-medical/chunks.jsonl",
  packageJson: "rag://trans-medical/package.json",
  packageZip: "rag://trans-medical/package.zip"
} as const;

const packageFormats = [
  "manifest",
  "documents-jsonl",
  "chunks-jsonl",
  "json",
  "zip-base64"
] as const;

type PackageFormat = (typeof packageFormats)[number];

export type TransMedicalRagMcpServerOptions = CreateLgbtdataPublicRagExportOptions & {
  readonly name?: string;
  readonly version?: string;
};

export function createTransMedicalRagMcpServer(
  options: TransMedicalRagMcpServerOptions = {}
): Server {
  const server = new Server(
    {
      name: options.name ?? "trans-medical-rag",
      version: options.version ?? "0.1.0"
    },
    {
      capabilities: {
        resources: {},
        tools: {}
      },
      instructions:
        "Provides a curated transgender medical RAG package as JSON, JSONL, and ZIP resources. Use it only for general information retrieval, not diagnosis or prescribing."
    }
  );

  server.setRequestHandler(ListResourcesRequestSchema, () => ({
    resources: [
      {
        uri: resourceUris.manifest,
        name: "manifest.json",
        title: "Trans medical RAG manifest",
        mimeType: "application/json",
        description: "Package metadata, source label, counts, and safety policy."
      },
      {
        uri: resourceUris.documents,
        name: "documents.jsonl",
        title: "Trans medical RAG documents",
        mimeType: "application/x-ndjson",
        description: "KnowledgeDocument records as newline-delimited JSON."
      },
      {
        uri: resourceUris.chunks,
        name: "chunks.jsonl",
        title: "Trans medical RAG chunks",
        mimeType: "application/x-ndjson",
        description: "Searchable KnowledgeChunk records as newline-delimited JSON."
      },
      {
        uri: resourceUris.packageJson,
        name: "trans-medical-rag-package.json",
        title: "Trans medical RAG JSON package",
        mimeType: "application/json",
        description: "Single-file JSON package containing manifest, documents, and chunks."
      },
      {
        uri: resourceUris.packageZip,
        name: "trans-medical-rag-package.zip",
        title: "Trans medical RAG ZIP package",
        mimeType: "application/zip",
        description: "ZIP archive containing manifest.json, documents.jsonl, and chunks.jsonl."
      }
    ]
  }));

  server.setRequestHandler(ReadResourceRequestSchema, (request) => {
    const ragPackage = createLgbtdataPublicRagExportPackage(options);
    const files = createPublicRagExportFiles(ragPackage);

    switch (request.params.uri) {
      case resourceUris.manifest:
        return textResource(resourceUris.manifest, "application/json", files["manifest.json"]);
      case resourceUris.documents:
        return textResource(resourceUris.documents, "application/x-ndjson", files["documents.jsonl"]);
      case resourceUris.chunks:
        return textResource(resourceUris.chunks, "application/x-ndjson", files["chunks.jsonl"]);
      case resourceUris.packageJson:
        return textResource(
          resourceUris.packageJson,
          "application/json",
          `${JSON.stringify(ragPackage, null, 2)}\n`
        );
      case resourceUris.packageZip:
        return {
          contents: [
            {
              uri: resourceUris.packageZip,
              mimeType: "application/zip",
              blob: createPublicRagExportZip(ragPackage).toString("base64")
            }
          ]
        };
      default:
        throw new Error(`Unknown RAG resource URI: ${request.params.uri}`);
    }
  });

  server.setRequestHandler(ListToolsRequestSchema, () => ({
    tools: [
      {
        name: "download_rag_package",
        title: "Download RAG package",
        description: "Return the transgender medical RAG package in JSON, JSONL, manifest, or base64 ZIP form.",
        inputSchema: {
          type: "object",
          properties: {
            format: {
              type: "string",
              enum: packageFormats,
              description: "Package format to return."
            }
          },
          required: ["format"]
        },
        annotations: {
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false
        }
      }
    ]
  }));

  server.setRequestHandler(CallToolRequestSchema, (request) => {
    if (request.params.name !== "download_rag_package") {
      throw new Error(`Unknown tool: ${request.params.name}`);
    }

    const format = parsePackageFormat(request.params.arguments?.format);
    const ragPackage = createLgbtdataPublicRagExportPackage(options);
    const files = createPublicRagExportFiles(ragPackage);

    if (format === "zip-base64") {
      const zip = createPublicRagExportZip(ragPackage);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                filename: "trans-medical-rag-package.zip",
                mimeType: "application/zip",
                byteLength: zip.length,
                base64: zip.toString("base64")
              },
              null,
              2
            )
          }
        ]
      };
    }

    return {
      content: [
        {
          type: "text",
          text: getPackageText(format, ragPackage, files)
        }
      ]
    };
  });

  return server;
}

export async function runTransMedicalRagMcpServer(
  options: TransMedicalRagMcpServerOptions = {}
): Promise<void> {
  const server = createTransMedicalRagMcpServer(options);
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

function textResource(uri: string, mimeType: string, text: string) {
  return {
    contents: [
      {
        uri,
        mimeType,
        text
      }
    ]
  };
}

function parsePackageFormat(format: unknown): PackageFormat {
  if (typeof format === "string" && packageFormats.includes(format as PackageFormat)) {
    return format as PackageFormat;
  }

  throw new Error(`format must be one of: ${packageFormats.join(", ")}`);
}

function getPackageText(
  format: Exclude<PackageFormat, "zip-base64">,
  ragPackage: ReturnType<typeof createLgbtdataPublicRagExportPackage>,
  files: ReturnType<typeof createPublicRagExportFiles>
): string {
  switch (format) {
    case "manifest":
      return files["manifest.json"];
    case "documents-jsonl":
      return files["documents.jsonl"];
    case "chunks-jsonl":
      return files["chunks.jsonl"];
    case "json":
      return `${JSON.stringify(ragPackage, null, 2)}\n`;
  }
}

export const defaultTransMedicalRagMcpOptions: TransMedicalRagMcpServerOptions = {
  rootPath: process.env.LGBTDATA_ROOT ?? defaultLgbtdataRoot,
  approvedForDemo: false,
  packageName: "trans-medical-public-rag"
};
