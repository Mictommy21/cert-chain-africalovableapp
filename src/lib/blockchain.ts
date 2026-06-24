// Simulated Avalanche C-Chain transaction generator.
// In production, this would post to an Avalanche smart contract
// (e.g. via ethers.js) and return the real tx hash / block number.

export function generateCertificateId(): string {
  const year = new Date().getFullYear();
  const rand = crypto.getRandomValues(new Uint8Array(4));
  const code = Array.from(rand).map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `CERT-${year}-${code}`;
}

export function generateAvalancheTxHash(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return "0x" + Array.from(bytes).map(b => b.toString(16).padStart(2, "0")).join("");
}

export function generateAvalancheBlock(): number {
  // Realistic-looking Avalanche C-Chain block height (~50M+)
  return 50_000_000 + Math.floor(Math.random() * 5_000_000);
}

export function snowtraceUrl(txHash: string): string {
  return `https://snowtrace.io/tx/${txHash}`;
}
