// src/VoteComponent.tsx

import { useState, useEffect } from "react"; // <-- 1. Import useEffect
import { 
  useWriteContract, 
  useAccount, 
  useWaitForTransactionReceipt // <-- 2. Import the new hook
} from "wagmi";
import { celoSepolia } from "wagmi/chains";
import { parseEther } from "viem";

// ====================================================================
// --- YOUR CONTRACT INFO (No changes needed here) ---
// ====================================================================

const VOTE_TOKEN_ADDRESS = "0x9256279569fce723E5DCe853e4D8aF582BD3625D";



// --- This is your VoteToken ABI ---



const VOTE_TOKEN_ABI = [



  {"inputs": [{"internalType": "address","name": "initialOwner","type": "address"}],"stateMutability": "nonpayable","type": "constructor"},



  {"inputs": [{"internalType": "address","name": "spender","type": "address"},{"internalType": "uint256","name": "allowance","type": "uint256"},{"internalType": "uint256","name": "needed","type": "uint256"}],"name": "ERC20InsufficientAllowance","type": "error"},



  {"inputs": [{"internalType": "address","name": "sender","type": "address"},{"internalType": "uint256","name": "balance","type": "uint256"},{"internalType": "uint256","name": "needed","type": "uint256"}],"name": "ERC20InsufficientBalance","type": "error"},



  {"inputs": [{"internalType": "address","name": "approver","type": "address"}],"name": "ERC20InvalidApprover","type": "error"},



  {"inputs": [{"internalType": "address","name": "receiver","type": "address"}],"name": "ERC20InvalidReceiver","type": "error"},



  {"inputs": [{"internalType": "address","name": "sender","type": "address"}],"name": "ERC20InvalidSender","type": "error"},



  {"inputs": [{"internalType": "address","name": "spender","type": "address"}],"name": "ERC20InvalidSpender","type": "error"},



  {"inputs": [{"internalType": "address","name": "owner","type": "address"}],"name": "OwnableInvalidOwner","type": "error"},



  {"inputs": [{"internalType": "address","name": "account","type": "address"}],"name": "OwnableUnauthorizedAccount","type": "error"},



  {"anonymous": false,"inputs": [{"indexed": true,"internalType": "address","name": "owner","type": "address"},{"indexed": true,"internalType": "address","name": "spender","type": "address"},{"indexed": false,"internalType": "uint256","name": "value","type": "uint256"}],"name": "Approval","type": "event"},



  {"anonymous": false,"inputs": [{"indexed": true,"internalType": "address","name": "previousOwner","type": "address"},{"indexed": true,"internalType": "address","name": "newOwner","type": "address"}],"name": "OwnershipTransferred","type": "event"},



  {"anonymous": false,"inputs": [{"indexed": true,"internalType": "address","name": "from","type": "address"},{"indexed": true,"internalType": "address","name": "to","type": "address"},{"indexed": false,"internalType": "uint256","name": "value","type": "uint256"}],"name": "Transfer","type": "event"},



  {"inputs": [{"internalType": "address","name": "owner","type": "address"},{"internalType": "address","name": "spender","type": "address"}],"name": "allowance","outputs": [{"internalType": "uint256","name": "","type": "uint256"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "address","name": "spender","type": "address"},{"internalType": "uint256","name": "value","type": "uint256"}],"name": "approve","outputs": [{"internalType": "bool","name": "","type": "bool"}],"stateMutability": "nonpayable","type": "function"},



  {"inputs": [{"internalType": "address","name": "account","type": "address"}],"name": "balanceOf","outputs": [{"internalType": "uint256","name": "","type": "uint256"}],"stateMutability": "view","type": "function"},



  {"inputs": [],"name": "decimals","outputs": [{"internalType": "uint8","name": "","type": "uint8"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "address","name": "to","type": "address"},{"internalType": "uint256","name": "amount","type": "uint256"}],"name": "mint","outputs": [],"stateMutability": "nonpayable","type": "function"},



  {"inputs": [],"name": "name","outputs": [{"internalType": "string","name": "","type": "string"}],"stateMutability": "view","type": "function"},



  {"inputs": [],"name": "owner","outputs": [{"internalType": "address","name": "","type": "address"}],"stateMutability": "view","type": "function"},



  {"inputs": [],"name": "renounceOwnership","outputs": [],"stateMutability": "nonpayable","type": "function"},



  {"inputs": [],"name": "symbol","outputs": [{"internalType": "string","name": "","type": "string"}],"stateMutability": "view","type": "function"},



  {"inputs": [],"name": "totalSupply","outputs": [{"internalType": "uint256","name": "","type": "uint256"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "address","name": "to","type": "address"},{"internalType": "uint256","name": "value","type": "uint256"}],"name": "transfer","outputs": [{"internalType": "bool","name": "","type": "bool"}],"stateMutability": "nonpayable","type": "function"},



  {"inputs": [{"internalType": "address","name": "from","type": "address"},{"internalType": "address","name": "to","type": "address"},{"internalType": "uint256","name": "value","type": "uint256"}],"name": "transferFrom","outputs": [{"internalType": "bool","name": "","type": "bool"}],"stateMutability": "nonpayable","type": "function"},



  {"inputs": [{"internalType": "address","name": "newOwner","type": "address"}],"name": "transferOwnership","outputs": [],"stateMutability": "nonpayable","type": "function"}



] as const;







