# Contributing to SitePulse

Thank you for your interest in contributing to SitePulse. We welcome bug reports, feature discussions, and pull requests.

---

## Development Setup

1. **Prerequisites**:
   - Node.js >= 18
   - npm >= 9

2. **Clone and Install**:
   ```bash
   git clone https://github.com/shditz/sitepulse.git
   cd sitepulse
   npm install
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Seed Sample Data (Optional)**:
   ```bash
   npm run db:seed
   ```

---

## Testing & Quality Standards

Before submitting a pull request, ensure all quality checks pass:

```bash
# Run type checks and Svelte diagnostics
npm run check

# Run automated unit and integration tests
npm test

# Verify production build succeeds
npm run build
```

---

## Commit Guidelines

We adhere to **Conventional Commits**:

- `feat: ...` for new features
- `fix: ...` for bug fixes
- `docs: ...` for documentation updates
- `test: ...` for test additions and corrections
- `refactor: ...` for code refactoring without functional changes
- `chore: ...` for build and dependency updates

---

## Pull Request Workflow

1. Fork the repository and create a feature branch (`git checkout -b feat/my-new-feature`).
2. Implement your changes adhering to existing design tokens and patterns.
3. Verify all tests pass with `npm test` and `npm run check`.
4. Commit your changes using conventional commit messages.
5. Push to your branch and open a Pull Request against `main`.
