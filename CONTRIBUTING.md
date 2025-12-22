# Contributing to P2P Web Crawler with IPFS

Thank you for your interest in contributing! This document provides guidelines and information for contributors.

## Development Workflow

### Prerequisites

- Node.js 18.x or later
- npm 8.x or later
- Git

### Setting Up Your Development Environment

1. **Fork the repository** on GitHub

2. **Clone your fork**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/Deep-current.git
   cd Deep-current
   ```

3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/boyroywax/Deep-current.git
   ```

4. **Install dependencies**:
   ```bash
   npm install --ignore-scripts
   ```

5. **Build the project**:
   ```bash
   npm run build
   ```

6. **Run tests**:
   ```bash
   npm test
   ```

### Making Changes

1. **Create a new branch**:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

2. **Make your changes** and commit them with clear, descriptive messages:
   ```bash
   git commit -m "feat: add new search algorithm"
   # or
   git commit -m "fix: resolve crawler timeout issue"
   ```

3. **Follow the conventional commit format**:
   - `feat:` - New features
   - `fix:` - Bug fixes
   - `docs:` - Documentation changes
   - `style:` - Code style changes (formatting, etc.)
   - `refactor:` - Code refactoring
   - `test:` - Adding or updating tests
   - `chore:` - Maintenance tasks
   - `perf:` - Performance improvements
   - `ci:` - CI/CD changes
   - `build:` - Build system changes

4. **Keep your branch up to date**:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

### Testing

- **Run all tests**:
  ```bash
  npm test
  ```

- **Run tests in watch mode** (useful during development):
  ```bash
  npm run test:watch
  ```

- **Run tests with coverage**:
  ```bash
  npm run test:coverage
  ```

- **Write tests** for new features and bug fixes
- Maintain or improve code coverage (aim for >90%)

### Code Style

- Follow the existing TypeScript code style
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused
- Use TypeScript types consistently

### Pull Request Process

1. **Update your branch** with the latest changes from upstream:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run tests and build**:
   ```bash
   npm run build
   npm test
   ```

3. **Push your changes**:
   ```bash
   git push origin feature/your-feature-name
   ```

4. **Create a Pull Request** on GitHub:
   - Use a clear, descriptive title
   - Follow the conventional commit format in the title
   - Describe what changes you made and why
   - Reference any related issues (e.g., "Closes #123")
   - Ensure all CI checks pass

5. **Address review feedback**:
   - Make requested changes
   - Push additional commits to your branch
   - Respond to comments

### CI/CD Pipeline

Your pull request will automatically trigger several checks:

- **Tests**: All tests must pass on Node.js 18.x, 20.x, and 22.x
- **Build**: The TypeScript compilation must succeed
- **Type checking**: No TypeScript errors
- **Security**: Dependency vulnerability scan
- **Coverage**: Test coverage report will be posted as a comment

### What to Contribute

#### Good First Issues

Look for issues labeled `good first issue` - these are great for new contributors.

#### Feature Requests

- Check existing issues before creating a new one
- Discuss major changes in an issue first
- Get feedback before investing significant time

#### Bug Reports

When reporting bugs, include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Your environment (Node.js version, OS, etc.)
- Error messages and stack traces

#### Documentation

- Fix typos and improve clarity
- Add examples and use cases
- Update outdated information
- Add inline code comments

### Code Review Guidelines

Reviewers will look for:

- **Functionality**: Does it work as intended?
- **Tests**: Are there adequate tests?
- **Code quality**: Is the code clean and maintainable?
- **Documentation**: Are changes documented?
- **Performance**: Are there any performance concerns?
- **Security**: Are there any security implications?

### Getting Help

- **Questions**: Open a GitHub Discussion
- **Bug reports**: Create an issue with the bug template
- **Feature requests**: Create an issue with the feature template
- **Chat**: Join our community (if available)

## Development Tips

### Debugging

- Use `console.log()` strategically
- Use Node.js debugger: `node --inspect`
- Check test output for hints

### Working with IPFS

- The project uses Helia IPFS
- Tests mock IPFS operations for speed
- Local IPFS nodes can take time to initialize

### Performance

- Be mindful of crawl delays
- Consider memory usage with large datasets
- Test with realistic data volumes

### Common Issues

**Build fails**: Make sure you're using Node.js 18+ and have run `npm install --ignore-scripts`

**Tests fail**: Ensure you've built the project first with `npm run build`

**Type errors**: Run `npx tsc --noEmit` to see all type issues

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors will be recognized in:
- GitHub contributors list
- Release notes for significant contributions
- CHANGELOG.md for notable changes

Thank you for contributing to P2P Web Crawler with IPFS! 🚀
