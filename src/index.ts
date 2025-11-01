#!/usr/bin/env node

/**
 * VerifiedX MCP Server
 * Model Context Protocol server for VerifiedX blockchain API integration
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { VerifiedXClient } from './verifiedx-client.js';

// Initialize the VerifiedX client
const network = (process.env.VERIFIEDX_NETWORK as 'mainnet' | 'testnet') || 'mainnet';
const apiToken = process.env.VERIFIEDX_API_TOKEN;

const client = new VerifiedXClient({
  network,
  apiToken,
});

// Define all available tools
const tools: Tool[] = [
  // ==================== ADDRESS TOOLS ====================
  {
    name: 'get_address',
    description: 'Get detailed information for a specific VerifiedX address including balance and ADNR domain. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        address: {
          type: 'string',
          description: 'The VerifiedX address to query (e.g., VFX1...)',
        },
      },
      required: ['address'],
    },
  },
  {
    name: 'get_address_tokens',
    description: 'Get token balances for a specific VerifiedX address. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        address: {
          type: 'string',
          description: 'The VerifiedX address to query',
        },
      },
      required: ['address'],
    },
  },
  {
    name: 'get_address_transactions',
    description: 'Get transaction history for a specific VerifiedX address with pagination support. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        address: {
          type: 'string',
          description: 'The VerifiedX address to query',
        },
        limit: {
          type: 'number',
          description: 'Number of transactions to return (default: 10, max: 100)',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
      },
      required: ['address'],
    },
  },
  {
    name: 'lookup_domain',
    description: 'Resolve an ADNR (Address Domain Name Registry) domain to a VerifiedX address. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'The ADNR domain name to resolve',
        },
      },
      required: ['domain'],
    },
  },

  // ==================== TRANSACTION TOOLS ====================
  {
    name: 'get_transaction',
    description: 'Get detailed information for a specific transaction by hash. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        hash: {
          type: 'string',
          description: 'The transaction hash',
        },
      },
      required: ['hash'],
    },
  },
  {
    name: 'list_transactions',
    description: 'Get a list of recent transactions with pagination support. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: 'Number of transactions to return (default: 10, max: 100)',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
        ordering: {
          type: 'string',
          description: 'Field to sort by (e.g., "-height" for descending)',
        },
      },
    },
  },
  {
    name: 'get_block_transactions',
    description: 'Get all transactions in a specific block. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        height: {
          type: 'number',
          description: 'The block height',
        },
        limit: {
          type: 'number',
          description: 'Number of transactions to return',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
      },
      required: ['height'],
    },
  },

  // ==================== BLOCK TOOLS ====================
  {
    name: 'get_latest_blocks',
    description: 'Get the most recent blocks on the VerifiedX blockchain. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: 'Number of blocks to return (default: 10, max: 100)',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
      },
    },
  },
  {
    name: 'get_block',
    description: 'Get detailed information for a specific block by height or hash. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        height: {
          type: 'number',
          description: 'The block height (use this OR hash, not both)',
        },
        hash: {
          type: 'string',
          description: 'The block hash (use this OR height, not both)',
        },
      },
    },
  },
  {
    name: 'get_blocks_by_validator',
    description: 'Get all blocks validated by a specific master node address. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        address: {
          type: 'string',
          description: 'The validator/master node address',
        },
        limit: {
          type: 'number',
          description: 'Number of blocks to return',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
      },
      required: ['address'],
    },
  },

  // ==================== NFT TOOLS ====================
  {
    name: 'list_nfts',
    description: 'List NFTs with optional filters (owner, minter) and pagination. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        owner_address: {
          type: 'string',
          description: 'Filter by owner address',
        },
        minter_address: {
          type: 'string',
          description: 'Filter by minter address',
        },
        limit: {
          type: 'number',
          description: 'Number of NFTs to return (default: 10, max: 100)',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
        search: {
          type: 'string',
          description: 'Search query for NFT name/description',
        },
      },
    },
  },
  {
    name: 'get_nft',
    description: 'Get detailed information for a specific NFT including metadata and assets. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'The NFT identifier/ID',
        },
      },
      required: ['identifier'],
    },
  },
  {
    name: 'get_nft_history',
    description: 'Get ownership transfer history for a specific NFT. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'The NFT identifier/ID',
        },
        limit: {
          type: 'number',
          description: 'Number of history entries to return',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
      },
      required: ['identifier'],
    },
  },
  {
    name: 'search_nfts_by_owner',
    description: 'Find all NFTs owned by a specific address. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        owner_address: {
          type: 'string',
          description: 'The owner address to search for',
        },
        limit: {
          type: 'number',
          description: 'Number of NFTs to return',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
      },
      required: ['owner_address'],
    },
  },

  // ==================== TOKEN TOOLS ====================
  {
    name: 'list_fungible_tokens',
    description: 'List all fungible tokens on VerifiedX blockchain. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: 'Number of tokens to return (default: 10, max: 100)',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
        search: {
          type: 'string',
          description: 'Search query for token name/ticker',
        },
      },
    },
  },
  {
    name: 'get_fungible_token',
    description: 'Get detailed information for a specific fungible token. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        sc_identifier: {
          type: 'string',
          description: 'The smart contract identifier for the token',
        },
      },
      required: ['sc_identifier'],
    },
  },

  // ==================== MASTER NODE TOOLS ====================
  {
    name: 'list_master_nodes',
    description: 'List all master nodes (validators) on the VerifiedX network. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        is_active: {
          type: 'boolean',
          description: 'Filter by active status',
        },
        limit: {
          type: 'number',
          description: 'Number of nodes to return',
        },
        page: {
          type: 'number',
          description: 'Page number for pagination',
        },
      },
    },
  },
  {
    name: 'get_master_node',
    description: 'Get detailed information for a specific master node. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        address: {
          type: 'string',
          description: 'The master node address (use this OR name)',
        },
        name: {
          type: 'string',
          description: 'The master node name (use this OR address)',
        },
      },
    },
  },
  {
    name: 'get_master_node_map',
    description: 'Get master node geographic location data for map visualization. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {
        is_active: {
          type: 'boolean',
          description: 'Filter by active status',
        },
        limit: {
          type: 'number',
          description: 'Number of nodes to return',
        },
      },
    },
  },

  // ==================== NETWORK TOOLS ====================
  {
    name: 'get_network_metrics',
    description: 'Get current network metrics and statistics for VerifiedX blockchain. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_circulation',
    description: 'Get VFX token circulation data including total supply and circulating supply. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_circulating_supply',
    description: 'Get the current circulating supply of VFX tokens only. No authentication required.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

// Create the MCP server
const server = new Server(
  {
    name: 'verifiedx-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool list requests
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution requests
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  try {
    switch (name) {
      // ==================== ADDRESS HANDLERS ====================
      case 'get_address': {
        const result = await client.getAddress(args.address as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_address_tokens': {
        const result = await client.getAddressTokens(args.address as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_address_transactions': {
        const result = await client.getTransactionsByAddress(args.address as string, {
          limit: args.limit as number,
          page: args.page as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'lookup_domain': {
        const result = await client.getAddressByDomain(args.domain as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      // ==================== TRANSACTION HANDLERS ====================
      case 'get_transaction': {
        const result = await client.getTransaction(args.hash as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'list_transactions': {
        const result = await client.getTransactions({
          limit: args.limit as number,
          page: args.page as number,
          ordering: args.ordering as string,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_block_transactions': {
        const result = await client.getTransactionsByBlock(args.height as number, {
          limit: args.limit as number,
          page: args.page as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      // ==================== BLOCK HANDLERS ====================
      case 'get_latest_blocks': {
        const result = await client.getBlocks({
          limit: args.limit as number,
          page: args.page as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_block': {
        let result;
        if (args.hash) {
          result = await client.getBlockByHash(args.hash as string);
        } else if (args.height !== undefined) {
          result = await client.getBlock(args.height as number);
        } else {
          throw new Error('Either height or hash must be provided');
        }
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_blocks_by_validator': {
        const result = await client.getBlocksByAddress(args.address as string, {
          limit: args.limit as number,
          page: args.page as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      // ==================== NFT HANDLERS ====================
      case 'list_nfts': {
        const result = await client.getNFTs({
          owner_address: args.owner_address as string,
          minter_address: args.minter_address as string,
          limit: args.limit as number,
          page: args.page as number,
          search: args.search as string,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_nft': {
        const result = await client.getNFT(args.identifier as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_nft_history': {
        const result = await client.getNFTHistory(args.identifier as string, {
          limit: args.limit as number,
          page: args.page as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'search_nfts_by_owner': {
        const result = await client.getNFTs({
          owner_address: args.owner_address as string,
          limit: args.limit as number,
          page: args.page as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      // ==================== TOKEN HANDLERS ====================
      case 'list_fungible_tokens': {
        const result = await client.getFungibleTokens({
          limit: args.limit as number,
          page: args.page as number,
          search: args.search as string,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_fungible_token': {
        const result = await client.getFungibleToken(args.sc_identifier as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      // ==================== MASTER NODE HANDLERS ====================
      case 'list_master_nodes': {
        const result = await client.getMasterNodes({
          is_active: args.is_active as boolean,
          limit: args.limit as number,
          page: args.page as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_master_node': {
        let result;
        if (args.name) {
          result = await client.getMasterNodeByName(args.name as string);
        } else if (args.address) {
          result = await client.getMasterNode(args.address as string);
        } else {
          throw new Error('Either address or name must be provided');
        }
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_master_node_map': {
        const result = await client.getMasterNodeMap({
          is_active: args.is_active as boolean,
          limit: args.limit as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      // ==================== NETWORK HANDLERS ====================
      case 'get_network_metrics': {
        const result = await client.getNetworkMetrics();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_circulation': {
        const result = await client.getCirculation();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'get_circulating_supply': {
        const result = await client.getCirculatingSupply();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log to stderr (stdout is reserved for MCP protocol)
  console.error('VerifiedX MCP Server running on stdio');
  console.error(`Network: ${network}`);
  console.error(`Authentication: ${apiToken ? 'Enabled' : 'Disabled (read-only mode)'}`);
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
