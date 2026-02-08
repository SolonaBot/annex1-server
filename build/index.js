#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from 'fs';

const server = new McpServer({
  name: "annex1-server",
  version: "0.1.0"
});

const annex1Path = '/Users/apple/Desktop/Projects/ReguAssist(Constaltant DOC system)/eu_gmp_annex1.txt';

server.tool(
  "get_section",
  {
    section: z.string().describe("Section number, e.g. '9'"),
  },
  async (params) => {
    const { section } = params;
    try {
      const text = readFileSync(annex1Path, 'utf8');
      const lines = text.split('\n');
      let start = -1;
      let end = lines.length;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith(section + '.')) {
          start = i;
          break;
        }
      }
      if (start === -1) {
        return {
          content: [
            {
              type: "text",
              text: `Section ${section} not found.`,
            },
          ],
          isError: true,
        };
      }
      for (let i = start + 1; i < lines.length; i++) {
        if (/^\d+\./.test(lines[i])) {
          end = i;
          break;
        }
      }
      const sectionText = lines.slice(start, end).join('\n');
      return {
        content: [
          {
            type: "text",
            text: sectionText,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error reading file: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('Annex1 MCP server running on stdio');