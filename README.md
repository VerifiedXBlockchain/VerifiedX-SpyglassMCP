# VerifiedX Spyglass MCP Server

A Model Context Protocol (MCP) server providing seamless access to the VerifiedX blockchain API. This server enables Claude and other MCP clients to interact with blockchain data including addresses, transactions, blocks, NFTs, and fungible tokens.

## Features

- **Complete Blockchain Access**: Query addresses, transactions, blocks, and network statistics
- **NFT & Token Support**: Search and retrieve NFT metadata, fungible token information
- **Master Node Data**: Access validator information and network topology
- **Optional Authentication**: Works immediately for read operations, optional token for write operations
- **Docker Support**: Easy deployment with Docker and docker-compose
- **Type-Safe**: Built with TypeScript for reliability and IDE support
- **Rate Limiting Aware**: Respects API rate limits (300 requests/minute)

## Prerequisites

- **Node.js 20+** (for local installation)
- **Docker** (optional, for containerized deployment)
- **VerifiedX API Access** (public read endpoints, optional token for authenticated operations)
- **Make** (optional, for using Makefile commands)

## Quick Start with Makefile

This project includes a comprehensive Makefile with all common commands. To see all available commands:

```bash
make help
```

### Quick Start Commands

```bash
# Check prerequisites
make check

# Install dependencies and build
make quick-start

# Test with MCP Inspector
make inspector

# Run the server
make start

# Or use Docker
make docker-run
```

### Common Makefile Commands

| Command | Description |
|---------|-------------|
| `make install` | Install Node.js dependencies |
| `make build` | Build TypeScript code |
| `make dev` | Run in development mode with auto-reload |
| `make start` | Build and run the server |
| `make test` | Test server startup |
| `make inspector` | Run MCP Inspector for testing |
| `make docker-build` | Build Docker image |
| `make docker-run` | Build and run Docker container |
| `make clean` | Remove build artifacts |
| `make status` | Show project status |
| `make all` | Full build pipeline |

See `make help` for the complete list of available commands.

## Installation

### Local Installation

1. **Clone and install dependencies:**

```bash
git clone git@github.com:VerifiedXBlockchain/VerifiedX-SpyglassMCP.git
cd VerifiedX-SpyglassMCP
npm install
```

2. **Build the TypeScript code:**

```bash
npm run build
```

3. **Configure environment (optional):**

```bash
cp .env.example .env
# Edit .env to set VERIFIEDX_NETWORK and optionally VERIFIEDX_API_TOKEN
```

4. **Run the server:**

```bash
npm start
# or for development with auto-reload:
npm run dev
```

### Docker Installation

1. **Build the Docker image:**

```bash
docker build -t verifiedx-mcp-server .
```

2. **Run with Docker:**

```bash
docker run --rm -i verifiedx-mcp-server
```

3. **Or use docker-compose:**

```bash
docker-compose up
```

## Configuration

### Environment Variables

- `VERIFIEDX_NETWORK`: Network to use (`mainnet` or `testnet`). Default: `mainnet`
- `VERIFIEDX_API_TOKEN`: Optional API token for authenticated requests. Leave empty for read-only mode.

### Network URLs

- **Mainnet**: `https://data.verifiedx.io/api/`
- **Testnet**: `https://data-testnet.verifiedx.io/api/`

### Authentication

Most blockchain data endpoints (addresses, transactions, blocks, NFTs, tokens) are **publicly accessible without authentication**. Authentication is only required for:

- Write operations (POST/PATCH/DELETE)
- Chat/messaging features
- Raw transaction submission
- User-specific data

To enable authenticated operations, set `VERIFIEDX_API_TOKEN` in your environment.

## MCP Client Configuration

### Claude Desktop

