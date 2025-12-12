import { useState, useEffect } from 'react';
import { useAccount, useSignMessage, useDisconnect } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { auth } from '../api';
import { useStore } from '../state/useStore';
import toast from 'react-hot-toast';
import { LogOut, CheckCircle } from 'lucide-react';

export default function WalletConnect() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { disconnect } = useDisconnect();
  const { isAuthenticated, setAuth, clearAuth } = useStore();
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isConnected && isAuthenticated) {
      clearAuth();
    }
  }, [isConnected, isAuthenticated, clearAuth]);

  const handleSignIn = async () => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }

    setIsSigningIn(true);
    try {
      const { message } = await auth.getSignMessage(address);

      const signature = await signMessageAsync({ message });

      const { token } = await auth.verify(address, signature);

      setAuth(token, address);
      toast.success('Successfully signed in!');
    } catch (error: any) {
      console.error('Sign in error:', error);
      toast.error(error.response?.data?.error || 'Failed to sign in');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = () => {
    clearAuth();
    disconnect();
    toast.success('Signed out successfully');
  };

  return (
    <div className="flex items-center space-x-3">
      {/* RainbowKit Connect Button */}
      <ConnectButton />

      {/* Sign In/Out Button */}
      {isConnected && !isAuthenticated && (
        <button
          onClick={handleSignIn}
          disabled={isSigningIn}
          className="btn-primary flex items-center space-x-2"
        >
          {isSigningIn ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Signing...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Sign In</span>
            </>
          )}
        </button>
      )}

      {isAuthenticated && (
        <button
          onClick={handleSignOut}
          className="btn-secondary flex items-center space-x-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      )}
    </div>
  );
}
