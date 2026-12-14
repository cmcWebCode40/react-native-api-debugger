import type { NetworkRequestHeaders } from '../types';

export const formatHeaders = (headers?: NetworkRequestHeaders): string => {
  if (!headers || typeof headers !== 'object') return 'No headers';
  return Object.entries(headers)
    .map(([key, value]: [string, string]) => `${key}: ${value}`)
    .join('\n');
};

export const formatBody = (body?: string | null): string => {
  if (!body) return 'No body';
  try {
    const parsed = JSON.parse(body);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return body;
  }
};

export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

export const formatDuration = (ms: number): string => {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  return `${(ms / 60000).toFixed(2)}m`;
};

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export const truncateUrl = (url: string, maxLength: number = 50): string => {
  if (url.length <= maxLength) return url;
  return `${url.substring(0, maxLength)}...`;
};

export const extractDomain = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return url;
  }
};

export const extractPath = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.pathname + urlObj.search;
  } catch {
    return url;
  }
};

export interface UrlParts {
  /** Scheme + host, e.g. `https://api.example.com` (no path, no query). */
  baseUrl: string;
  /** Resource path only, e.g. `/v1/users` (no query). */
  endpointPath: string;
  /** Query string including the leading `?`, or an empty string. */
  query: string;
  /** The complete URL: base + endpoint + query. */
  fullUrl: string;
}

/** Returns just the origin (`scheme://host`) of a URL. */
export const getBaseUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return `${urlObj.protocol}//${urlObj.host}`;
  } catch {
    return url;
  }
};

/** Returns just the resource path of a URL (no query string). */
export const getEndpointPath = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.pathname;
  } catch {
    return url;
  }
};

/** Returns the query string of a URL including the leading `?`, or `''`. */
export const getQueryString = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.search;
  } catch {
    return '';
  }
};

/** Splits a URL into its base, endpoint path, query and full forms. */
export const getUrlParts = (url: string): UrlParts => ({
  baseUrl: getBaseUrl(url),
  endpointPath: getEndpointPath(url),
  query: getQueryString(url),
  fullUrl: url,
});
