// src/App.tsx

// --- CHANGE #1: Import React ---
import React from "react"; // Added this for React.Fragment
// --- END OF CHANGE #1 ---

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract } from "wagmi";
import { celoSepolia } from "wagmi/chains";
import { CreateProposal } from "./CreateProposal";
import { MintToken } from "./MintToken";
import { VoteComponent } from "./VoteComponent";
import { TokenBalance } from "./TokenBalance";
import Footer from "./Footer";
import { formatEther } from "viem";

// --- PASTE YOUR VOTING CONTRACT INFO HERE ---
const VOTING_CONTRACT_ADDRESS = "0x1f17536a43312765C3c89107364022Dc34ca352c";
const VOTING_CONTRACT_ABI = [
  // ... Your full VotingContract ABI goes here ...
  {
    "inputs": [{"internalType": "address","name": "_tokenAddress","type": "address"}],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true,"internalType": "address","name": "voter","type": "address"},
      {"indexed": false,"internalType": "uint256","name": "proposalId","type": "uint256"},
      {"indexed": false,"internalType": "uint256","name": "amount","type": "uint256"}
    ],
    "name": "Voted",
    "type": "event"
  },
  {
    "inputs": [{"internalType": "string","name": "_name","type": "string"}],
    "name": "createProposal",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllProposals",
    "outputs": [{"components": [{"internalType": "string","name": "name","type": "string"},{"internalType": "uint256","name": "voteCount","type": "uint256"}],"internalType": "struct VotingContract.Proposal[]","name": "","type": "tuple[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address","name": "_voter","type": "address"}],
    "name": "getVoterChoice",
    "outputs": [{"internalType": "string","name": "","type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address","name": "","type": "address"}],
    "name": "hasVoted",
    "outputs": [{"internalType": "bool","name": "","type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256","name": "","type": "uint256"}],
    "name": "proposals",
    "outputs": [{"internalType": "string","name": "name","type": "string"},{"internalType": "uint256","name": "voteCount","type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256","name": "_proposalId","type": "uint256"},{"internalType": "uint256","name": "_amount","type": "uint256"}],
    "name": "vote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "voteToken",
    "outputs": [{"internalType": "contract IERC20","name": "","type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address","name": "","type": "address"}],
    "name": "voterHistory",
    "outputs": [{"internalType": "uint256","name": "","type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;
// --- END OF CONTRACT INFO ---

// ==========================================================
// --- CHANGE #2: Added your Admin wallet address ---
// ==========================================================
const ADMIN_ADDRESS = "0x25876cf3dF8B4F8EA8F24eDdE81162c40f5Fdddc";

type Proposal = {
  name: string;
  voteCount: bigint;
};

function App() {
  const { address } = useAccount();

  // ==========================================================
  // --- CHANGE #3: Added a check to see if the user is the Admin ---
  // ==========================================================
  const is_Admin = address && address.toLowerCase() === ADMIN_ADDRESS.toLowerCase();

  const { data: proposals, isLoading, refetch } = useReadContract({
    address: VOTING_CONTRACT_ADDRESS,
    abi: VOTING_CONTRACT_ABI,
    functionName: "getAllProposals",
    chainId: celoSepolia.id,
    query: {
      refetchInterval: 5000, // Refetch every 5 seconds to catch new votes
    }
  });

  return (
    <div className="app-container">
      <header
    className="app-header fade-in-glow delay-1"
      >
        <h1 className="app-header-title">BallotDAO</h1>
        <ConnectButton />
      </header>

      <p className="intro-text fade-in delay-1">
        Welcome to the decentralized voting platform. Connect your wallet to see
        your tokens, create proposals as an admin, or vote on existing issues.
      </p>

      <hr />

      {/* ========================================================== */}
      {/* --- CHANGE #4: This section now only shows if you are the Admin --- */}
      {/* ========================================================== */}
      {is_Admin && (
        <div className="admin-panel card fade-in delay-2">
          <h2>Welcome, Admin!</h2>
          <CreateProposal onProposalCreated={refetch} />
          <MintToken />
          <TokenBalance />
        </div>
      )}

      

      {/* ========================================================== */}
      {/* --- CHANGE #5: This section now only shows for regular users --- */}
      {/* ========================================================== */}
      {address && !is_Admin && (
        <div className="user-panel card fade-in delay-2">
          <h3>Your Wallet Address:</h3>
          <p style={{ wordBreak: "break-all" }}>{address}</p>
          <TokenBalance />
        </div>
      )}

      <hr style={{ border: "none", borderTop: "1px solid #374151", margin: "2rem 0" }} />

      {/* This "Available Proposals" section is visible to everyone */}
      <div className="fade-in delay-3">
        <h2 style={{ fontSize: "1.75rem", marginBottom: "1rem" }}>Available Candiates</h2>
        {isLoading && <p>Loading Candiates...</p>}
        {proposals && (
          <ul style={{ paddingLeft: 0, listStyleType: "none", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {(proposals as Proposal[]).map((proposal, index) => (
              <React.Fragment key={index}>
                <li key={index} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "1.25rem", fontWeight: "800" }}>{proposal.name}</span>
                  <span style={{ color: "#81a2ffff", fontWeight: "900" }}>Votes: {proposal.voteCount.toString()}</span>
                </div> (Votes: {formatEther(proposal.voteCount)})
                </li>
                {/* This part is unchanged: VoteComponent shows if any user is connected */}
                {address && (
                  <VoteComponent proposalId={index} onVoteSuccess={refetch} />
                )}
              </React.Fragment>
            ))}
          </ul>
        )}
        {proposals && (proposals as Proposal[]).length === 0 && (
          <p style={{ color: "#6b7280" }}>No Candiates have been created yet. Ask the admin to create one!</p>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default App;