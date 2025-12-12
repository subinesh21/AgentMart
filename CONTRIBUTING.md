# Contributing to AgentMart

Thank you for your interest in contributing to AgentMart! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/AgentMart.git`
3. Create a feature branch: `git checkout -b feature/my-new-feature`
4. Follow the [QUICKSTART.md](QUICKSTART.md) to set up your development environment

## Development Guidelines

### Code Style

- **TypeScript**: Use strict mode, avoid `any` types
- **Solidity**: Follow [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
- **React**: Use functional components and hooks
- **Naming**: Use descriptive names, camelCase for JS/TS, PascalCase for components

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add user dashboard
fix: resolve wallet connection issue
docs: update API documentation
test: add contract unit tests
refactor: simplify event listener logic
```

### Testing

- Write tests for new features
- Ensure all tests pass: `npm test`
- Run gas analysis: `npm run test:gas`

### Pull Request Process

1. Update documentation for any changed functionality
2. Add tests for new features
3. Ensure all tests pass
4. Update CHANGELOG.md (if applicable)
5. Submit PR with clear description of changes

## Areas for Contribution

### High Priority

- [ ] Implement actual OpenAI agent execution
- [ ] Add comprehensive test coverage
- [ ] Improve error handling and user feedback
- [ ] Mobile responsive UI improvements
- [ ] Gas optimization in smart contracts

### Medium Priority

- [ ] Agent rating and review system
- [ ] Admin dashboard for agent management
- [ ] Support for multiple payment tokens (ERC-20)
- [ ] Agent execution history and analytics
- [ ] Dispute resolution mechanism

### Nice to Have

- [ ] Dark mode UI
- [ ] Multi-language support
- [ ] Agent versioning system
- [ ] Batch purchase functionality
- [ ] Agent marketplace curation

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Follow project guidelines

## Questions?

Open an issue or reach out to the maintainers.

Thank you for contributing! 🙏
