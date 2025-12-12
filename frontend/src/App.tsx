import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import WalletConnect from './components/WalletConnect';
import AgentList from './components/AgentList';
import AgentDetail from './components/AgentDetail';
import { useSocketListener } from './hooks/useSocketListener';

function App() {
  useSocketListener();

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="text-3xl">🤖</div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">AgentMart</h1>
                  <p className="text-sm text-gray-500">Decentralized AI Agent Marketplace</p>
                </div>
              </div>
              <WalletConnect />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<AgentList />} />
            <Route path="/agent/:id" element={<AgentDetail />} />
          </Routes>
        </main>

        {/* Toast Notifications */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 5000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
