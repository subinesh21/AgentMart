import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { agents } from '../api';
import { useStore, Agent } from '../state/useStore';
import BuyButton from './BuyButton';
import { ArrowLeft, Sparkles, User, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AgentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { setSelectedAgent } = useStore();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAgent();
  }, [id]);

  const loadAgent = async () => {
    if (!id) return;

    try {
      const data = await agents.getById(parseInt(id));
      setAgent(data);
      setSelectedAgent(data);
    } catch (error: any) {
      console.error('Failed to load agent:', error);
      toast.error('Failed to load agent details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Agent not found</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 btn-primary"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Marketplace</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Agent Image/Icon */}
        <div className="card">
          <div className="w-full h-96 bg-gradient-to-br from-primary-400 to-indigo-600 rounded-lg flex items-center justify-center text-9xl">
            {agent.imageUrl ? (
              <img
                src={agent.imageUrl}
                alt={agent.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              '🤖'
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Sparkles className="w-6 h-6 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {agent.rating?.toFixed(1) || 'N/A'}
              </p>
              <p className="text-sm text-gray-500">Rating</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {agent.totalPurchases || 0}
              </p>
              <p className="text-sm text-gray-500">Purchases</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <User className="w-6 h-6 text-blue-500" />
              </div>
              <p className="text-sm font-bold text-gray-900 truncate px-2">
                {agent.creator.slice(0, 6)}...
              </p>
              <p className="text-sm text-gray-500">Creator</p>
            </div>
          </div>
        </div>

        {/* Right Column - Agent Details & Purchase */}
        <div className="space-y-6">
          {/* Agent Info */}
          <div className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {agent.name}
                </h1>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 capitalize">
                  {agent.category}
                </span>
              </div>
            </div>

            <p className="text-gray-700 leading-relaxed mb-6">
              {agent.description}
            </p>

            {/* Price & Purchase */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Price</p>
                  <p className="text-4xl font-bold text-gray-900">
                    {agent.price} ETH
                  </p>
                </div>
              </div>

              {/* Buy Button Component */}
              <BuyButton agent={agent} />
            </div>
          </div>

          {/* Features */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              What you'll get
            </h2>
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span className="text-gray-700">
                  Lifetime access to this AI agent
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span className="text-gray-700">
                  Execution via backend API
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span className="text-gray-700">
                  Blockchain-verified ownership
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-3 mt-1">✓</span>
                <span className="text-gray-700">
                  Real-time transaction updates
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
