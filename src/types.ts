/**
 * Type definitions for VerifiedX API
 * Based on actual API responses from data.verifiedx.io
 */

/** Configuration for VerifiedXClient */
export interface VerifiedXConfig {
  /** Network to use: 'mainnet' or 'testnet' */
  network?: 'mainnet' | 'testnet';
  /** Optional API token for authenticated requests */
  apiToken?: string;
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
}

/** Generic pagination response wrapper */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/** ADNR (Address Domain Name Registry) */
export interface Adnr {
  address: string;
  domain: string;
  create_transaction?: Transaction;
  is_btc?: boolean;
  btc_address?: string;
}

/** Address information */
export interface Address {
  address: string;
  balance: string;
  adnr?: Adnr | null;
}

/** Transaction details */
export interface Transaction {
  hash: string;
  height: number;
  type: number;
  to_address: string;
  from_address: string;
  total_amount: string;
  total_fee: string;
  date_crafted: string;
  signature: string;
  nft?: NFT | null;
  callback_details?: any;
  recovery_details?: any;
}

/** Block information */
export interface Block {
  height: number;
  hash: string;
  previous_hash: string;
  validator_address: string;
  validator_signature: string;
  merkle_root: string;
  state_root: string;
  date_crafted: string;
  transactions: Transaction[];
  master_node?: MasterNode;
}

/** NFT metadata and information */
export interface NFT {
  identifier: string;
  name: string;
  description: string;
  minter_address: string;
  owner_address: string;
  smart_contract_data: string;
  primary_asset_name: string;
  primary_asset_size: number;
  minted_at: string;
  data: Record<string, any>;
  asset_urls: string[];
  is_listed: boolean;
  mint_transaction?: Transaction;
}

/** Fungible token information */
export interface FungibleToken {
  sc_identifier: string;
  name: string;
  ticker: string;
  owner_address: string;
  can_mint: boolean;
  can_burn: boolean;
  can_vote: boolean;
  decimal_places: number;
  image_url?: string;
  banned_addresses: string[];
}

/** Master node information */
export interface MasterNode {
  address: string;
  name: string;
  is_active: boolean;
  date_connected: string;
  city?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  block_count: number;
}

/** Master node map data for geographic display */
export interface MasterNodeMap {
  address: string;
  name: string;
  is_active: boolean;
  city?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

/** Network metrics */
export interface NetworkMetrics {
  block_difference_average: number;
  block_last_received: string;
  [key: string]: any;
}

/** Circulation data */
export interface Circulation {
  balance: string;
  staked: string;
  total_supply: string;
  circulating_supply: string;
  [key: string]: any;
}

/** Shop/Marketplace listing */
export interface Shop {
  id: number;
  name: string;
  description: string;
  owner_address: string;
  url: string;
  is_published: boolean;
  is_online: boolean;
  is_third_party: boolean;
}

/** Marketplace collection */
export interface Collection {
  id: number;
  name: string;
  description: string;
  shop: number;
}

/** Marketplace listing */
export interface Listing {
  listing_id: string;
  collection: number;
  smart_contract_uid: string;
  nft: NFT;
  owner_address: string;
  start_date: string;
  end_date?: string;
  buy_now_price?: string;
  floor_price?: string;
  reserve_price?: string;
  auction?: any;
  bids: Bid[];
}

/** Bid on marketplace listing */
export interface Bid {
  bid_id: string;
  address: string;
  signature: string;
  amount: string;
  send_time: string;
  is_buy_now: boolean;
  is_processed: boolean;
  status: string;
}

/** Query parameters for list endpoints */
export interface QueryParams {
  ordering?: string;
  search?: string;
  page?: number;
  limit?: number;
  [key: string]: any;
}

/** Error response from API */
export interface APIError {
  detail?: string;
  message?: string;
  [key: string]: any;
}