const VOTING_CONTRACT_ADDRESS = "0x1f17536a43312765C3c89107364022Dc34ca352c";



// --- This is your VotingContract ABI ---



const VOTING_CONTRACT_ABI = [



  {"inputs": [{"internalType": "address","name": "_tokenAddress","type": "address"}],"stateMutability": "nonpayable","type": "constructor"},



  {"anonymous": false,"inputs": [{"indexed": true,"internalType": "address","name": "voter","type": "address"},{"indexed": false,"internalType": "uint256","name": "proposalId","type": "uint256"},{"indexed": false,"internalType": "uint256","name": "amount","type": "uint256"}],"name": "Voted","type": "event"},



  {"inputs": [{"internalType": "string","name": "_name","type": "string"}],"name": "createProposal","outputs": [],"stateMutability": "nonpayable","type": "function"},



  {"inputs": [],"name": "getAllProposals","outputs": [{"components": [{"internalType": "string","name": "name","type": "string"},{"internalType": "uint256","name": "voteCount","type": "uint256"}],"internalType": "struct VotingContract.Proposal[]","name": "","type": "tuple[]"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "address","name": "_voter","type": "address"}],"name": "getVoterChoice","outputs": [{"internalType": "string","name": "","type": "string"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "address","name": "","type": "address"}],"name": "hasVoted","outputs": [{"internalType": "bool","name": "","type": "bool"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "uint256","name": "","type": "uint256"}],"name": "proposals","outputs": [{"internalType": "string","name": "name","type": "string"},{"internalType": "uint256","name": "voteCount","type": "uint256"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "uint256","name": "_proposalId","type": "uint256"},{"internalType": "uint256","name": "_amount","type": "uint256"}],"name": "vote","outputs": [],"stateMutability": "nonpayable","type": "function"},



  {"inputs": [],"name": "voteToken","outputs": [{"internalType": "contract IERC20","name": "","type": "address"}],"stateMutability": "view","type": "function"},



  {"inputs": [{"internalType": "address","name": "","type": "address"}],"name": "voterHistory","outputs": [{"internalType": "uint256","name": "","type": "uint256"}],"stateMutability": "view","type": "function"}



] as const;
// --- END OF CONTRACT INFO ---

type VoteComponentProps = {
  proposalId: number;
  onVoteSuccess: () => void;
};