Add to your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%/Claude/claude_desktop_config.json`

#### Local Installation:

```json
{
  "mcpServers": {
    "verifiedx": {
      "command": "node",
      "args": ["/absolute/path/to/verifiedx-mcp-server/build/index.js"],
      "env": {
        "VERIFIEDX_NETWORK": "mainnet"
      }
    }
  }
}
```

#### Docker Installation:

```json
{
  "mcpServers": {
    "verifiedx": {
      "command": "docker",
      "args": ["run", "--rm", "-i", "verifiedx-mcp-server"],
      "env": {
        "VERIFIEDX_NETWORK": "mainnet"
      }
    }
  }
}
```

#### With Authentication:

```json
{
  "mcpServers": {
    "verifiedx": {
      "command": "node",
      "args": ["/absolute/path/to/verifiedx-mcp-server/build/index.js"],
      "env": {
        "VERIFIEDX_NETWORK": "mainnet",
        "VERIFIEDX_API_TOKEN": "your-jwt-token-here"
      }
    }
  }
}
```

### Claude Code

Similar configuration in your Claude Code settings.

## Available Tools

The server provides 22 tools organized into 6 categories:

### Address Tools

- `get_address` - Get address balance and information
- `get_address_tokens` - Get token balances for an address
- `get_address_transactions` - Get transaction history with pagination
- `lookup_domain` - Resolve ADNR domain to address

### Transaction Tools

- `get_transaction` - Get transaction details by hash
- `list_transactions` - List recent transactions
- `get_block_transactions` - Get all transactions in a block

### Block Tools

- `get_latest_blocks` - Get most recent blocks
- `get_block` - Get block by height or hash
- `get_blocks_by_validator` - Get blocks by validator address

### NFT Tools

- `list_nfts` - List NFTs with filters (owner, minter)
- `get_nft` - Get NFT details and metadata
- `get_nft_history` - Get NFT ownership history
- `search_nfts_by_owner` - Find all NFTs by owner

### Token Tools

- `list_fungible_tokens` - List all fungible tokens
- `get_fungible_token` - Get token details

### Master Node Tools

- `list_master_nodes` - List validator nodes
- `get_master_node` - Get node details by address/name
- `get_master_node_map` - Get geographic node data

### Network Tools

- `get_network_metrics` - Get network statistics
- `get_circulation` - Get supply metrics
- `get_circulating_supply` - Get circulating supply only

## Usage Examples

Once connected to Claude, you can ask questions like:

- "What's the balance of address VFX1...?"
- "Show me the latest 5 blocks on VerifiedX"
- "Get transaction details for hash abc123..."
- "List all NFTs owned by address VFX1..."
- "What are the current network metrics?"
- "How many master nodes are active?"
- "Get circulation data for VFX tokens"

## Testing

### Test with MCP Inspector

The MCP Inspector is a great tool for testing your server:

```bash
npx @modelcontextprotocol/inspector build/index.js
```

This opens a web interface where you can:
- View all available tools
- Test tool calls with different parameters
- See request/response data
- Debug issues

### Manual Testing

You can also test by running the server and sending MCP protocol messages:

```bash
npm start
```

## Development

### Project Structure

```
verifiedx-mcp-server/
├── src/
│   ├── index.ts              # MCP server and tool handlers
│   ├── verifiedx-client.ts   # API client implementation
│   └── types.ts              # TypeScript type definitions
├── build/                    # Compiled JavaScript (generated)
├── Dockerfile                # Docker configuration
├── docker-compose.yml        # Docker Compose setup
├── package.json              # Node.js dependencies
├── tsconfig.json             # TypeScript configuration
├── .env.example              # Environment template
└── README.md                 # This file
```

### Development Commands

```bash
npm run dev      # Run with auto-reload (tsx)
npm run build    # Compile TypeScript
npm start        # Run compiled code
```

### Adding New Tools

1. Add the tool definition to the `tools` array in `src/index.ts`
2. Add the corresponding case in the switch statement
3. Implement the handler using the `VerifiedXClient` methods
4. Rebuild and test

## API Documentation

For detailed API endpoint documentation, visit:
- **Main Docs**: https://docs.verifiedx.io/docs/integration/web-api/
- **Swagger UI**: https://data.verifiedx.io/docs/
- **OpenAPI Spec**: https://data.verifiedx.io/docs.json

## Rate Limiting

The VerifiedX API has a rate limit of **300 requests per minute**. The server doesn't implement client-side rate limiting, so be mindful of your usage patterns.

## Error Handling

The server provides descriptive error messages for common issues:

- **404 errors**: Resource not found (invalid address, transaction hash, etc.)
- **Authentication errors**: Token missing or invalid for protected endpoints
- **Network errors**: Connection issues with the API
- **Validation errors**: Invalid parameters passed to tools

Errors are returned in the MCP response with `isError: true`.

## Troubleshooting

### Server won't start

- Ensure Node.js 20+ is installed: `node --version`
- Check dependencies are installed: `npm install`
- Verify TypeScript compiled: `npm run build`

### Tools returning errors

- Check network connectivity to `data.verifiedx.io`
- Verify the address/hash format is correct (VerifiedX addresses start with "VFX1")
- For write operations, ensure `VERIFIEDX_API_TOKEN` is set

### Docker issues

- Ensure Docker is running: `docker --version`
- Rebuild image after code changes: `docker-compose build`
- Check logs: `docker-compose logs`

### MCP connection issues

- Verify the path to `build/index.js` is absolute in your config
- Check that the server builds successfully: `npm run build`
- Test with MCP Inspector first before connecting to Claude

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Links

- **VerifiedX Platform**: https://verifiedx.io
- **API Documentation**: https://docs.verifiedx.io
- **MCP Protocol**: https://modelcontextprotocol.io
- **Claude Desktop**: https://claude.ai/download

## Support

For issues and questions:

- **API Issues**: Contact VerifiedX support
- **MCP Server Issues**: Open an issue on GitHub
- **General Questions**: See VerifiedX documentation

---

Built with the Model Context Protocol SDK and TypeScript.
