import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { agents } from '../api';
import { useStore } from '../state/useStore';
import { Sparkles, TrendingUp, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AgentList() {
  const { agents: storeAgents, setAgents } = useStore();
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      const data = await agents.getAll();
      setAgents(data);
    } catch (error: any) {
      console.error('Failed to load agents:', error);
      toast.error('Failed to load agents');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(storeAgents.map((a) => a.category))];
  const filteredAgents =
    filter === 'all'
      ? storeAgents
      : storeAgents.filter((a) => a.category === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Discover AI Agents
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Browse our marketplace of powerful AI agents. Purchase once, use forever.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex justify-center space-x-2 mb-8 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setFilter(category)}
            className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
              filter === category
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Agent Grid */}
      {filteredAgents.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No agents found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <Link
              key={agent.id}
              to={`/agent/${agent.id}`}
              className="card group cursor-pointer"
            >
              {/* Agent Icon/Image */}
              <div className="w-full h-48 bg-gradient-to-br from-primary-400 to-indigo-600 rounded-lg mb-4 flex items-center justify-center text-6xl group-hover:scale-105 transition-transform">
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

              {/* Agent Info */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {agent.name}
                  </h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 capitalize">
                    {agent.category}
                  </span>
                </div>

                <p className="text-gray-600 text-sm line-clamp-2">
                  {agent.description}
                </p>

                {/* Stats */}
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  {agent.rating && (
                    <div className="flex items-center">
                      <Sparkles className="w-4 h-4 mr-1 text-yellow-500" />
                      <span>{agent.rating.toFixed(1)}</span>
                    </div>
                  )}
                  {agent.totalPurchases && (
                    <div className="flex items-center">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      <span>{agent.totalPurchases} purchases</span>
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {agent.price} ETH
                    </p>
                    <p className="text-xs text-gray-500">One-time purchase</p>
                  </div>
                  <button className="btn-primary flex items-center space-x-2">
                    <Zap className="w-4 h-4" />
                    <span>Buy Now</span>
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