export function VoteComponent({ proposalId, onVoteSuccess }: VoteComponentProps) {
  const { address } = useAccount();
  const [isApproved, setIsApproved] = useState(false);
  const voteAmount = "1";

  // --- 3. Hook for Approving (We get the 'data' which is the transaction hash) ---
  const { 
    writeContract: approve, 
    data: approveHash, // <-- Get the hash of the sent transaction
    isPending: isApproving, 
    error: approveError 
  } = useWriteContract();
  
  // --- 4. NEW HOOK: We WAIT for the Approve transaction to be confirmed ---
  const { 
    isSuccess: isApproveConfirmed, // This is TRUE only when the transaction is mined
    isLoading: isWaitingForApprove 
  } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  // --- 5. Hook for Voting (We also get the 'data' for the hash) ---
  const { 
    writeContract: vote, 
    data: voteHash, // <-- Get the hash of the sent transaction
    isPending: isVoting, 
    error: voteError 
  } = useWriteContract();
  
  // --- 6. NEW HOOK: We WAIT for the Vote transaction to be confirmed ---
  const { 
    isSuccess: isVoteConfirmed, // This is TRUE only when the transaction is mined
    isLoading: isWaitingForVote 
  } = useWaitForTransactionReceipt({
    hash: voteHash,
  });

  // --- 7. Handle Approve (We REMOVE the onSuccess callback here) ---
  const handleApprove = async () => {
    approve({
      address: VOTE_TOKEN_ADDRESS,
      abi: VOTE_TOKEN_ABI,
      functionName: "approve",
      args: [VOTING_CONTRACT_ADDRESS, parseEther(voteAmount)],
      chainId: celoSepolia.id,
      account: address,
    });
  };

  // --- 8. Handle Vote (We REMOVE the onSuccess callback here) ---
  const handleVote = async () => {
    vote({
      address: VOTING_CONTRACT_ADDRESS,
      abi: VOTING_CONTRACT_ABI,
      functionName: "vote",
      args: [BigInt(proposalId), parseEther(voteAmount)],
      chainId: celoSepolia.id,
      account: address,
    });
  };

  // --- 9. NEW LOGIC: This 'useEffect' watches for the Approve confirmation ---
  // This code runs automatically AFTER 'isApproveConfirmed' becomes true.
  useEffect(() => {
    if (isApproveConfirmed) {
      console.log("Approve confirmed by blockchain!");
      setIsApproved(true); // Unlock the vote button
    }
  }, [isApproveConfirmed]);

  // --- 10. NEW LOGIC: This 'useEffect' watches for the Vote confirmation ---
  // This code runs automatically AFTER 'isVoteConfirmed' becomes true.
  useEffect(() => {
    if (isVoteConfirmed) {
      console.log("Vote confirmed by blockchain! Refetching...");
      onVoteSuccess(); // This is where we call refetch, at the correct time!
      setIsApproved(false); // Re-lock the vote button
    }
  }, [isVoteConfirmed, onVoteSuccess]);

  return (
    <div style={{ marginTop: "1rem" }}>
      
      {/* --- 11. Updated button logic for better user feedback --- */}
      <button 
        onClick={handleApprove} 
        disabled={isApproving || isWaitingForApprove} 
        className="btn btn-approve"
        style={{ marginRight: "0.5rem" }}
      >
        {isApproving ? "Check Wallet..." : isWaitingForApprove ? "Approving..." : "1. Approve (1 Vote)"}
      </button>
      
      <button 
        onClick={handleVote} 
        disabled={!isApproved || isVoting || isWaitingForVote}
        className="btn btn-vote"
      >
        {isVoting ? "Check Wallet..." : isWaitingForVote ? "Voting..." : "2. Vote"}
      </button>

      <div style={{ marginTop: "0.75rem", height: "30px" }}>
        {(isWaitingForApprove || isWaitingForVote) && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div className="loader"></div>
            <span style={{ color: "#9ca3af", fontSize: "0.9rem" }}>Processing on-chain...</span>
          </div>
        )}

      {/* --- 12. Updated feedback messages for each step --- */}
      {(isApproving || isVoting) && <p style={{ fontSize: "12px" }}>Please check your wallet...</p>}
      {(isWaitingForApprove || isWaitingForVote) && <p style={{ fontSize: "12px" }}>Waiting for blockchain confirmation...</p>}
      
      {isApproveConfirmed && isApproved && <p style={{ color: "green", fontSize: "12px" }}>Approved! You can now vote.</p>}
      {isVoteConfirmed && <p style={{ color: "green", fontSize: "12px" }}>Vote Successful!</p>}
      
      {approveError && <p style={{ color: "#f87171", fontSize: "0.9rem" }}>Approval Error: {approveError.message.split(":")[0]}</p>}
      {voteError && <p style={{ color: "#f87171", fontSize: "0.9rem" }}>Vote Error: {voteError.message.split(":")[0]}</p>}
      </div>
    </div>
  );
}