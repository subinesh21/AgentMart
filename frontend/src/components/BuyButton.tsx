import { useState } from 'react';
import { useAccount } from 'wagmi';
import { BrowserProvider } from 'ethers';
import { Agent, useStore } from '../state/useStore';
import { purchases } from '../api';
import {
  getContractWithSigner,
  parseEth,
  getEtherscanUrl,
} from '../utils/ethers';
import toast from 'react-hot-toast';
import { Zap, Loader2, ExternalLink } from 'lucide-react';

interface BuyButtonProps {
  agent: Agent;
}

export default function BuyButton({ agent }: BuyButtonProps) {
  const { address, isConnected } = useAccount();
  const { isAuthenticated, addOrder } = useStore();
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [purchaseMode, setPurchaseMode] = useState<'client' | 'relay'>('client');

  const handlePurchase = async () => {
    if (!isConnected || !address) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!isAuthenticated) {
      toast.error('Please sign in first');
      return;
    }

    setIsPurchasing(true);
    try {
      let txHash: string;

      if (purchaseMode === 'client') {
        txHash = await clientSidePurchase();
      } else {
        txHash = await serverRelayPurchase();
      }

      const order = await purchases.create(agent.id, txHash, agent.price);
      addOrder(order);

      toast.success(
        <div>
          <p className="font-semibold">Purchase initiated!</p>
          <a
            href={getEtherscanUrl(txHash)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-400 hover:text-primary-300 flex items-center mt-1"
          >
            View on Etherscan
            <ExternalLink className="w-3 h-3 ml-1" />
          </a>
        </div>,
        { duration: 10000 }
      );

      setShowModal(false);
    } catch (error: any) {
      console.error('Purchase error:', error);
      toast.error(error.message || 'Failed to complete purchase');
    } finally {
      setIsPurchasing(false);
    }
  };

  const clientSidePurchase = async (): Promise<string> => {
    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      const signer = await browserProvider.getSigner();

      const contract = getContractWithSigner(signer);

      const tx = await contract.purchase(agent.id, {
        value: parseEth(agent.price),
      });

      toast.loading('Waiting for transaction confirmation...', {
        id: 'tx-pending',
      });

      await tx.wait();
      toast.dismiss('tx-pending');

      return tx.hash;
    } catch (error: any) {
      if (error.code === 'ACTION_REJECTED') {
        throw new Error('Transaction rejected by user');
      }
      throw error;
    }
  };

  const serverRelayPurchase = async (): Promise<string> => {
    try {
      const response = await purchases.create(agent.id, undefined, agent.price);
      
      if (!response.txHash) {
        throw new Error('No transaction hash received from server');
      }

      return response.txHash;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Server relay failed');
    }
  };

  return (
    <>
      {/* Buy Button */}
      <button
        onClick={() => setShowModal(true)}
        disabled={!isConnected || !isAuthenticated}
        className="btn-primary w-full flex items-center justify-center space-x-2 text-lg py-3"
      >
        <Zap className="w-5 h-5" />
        <span>Buy Agent</span>
      </button>

      {/* Purchase Options Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Choose Purchase Method
            </h2>

            {/* Purchase Mode Selection */}
            <div className="space-y-3 mb-6">
              {/* Client-side option */}
              <button
                onClick={() => setPurchaseMode('client')}
                className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${
                  purchaseMode === 'client'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">
                      Pay with My Wallet
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      You sign transaction and pay gas fees
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      purchaseMode === 'client'
                        ? 'border-primary-500 bg-primary-500'
                        : 'border-gray-300'
                    }`}
                  >
                    {purchaseMode === 'client' && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                </div>
              </button>

              {/* Server-relay option */}
              <button
                onClick={() => setPurchaseMode('relay')}
                className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${
                  purchaseMode === 'relay'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">
                      Sponsored Transaction
                      <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                        Free Gas
                      </span>
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Server pays gas fees (faster checkout)
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      purchaseMode === 'relay'
                        ? 'border-primary-500 bg-primary-500'
                        : 'border-gray-300'
                    }`}
                  >
                    {purchaseMode === 'relay' && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                </div>
              </button>
            </div>

            {/* Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Agent:</span>
                <span className="font-semibold">{agent.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Price:</span>
                <span className="font-bold text-lg">{agent.price} ETH</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={isPurchasing}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handlePurchase}
                disabled={isPurchasing}
                className="btn-primary flex-1 flex items-center justify-center space-x-2"
              >
                {isPurchasing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Confirm Purchase</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
