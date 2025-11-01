/**
 * VerifiedX API Client
 * Provides methods to interact with the VerifiedX blockchain API
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  VerifiedXConfig,
  PaginatedResponse,
  Address,
  Transaction,
  Block,
  NFT,
  FungibleToken,
  MasterNode,
  MasterNodeMap,
  NetworkMetrics,
  Circulation,
  QueryParams,
  APIError,
} from './types.js';

const BASE_URLS = {
  mainnet: 'https://data.verifiedx.io/api',
  testnet: 'https://data-testnet.verifiedx.io/api',
};

export class VerifiedXClient {
  private client: AxiosInstance;
  private baseURL: string;

  /**
   * Create a new VerifiedX API client
   * @param config Configuration options
   */
  constructor(config: VerifiedXConfig = {}) {
    const network = config.network || 'mainnet';
    this.baseURL = BASE_URLS[network];

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add Bearer token if provided
    if (config.apiToken) {
      headers['Authorization'] = `Bearer ${config.apiToken}`;
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: config.timeout || 30000,
      headers,
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<APIError>) => {
        if (error.response) {
          const message = error.response.data?.detail || error.response.data?.message || error.message;
          throw new Error(`API Error (${error.response.status}): ${message}`);
        } else if (error.request) {
          throw new Error('Network error: No response received from API');
        } else {
          throw new Error(`Request error: ${error.message}`);
        }
      }
    );
  }

  // ==================== ADDRESS METHODS ====================

  /**
   * Get list of addresses with optional filters
   * @param params Query parameters for filtering and pagination
   */
  async getAddresses(params?: QueryParams): Promise<PaginatedResponse<Address>> {
    const response = await this.client.get<PaginatedResponse<Address>>('/addresses/', { params });
    return response.data;
  }

  /**
   * Get detailed information for a specific address
   * @param address The address to query
   */
  async getAddress(address: string): Promise<Address> {
    const response = await this.client.get<Address>(`/addresses/${address}/`);
    return response.data;
  }

  /**
   * Get token balances for a specific address
   * @param address The address to query
   */
  async getAddressTokens(address: string): Promise<Address> {
    const response = await this.client.get<Address>(`/addresses/${address}/tokens/`);
    return response.data;
  }

  /**
   * Lookup an address by ADNR domain name
   * @param domain The domain name to resolve
   */
  async getAddressByDomain(domain: string): Promise<Address> {
    const response = await this.client.get<Address>(`/addresses/adnr/${domain}/`);
    return response.data;
  }

  // ==================== TRANSACTION METHODS ====================

  /**
   * Get list of transactions with optional filters
   * @param params Query parameters for filtering and pagination
   */
  async getTransactions(params?: QueryParams): Promise<PaginatedResponse<Transaction>> {
    const response = await this.client.get<PaginatedResponse<Transaction>>('/transaction/', { params });
    return response.data;
  }

  /**
   * Get detailed information for a specific transaction
   * @param hash The transaction hash
   */
  async getTransaction(hash: string): Promise<Transaction> {
    const response = await this.client.get<Transaction>(`/transaction/${hash}/`);
    return response.data;
  }

  /**
   * Get all transactions for a specific address
   * @param address The address to query
   * @param params Query parameters for filtering and pagination
   */
  async getTransactionsByAddress(address: string, params?: QueryParams): Promise<PaginatedResponse<Transaction>> {
    const response = await this.client.get<PaginatedResponse<Transaction>>(`/transaction/address/${address}/`, { params });
    return response.data;
  }

  /**
   * Get transactions for multiple addresses
   * @param addresses Comma-separated list of addresses
   * @param params Query parameters for filtering and pagination
   */
  async getTransactionsByAddresses(addresses: string, params?: QueryParams): Promise<PaginatedResponse<Transaction>> {
    const response = await this.client.get<PaginatedResponse<Transaction>>(`/transaction/addresses/${addresses}/`, { params });
    return response.data;
  }

  /**
   * Get all transactions in a specific block
   * @param height The block height
   * @param params Query parameters for filtering and pagination
   */
  async getTransactionsByBlock(height: number, params?: QueryParams): Promise<PaginatedResponse<Transaction>> {
    const response = await this.client.get<PaginatedResponse<Transaction>>(`/transaction/block/${height}/`, { params });
    return response.data;
  }

  // ==================== BLOCK METHODS ====================

  /**
   * Get list of blocks with optional filters
   * @param params Query parameters for filtering and pagination
   */
  async getBlocks(params?: QueryParams): Promise<PaginatedResponse<Block>> {
    const response = await this.client.get<PaginatedResponse<Block>>('/blocks/', { params });
    return response.data;
  }

  /**
   * Get a specific block by height
   * @param height The block height
   */
  async getBlock(height: number): Promise<Block> {
    const response = await this.client.get<Block>(`/blocks/${height}/`);
    return response.data;
  }

  /**
   * Get a specific block by hash
   * @param hash The block hash
   */
  async getBlockByHash(hash: string): Promise<Block> {
    const response = await this.client.get<Block>(`/blocks/hash/${hash}/`);
    return response.data;
  }

  /**
   * Get blocks validated by a specific address
   * @param address The validator address
   * @param params Query parameters for filtering and pagination
   */
  async getBlocksByAddress(address: string, params?: QueryParams): Promise<PaginatedResponse<Block>> {
    const response = await this.client.get<PaginatedResponse<Block>>(`/blocks/address/${address}/`, { params });
    return response.data;
  }

  // ==================== NFT METHODS ====================

  /**
   * Get list of NFTs with optional filters
   * @param params Query parameters for filtering and pagination (owner_address, minter_address, etc.)
   */
  async getNFTs(params?: QueryParams): Promise<PaginatedResponse<NFT>> {
    const response = await this.client.get<PaginatedResponse<NFT>>('/nft/', { params });
    return response.data;
  }

  /**
   * Get detailed information for a specific NFT
   * @param identifier The NFT identifier
   */
  async getNFT(identifier: string): Promise<NFT> {
    const response = await this.client.get<NFT>(`/nft/${identifier}/`);
    return response.data;
  }

  /**
   * Get NFTs owned by multiple addresses
   * @param addresses Comma-separated list of addresses
   * @param params Query parameters for filtering and pagination
   */
  async getNFTsByAddresses(addresses: string, params?: QueryParams): Promise<PaginatedResponse<NFT>> {
    const response = await this.client.get<PaginatedResponse<NFT>>(`/nft/addresses/${addresses}/`, { params });
    return response.data;
  }

  /**
   * Get listed NFTs for a specific owner
   * @param ownerAddress The owner's address
   */
  async getListedNFTsByOwner(ownerAddress: string): Promise<PaginatedResponse<NFT>> {
    const response = await this.client.get<PaginatedResponse<NFT>>(`/nft/listed/${ownerAddress}/`);
    return response.data;
  }

  /**
   * Get ownership history for a specific NFT
   * @param identifier The NFT identifier
   * @param params Query parameters for filtering and pagination
   */
  async getNFTHistory(identifier: string, params?: QueryParams): Promise<PaginatedResponse<Transaction>> {
    const response = await this.client.get<PaginatedResponse<Transaction>>(`/nft/${identifier}/history/`, { params });
    return response.data;
  }

  // ==================== FUNGIBLE TOKEN METHODS ====================

  /**
   * Get list of fungible tokens
   * @param params Query parameters for filtering and pagination
   */
  async getFungibleTokens(params?: QueryParams): Promise<PaginatedResponse<FungibleToken>> {
    const response = await this.client.get<PaginatedResponse<FungibleToken>>('/fungible-tokens/', { params });
    return response.data;
  }

  /**
   * Get detailed information for a specific fungible token
   * @param scIdentifier The smart contract identifier
   */
  async getFungibleToken(scIdentifier: string): Promise<FungibleToken> {
    const response = await this.client.get<FungibleToken>(`/fungible-tokens/${scIdentifier}/`);
    return response.data;
  }

  // ==================== MASTER NODE METHODS ====================

  /**
   * Get list of master nodes
   * @param params Query parameters for filtering and pagination (is_active, etc.)
   */
  async getMasterNodes(params?: QueryParams): Promise<PaginatedResponse<MasterNode>> {
    const response = await this.client.get<PaginatedResponse<MasterNode>>('/masternodes/', { params });
    return response.data;
  }

  /**
   * Get detailed information for a specific master node
   * @param address The master node address
   */
  async getMasterNode(address: string): Promise<MasterNode> {
    const response = await this.client.get<MasterNode>(`/masternodes/${address}/`);
    return response.data;
  }

  /**
   * Get master node by name
   * @param name The master node name
   */
  async getMasterNodeByName(name: string): Promise<MasterNode> {
    const response = await this.client.get<MasterNode>(`/masternodes/name/${name}/`);
    return response.data;
  }

  /**
   * Get master node map data for geographic visualization
   * @param params Query parameters for filtering and pagination
   */
  async getMasterNodeMap(params?: QueryParams): Promise<PaginatedResponse<MasterNodeMap>> {
    const response = await this.client.get<PaginatedResponse<MasterNodeMap>>('/masternodes/map/', { params });
    return response.data;
  }

  // ==================== NETWORK METRICS METHODS ====================

  /**
   * Get network metrics and statistics
   */
  async getNetworkMetrics(): Promise<NetworkMetrics> {
    const response = await this.client.get<NetworkMetrics>('/network-metrics/');
    return response.data;
  }

  /**
   * Get circulation data (total supply, circulating supply, etc.)
   */
  async getCirculation(): Promise<Circulation> {
    const response = await this.client.get<Circulation>('/circulation/');
    return response.data;
  }

  /**
   * Get circulating supply only
   */
  async getCirculatingSupply(): Promise<{ circulating_supply: string }> {
    const response = await this.client.get<{ circulating_supply: string }>('/circulation/circulating/');
    return response.data;
  }

  /**
   * Get lifetime circulation metrics
   */
  async getLifetimeCirculation(): Promise<any> {
    const response = await this.client.get('/circulation/lifetime/');
    return response.data;
  }
}
