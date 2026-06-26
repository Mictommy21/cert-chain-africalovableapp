// Avalanche Fuji Testnet integration via ethers v6.
import { BrowserProvider, Contract, type Eip1193Provider } from "ethers";

export const FUJI_CHAIN_ID = 43113;
export const FUJI_CHAIN_ID_HEX = "0xa869";
export const CONTRACT_ADDRESS = "0x0c97319FE7bc56bBa593cb65C53bc08ba8e731Af";

export const FUJI_PARAMS = {
  chainId: FUJI_CHAIN_ID_HEX,
  chainName: "Avalanche Fuji Testnet",
  nativeCurrency: { name: "Avalanche", symbol: "AVAX", decimals: 18 },
  rpcUrls: ["https://api.avax-test.network/ext/bc/C/rpc"],
  blockExplorerUrls: ["https://testnet.snowtrace.io"],
};

export const EDU_VERIFY_ABI = [
  {
    inputs: [
      { internalType: "string", name: "certificateId", type: "string" },
      { internalType: "string", name: "studentName", type: "string" },
      { internalType: "string", name: "course", type: "string" },
    ],
    name: "issueCertificate",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "string", name: "", type: "string" }],
    name: "certificates",
    outputs: [
      { internalType: "string", name: "studentName", type: "string" },
      { internalType: "string", name: "course", type: "string" },
      { internalType: "bool", name: "exists", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "string", name: "certificateId", type: "string" }],
    name: "verifyCertificate",
    outputs: [
      { internalType: "string", name: "", type: "string" },
      { internalType: "string", name: "", type: "string" },
      { internalType: "bool", name: "", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
] as const;

declare global {
  interface Window {
    ethereum?: Eip1193Provider & {
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

export function getInjectedProvider() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("Core Wallet or MetaMask not detected. Install Core Wallet to continue.");
  }
  return window.ethereum;
}

export async function ensureFujiNetwork() {
  const eth = getInjectedProvider();
  try {
    await eth.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: FUJI_CHAIN_ID_HEX }],
    });
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 4902 || code === -32603) {
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [FUJI_PARAMS],
      });
    } else {
      throw err;
    }
  }
}

export async function connectWallet(): Promise<string> {
  const eth = getInjectedProvider();
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  await ensureFujiNetwork();
  return accounts[0];
}

export async function getSignerContract() {
  const eth = getInjectedProvider();
  await ensureFujiNetwork();
  const provider = new BrowserProvider(eth);
  const signer = await provider.getSigner();
  return new Contract(CONTRACT_ADDRESS, EDU_VERIFY_ABI, signer);
}

export async function getReadContract() {
  const eth = getInjectedProvider();
  const provider = new BrowserProvider(eth);
  return new Contract(CONTRACT_ADDRESS, EDU_VERIFY_ABI, provider);
}

export type OnChainCertificate = {
  studentName: string;
  course: string;
  exists: boolean;
};

export async function issueCertificateOnChain(
  certificateId: string,
  studentName: string,
  course: string,
) {
  const contract = await getSignerContract();
  const tx = await contract.issueCertificate(certificateId, studentName, course);
  const receipt = await tx.wait();
  return {
    txHash: tx.hash as string,
    blockNumber: Number(receipt?.blockNumber ?? 0),
  };
}

export async function verifyCertificateOnChain(
  certificateId: string,
): Promise<OnChainCertificate> {
  const contract = await getReadContract();
  const [studentName, course, exists] = await contract.verifyCertificate(certificateId);
  return { studentName, course, exists };
}

export function fujiSnowtraceTx(txHash: string) {
  return `https://testnet.snowtrace.io/tx/${txHash}`;
}

export function fujiSnowtraceAddress(addr: string) {
  return `https://testnet.snowtrace.io/address/${addr}`;
}
