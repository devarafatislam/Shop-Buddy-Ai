import dns from "node:dns";
import { MongoClient, type MongoClientOptions } from "mongodb";

/**
 * `mongodb+srv://` URIs need a DNS SRV lookup. Some machines (local DNS proxies,
 * VPNs, certain routers, Windows setups where Node sees 127.0.0.1 as DNS) refuse
 * SRV queries and the driver fails with `querySrv ECONNREFUSED`. When that
 * happens we switch Node's resolver to public DNS once and retry.
 * Override the servers with DNS_SERVERS="8.8.8.8,1.1.1.1".
 */
let publicDnsApplied = false;

function isSrvDnsError(err: unknown) {
  return err instanceof Error && /querySrv|queryTxt/i.test(err.message);
}

function switchToPublicDns() {
  if (publicDnsApplied) return;
  publicDnsApplied = true;
  const servers = (process.env.DNS_SERVERS ?? "8.8.8.8,1.1.1.1,8.8.4.4")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  dns.setServers(servers);
  dns.promises.setServers(servers);
  console.warn(`[mongo] SRV DNS lookup failed with the system resolver; using ${servers.join(", ")}`);
}

export async function connectMongo(uri: string, options: MongoClientOptions): Promise<MongoClient> {
  try {
    return await new MongoClient(uri, options).connect();
  } catch (err) {
    if (!uri.startsWith("mongodb+srv://") || !isSrvDnsError(err)) throw err;
    switchToPublicDns();
    return new MongoClient(uri, options).connect();
  }
}
