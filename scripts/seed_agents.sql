-- Seed sample agents for AgentMart

-- Insert sample creator/user
INSERT INTO users (address) VALUES ('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0')
ON CONFLICT (address) DO NOTHING;

-- Insert sample agents
INSERT INTO agents (name, description, price, category, creator, image_url) VALUES
(
    'Code Review Agent',
    'Advanced AI agent that performs comprehensive code reviews. Analyzes code quality, identifies bugs, suggests improvements, and checks for security vulnerabilities. Supports multiple programming languages including JavaScript, Python, Go, and Rust.',
    0.001,
    'Development',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
),
(
    'Content Writer Agent',
    'Professional AI content writer that generates high-quality blog posts, articles, and marketing copy. Optimized for SEO, engaging tone, and brand consistency. Can write in multiple styles and formats.',
    0.002,
    'Content',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
),
(
    'Data Analysis Agent',
    'Powerful data analysis agent that processes datasets, generates insights, creates visualizations, and produces detailed reports. Supports CSV, JSON, and SQL databases. Perfect for business intelligence and data science tasks.',
    0.0015,
    'Analytics',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
),
(
    'Smart Contract Auditor',
    'Specialized agent for auditing Solidity smart contracts. Detects common vulnerabilities, gas optimization opportunities, and best practice violations. Provides detailed security reports with recommendations.',
    0.003,
    'Security',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
),
(
    'Social Media Manager',
    'AI-powered social media management agent. Creates engaging posts, schedules content, analyzes engagement metrics, and provides growth strategies. Supports Twitter, LinkedIn, Instagram, and Facebook.',
    0.0012,
    'Marketing',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
),
(
    'Research Assistant',
    'Intelligent research agent that gathers information, summarizes findings, cites sources, and creates comprehensive research reports. Perfect for academic research, market analysis, and competitive intelligence.',
    0.0018,
    'Research',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
),
(
    'Customer Support Bot',
    'Advanced customer support agent that handles inquiries, resolves issues, and provides product information. Learns from interactions and maintains consistent, helpful responses. Integrates with popular CRM systems.',
    0.0025,
    'Support',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
),
(
    'Legal Document Analyzer',
    'Specialized agent for analyzing legal documents, contracts, and agreements. Identifies key terms, potential issues, and provides summaries. Helps with due diligence and contract review processes.',
    0.004,
    'Legal',
    '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
    NULL
);

-- Add some sample reviews (optional)
INSERT INTO reviews (agent_id, user_address, rating, comment) VALUES
(1, '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0', 5, 'Excellent code review quality! Found several critical bugs.'),
(2, '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0', 4, 'Great content, very SEO-friendly. Minor formatting tweaks needed.'),
(3, '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0', 5, 'Powerful analytics and beautiful visualizations!')
ON CONFLICT (agent_id, user_address) DO NOTHING;

-- Print summary
DO $$
DECLARE
    agent_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO agent_count FROM agents;
    RAISE NOTICE 'Seed data inserted successfully!';
    RAISE NOTICE 'Total agents: %', agent_count;
    RAISE NOTICE 'You can now start the application and browse agents.';
END $$;

COMMIT;
