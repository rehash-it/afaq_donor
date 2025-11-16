# CLAUDE.md - AI Assistant Guide for afaq_donor

> Last Updated: 2025-11-16
>
> This document provides comprehensive guidance for AI assistants working on the afaq_donor repository.

## Table of Contents

- [Repository Overview](#repository-overview)
- [Codebase Structure](#codebase-structure)
- [Development Workflows](#development-workflows)
- [Key Conventions](#key-conventions)
- [Testing Guidelines](#testing-guidelines)
- [Deployment](#deployment)
- [Common Tasks](#common-tasks)
- [Troubleshooting](#troubleshooting)

---

## Repository Overview

### Project Status
**Current State**: New/Empty Repository - Initial Setup Phase

This repository is in the early stages of development. As the codebase grows, this document should be updated to reflect the actual architecture, dependencies, and conventions.

### Project Purpose
[To be documented: Brief description of what afaq_donor does and its main objectives]

### Technology Stack
[To be documented as dependencies are added]

Expected stack components to track:
- **Language**: (e.g., Python, JavaScript/TypeScript, Go, etc.)
- **Framework**: (e.g., Django, React, Express, etc.)
- **Database**: (e.g., PostgreSQL, MongoDB, Redis, etc.)
- **Infrastructure**: (e.g., Docker, Kubernetes, AWS, etc.)
- **CI/CD**: (e.g., GitHub Actions, Jenkins, etc.)

---

## Codebase Structure

### Repository Layout

```
afaq_donor/
├── .git/                    # Git version control
├── CLAUDE.md               # This file - AI assistant guide
├── README.md               # Project documentation (to be created)
├── [src/]                  # Source code directory (to be created)
├── [tests/]                # Test files (to be created)
├── [docs/]                 # Additional documentation (to be created)
├── [scripts/]              # Build and utility scripts (to be created)
└── [config/]               # Configuration files (to be created)
```

### Key Directories

As the project develops, document each major directory's purpose:

- **src/**: Main application source code
- **tests/**: Unit, integration, and end-to-end tests
- **docs/**: Extended documentation, API specs, architecture diagrams
- **scripts/**: Development, build, and deployment scripts
- **config/**: Environment-specific configuration files

---

## Development Workflows

### Branch Strategy

**Current Branch**: `claude/claude-md-mi1idrgydvw0uvqg-017mXeb8n2YKjCmFsffanCt3`

#### Branch Naming Convention
- `main/master`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: New features and enhancements
- `bugfix/*`: Bug fixes
- `hotfix/*`: Urgent production fixes
- `claude/*`: AI assistant development branches (temporary, session-specific)

#### Git Workflow
1. **Always develop on the designated branch** specified in the task context
2. **Create feature branches** from the appropriate base branch
3. **Commit frequently** with clear, descriptive messages
4. **Push to remote** using: `git push -u origin <branch-name>`
5. **Create pull requests** for code review before merging

### Commit Message Guidelines

Follow the Conventional Commits specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks, dependencies

**Examples**:
```
feat(auth): add user authentication with JWT

Implements JWT-based authentication system with login/logout endpoints.
Includes token refresh mechanism and middleware for protected routes.

Closes #123
```

```
fix(api): handle null values in user profile endpoint

Previously threw 500 error when optional fields were null.
Now properly handles missing data with default values.
```

### Pull Request Process

1. **Create descriptive PR title** following commit message conventions
2. **Fill out PR template** with:
   - Summary of changes
   - Related issue numbers
   - Testing performed
   - Breaking changes (if any)
3. **Request reviews** from appropriate team members
4. **Address feedback** promptly
5. **Ensure CI passes** before merging
6. **Squash or merge** based on project preference

---

## Key Conventions

### Code Style

#### General Principles
- **Consistency**: Follow existing code patterns in the repository
- **Readability**: Write self-documenting code with clear variable names
- **Simplicity**: Prefer simple, straightforward solutions
- **DRY**: Don't Repeat Yourself - extract common functionality
- **SOLID**: Follow SOLID principles for object-oriented code

#### Language-Specific Standards
[To be documented based on primary language(s) used]

**For JavaScript/TypeScript**:
- Use ESLint and Prettier configurations
- Prefer `const` over `let`, avoid `var`
- Use async/await over raw Promises
- Use TypeScript strict mode

**For Python**:
- Follow PEP 8 style guide
- Use type hints (Python 3.5+)
- Use Black for formatting
- Maximum line length: 88 characters

**For Go**:
- Follow effective Go guidelines
- Use `gofmt` for formatting
- Use meaningful variable names over abbreviations

### File Naming Conventions

- **Use lowercase** with hyphens or underscores based on language conventions
  - JavaScript/TypeScript: `kebab-case.js` or `camelCase.ts`
  - Python: `snake_case.py`
  - Go: `snake_case.go` or `lowercase.go`
- **Be descriptive**: `user-authentication.js` > `auth.js`
- **Group by feature**: Place related files together

### Documentation Standards

#### Code Comments
- **When to comment**:
  - Complex algorithms or business logic
  - Non-obvious solutions or workarounds
  - Public APIs and exported functions
  - TODOs, FIXMEs, and technical debt
- **When NOT to comment**:
  - Obvious code that explains itself
  - Redundant descriptions of what code does

#### Function/Method Documentation
Document all public functions with:
- **Purpose**: What the function does
- **Parameters**: Type and description of each parameter
- **Returns**: Type and description of return value
- **Throws/Errors**: Possible exceptions or errors
- **Examples**: Usage examples for complex functions

**JavaScript/TypeScript (JSDoc)**:
```javascript
/**
 * Retrieves user profile information from the database
 * @param {string} userId - The unique identifier for the user
 * @param {Object} options - Optional parameters
 * @param {boolean} options.includePrivate - Include private fields
 * @returns {Promise<UserProfile>} The user's profile data
 * @throws {NotFoundError} If user doesn't exist
 */
async function getUserProfile(userId, options = {}) {
  // Implementation
}
```

**Python (Docstring)**:
```python
def get_user_profile(user_id: str, include_private: bool = False) -> dict:
    """
    Retrieves user profile information from the database.

    Args:
        user_id: The unique identifier for the user
        include_private: Whether to include private fields

    Returns:
        A dictionary containing the user's profile data

    Raises:
        NotFoundError: If the user doesn't exist
    """
    # Implementation
```

### Error Handling

- **Be explicit**: Catch specific exceptions, not generic ones
- **Fail fast**: Validate inputs early
- **Log errors**: Include context (user ID, timestamp, request ID)
- **User-friendly messages**: Don't expose stack traces to end users
- **Clean up resources**: Use try-finally or context managers

### Security Best Practices

⚠️ **Critical Security Guidelines**:

1. **Never commit secrets**:
   - API keys, passwords, tokens
   - Use environment variables or secret management
   - Add sensitive files to `.gitignore`

2. **Input validation**:
   - Validate and sanitize all user inputs
   - Use parameterized queries to prevent SQL injection
   - Escape HTML to prevent XSS attacks

3. **Authentication & Authorization**:
   - Use established libraries (OAuth, JWT)
   - Implement proper session management
   - Check permissions on every protected endpoint

4. **Dependencies**:
   - Keep dependencies up to date
   - Regularly audit for vulnerabilities
   - Use lock files (package-lock.json, Pipfile.lock)

5. **Data protection**:
   - Encrypt sensitive data at rest
   - Use HTTPS for all communications
   - Implement proper CORS policies

---

## Testing Guidelines

### Testing Strategy

#### Test Pyramid
- **Unit Tests (70%)**: Test individual functions/methods
- **Integration Tests (20%)**: Test component interactions
- **E2E Tests (10%)**: Test complete user workflows

### Test Organization

```
tests/
├── unit/           # Unit tests mirroring src/ structure
├── integration/    # Integration tests
├── e2e/           # End-to-end tests
├── fixtures/      # Test data and fixtures
└── helpers/       # Test utilities and helpers
```

### Writing Tests

#### Test Naming
Use descriptive names that explain what is being tested:

```javascript
describe('UserAuthentication', () => {
  describe('login()', () => {
    it('should return a valid JWT token for correct credentials', () => {
      // Test implementation
    });

    it('should throw an error for invalid credentials', () => {
      // Test implementation
    });

    it('should rate limit after 5 failed attempts', () => {
      // Test implementation
    });
  });
});
```

#### Test Structure (AAA Pattern)
```javascript
it('should calculate total price with discount', () => {
  // Arrange
  const cart = createCart([item1, item2]);
  const discount = 0.1;

  // Act
  const total = calculateTotal(cart, discount);

  // Assert
  expect(total).toBe(90);
});
```

### Test Coverage

- **Aim for 80%+ coverage** on critical paths
- **100% coverage on**:
  - Authentication/authorization logic
  - Payment processing
  - Data validation
  - Security-related code
- **Use coverage tools**: Jest, pytest-cov, Go coverage

### Running Tests

[To be documented based on testing framework used]

```bash
# Example commands (update based on actual setup)
npm test                 # Run all tests
npm test -- --coverage  # Run with coverage
npm test -- --watch     # Watch mode
pytest                  # Python tests
go test ./...          # Go tests
```

---

## Deployment

### Environments

[To be documented as deployment pipeline is established]

- **Development**: Local development environment
- **Staging**: Pre-production testing environment
- **Production**: Live production environment

### Deployment Process

[To be documented based on deployment strategy]

1. **Pre-deployment checks**:
   - All tests pass
   - Code review approved
   - Security scan completed
   - Database migrations prepared

2. **Deployment steps**:
   - [To be documented]

3. **Post-deployment**:
   - Verify health checks
   - Monitor error logs
   - Check key metrics

### Environment Variables

[Document required environment variables]

```bash
# Example structure (update based on actual needs)
DATABASE_URL=           # Database connection string
API_KEY=               # External API key
SECRET_KEY=            # Application secret key
LOG_LEVEL=             # Logging verbosity
```

---

## Common Tasks

### Setting Up Development Environment

```bash
# 1. Clone the repository
git clone <repository-url>
cd afaq_donor

# 2. Install dependencies
# [Add specific commands based on tech stack]

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your local configuration

# 4. Initialize database
# [Add database setup commands]

# 5. Run the application
# [Add run commands]
```

### Adding a New Feature

1. **Create feature branch**:
   ```bash
   git checkout -b feature/feature-name
   ```

2. **Implement the feature**:
   - Write tests first (TDD approach recommended)
   - Implement functionality
   - Ensure all tests pass
   - Update documentation

3. **Commit and push**:
   ```bash
   git add .
   git commit -m "feat(scope): description"
   git push -u origin feature/feature-name
   ```

4. **Create pull request**:
   - Fill out PR template
   - Request reviews
   - Address feedback

### Debugging

[To be documented based on tools and practices used]

**General debugging workflow**:
1. **Reproduce the issue** consistently
2. **Check logs** for error messages and stack traces
3. **Use debugger** to step through code
4. **Isolate the problem** with minimal test case
5. **Fix and verify** with tests

### Database Operations

[To be documented based on database technology used]

```bash
# Example commands (update based on actual setup)
# Run migrations
# Rollback migrations
# Seed database
# Backup database
```

---

## Troubleshooting

### Common Issues and Solutions

#### Issue: Git push fails with 403 error
**Solution**: Ensure your branch name starts with `claude/` when working on AI assistant tasks. Use:
```bash
git push -u origin claude/your-branch-name
```

#### Issue: [To be documented as issues are discovered]
**Solution**: [To be documented]

### Getting Help

- **Documentation**: Check this file and README.md
- **Code comments**: Look for explanatory comments in the code
- **Git history**: Review commit messages for context
- **Issue tracker**: Search existing issues on GitHub
- **Team communication**: [Add communication channels when established]

---

## AI Assistant Best Practices

### Working with This Repository

1. **Read this document first** before making changes
2. **Check existing patterns** in the codebase before adding new ones
3. **Update this document** when you add new conventions or patterns
4. **Use TodoWrite tool** to track multi-step tasks
5. **Commit frequently** with descriptive messages
6. **Test your changes** before committing
7. **Update documentation** alongside code changes

### Code Generation Guidelines

- **Match existing style**: Follow patterns already in the codebase
- **Write secure code**: Follow security best practices
- **Add tests**: Include tests for new functionality
- **Document complex logic**: Add comments for non-obvious code
- **Consider edge cases**: Handle errors and boundary conditions
- **Use type safety**: Leverage type systems when available

### Making Changes

1. **Understand the context**: Read related code before modifying
2. **Plan the approach**: For complex tasks, create a task list
3. **Make incremental changes**: Small, focused commits
4. **Verify functionality**: Test your changes
5. **Update documentation**: Keep docs in sync with code

### Security Considerations

⚠️ **Always check for**:
- SQL injection vulnerabilities
- XSS (Cross-Site Scripting) vulnerabilities
- CSRF (Cross-Site Request Forgery) protection
- Authentication/authorization bypass
- Sensitive data exposure
- Insecure dependencies
- Command injection
- Path traversal

---

## Maintenance and Updates

### Keeping This Document Current

This document should be updated when:
- New technologies or frameworks are added
- Development workflows change
- New conventions are established
- Common issues and solutions are discovered
- Project structure evolves

### Document Update Process

1. Make changes to CLAUDE.md
2. Update the "Last Updated" date at the top
3. Commit with message: `docs(claude): update AI assistant guide`
4. Include updates in relevant pull requests

---

## Appendix

### Useful Commands Reference

```bash
# Git operations
git status                              # Check repository status
git log --oneline -10                   # View recent commits
git branch -a                           # List all branches
git fetch origin                        # Fetch from remote
git push -u origin <branch-name>        # Push with upstream

# Development commands
# [To be added based on tech stack]

# Testing commands
# [To be added based on testing framework]

# Deployment commands
# [To be added based on deployment strategy]
```

### External Resources

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [12 Factor App](https://12factor.net/)

### Glossary

**API**: Application Programming Interface
**CI/CD**: Continuous Integration/Continuous Deployment
**DRY**: Don't Repeat Yourself
**E2E**: End-to-End
**JWT**: JSON Web Token
**PR**: Pull Request
**SOLID**: Single responsibility, Open-closed, Liskov substitution, Interface segregation, Dependency inversion
**TDD**: Test-Driven Development
**XSS**: Cross-Site Scripting

---

**Note for AI Assistants**: This is a living document. As you work on this project and discover new patterns, conventions, or important information, please update this guide to help future AI assistants (and human developers) work more effectively with this codebase.
