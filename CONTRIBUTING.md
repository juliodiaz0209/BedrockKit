# Contributing to BedrockKit

Thank you for your interest in contributing to BedrockKit! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community
- Show empathy towards others

## Getting Started

### Prerequisites

- Node.js 18+
- AWS Account with Bedrock access
- Git and GitHub account
- Familiarity with TypeScript, React, Next.js

### Setup Development Environment

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/bedrockkit.git
   cd bedrockkit
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create `.env.local` with your AWS credentials
5. Run development server:
   ```bash
   npm run dev
   ```

## Development Workflow

### Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/xxx`: New features
- `fix/xxx`: Bug fixes
- `docs/xxx`: Documentation updates

### Making Changes

1. Create a branch:
   ```bash
   git checkout -b feature/my-new-feature
   ```
2. Make your changes
3. Test thoroughly
4. Commit with clear messages:
   ```bash
   git commit -m "feat: add MCP server configuration UI"
   ```
5. Push to your fork:
   ```bash
   git push origin feature/my-new-feature
   ```
6. Open a Pull Request

### Commit Message Format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): subject

body (optional)

footer (optional)
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples**:
```
feat(agents): add visual canvas builder
fix(api): handle timeout in InvokeAgent
docs(readme): update deployment instructions
```

## Code Standards

### TypeScript

- Use TypeScript for all new code
- Avoid `any` types (use `unknown` if needed)
- Define interfaces for complex objects
- Use strict mode

### React/Next.js

- Use functional components with hooks
- Keep components small and focused
- Use Server Components when possible
- Client Components only when needed (use 'use client')

### File Organization

```
src/
├── app/              # Next.js pages and API routes
├── components/       # React components
│   ├── ui/          # shadcn/ui primitives
│   └── [feature]/   # Feature-specific components
└── lib/             # Utilities and helpers
    └── aws/         # AWS SDK wrappers
```

### Naming Conventions

- **Files**: kebab-case (e.g., `agent-builder.tsx`)
- **Components**: PascalCase (e.g., `AgentBuilder`)
- **Functions**: camelCase (e.g., `fetchAgents`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_RETRIES`)

### Code Style

Run linter before committing:
```bash
npm run lint
```

## Testing

### Manual Testing

1. Test all user flows
2. Verify API responses
3. Check error handling
4. Test on different screen sizes

### Automated Tests (coming soon)

```bash
npm run test
```

## Pull Request Process

### Before Submitting

- [ ] Code follows project style guide
- [ ] All tests pass
- [ ] Documentation is updated
- [ ] Commit messages are clear
- [ ] No merge conflicts with `main`

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Refactoring

## Testing
Describe how you tested the changes

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] No new warnings
```

### Review Process

1. Maintainer reviews PR
2. Address feedback
3. Approval required before merge
4. Squash and merge to `main`

## Areas for Contribution

### High Priority

- [ ] Guardrails UI implementation
- [ ] Memory controls interface
- [ ] Agent canvas node types
- [ ] Evaluation auto-grading
- [ ] CloudWatch dashboard configs

### Medium Priority

- [ ] Additional tool connectors
- [ ] Agent templates library
- [ ] Export/import agent configs
- [ ] Advanced filtering in lists
- [ ] Dark mode support

### Documentation

- [ ] API reference examples
- [ ] Video tutorials
- [ ] Architecture diagrams
- [ ] Troubleshooting guides
- [ ] Best practices

## Community

- **Discussions**: Use GitHub Discussions for questions
- **Issues**: Report bugs and request features
- **Discord**: Join our community server (coming soon)

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Eligible for special contributor badges

## Questions?

Feel free to:
- Open an issue
- Start a discussion
- Reach out to maintainers

Thank you for contributing to BedrockKit! 🎉
