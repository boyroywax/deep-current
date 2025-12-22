# Branch Cleanup and Main Branch Setup

This document outlines the steps to clean up the repository branches and establish the `main` branch as the default branch with the most up-to-date code.

## Current Branch Status

| Branch | Status | Recommendation |
|--------|--------|----------------|
| `copilot/clean-up-and-create-main-branch` | ✅ Latest code | **Use as main** |
| `claude/p2p-web-crawler-ipfs-3CRWa` | Original development | Delete after main is created |
| `copilot/create-ci-cd-pipeline` | CI/CD additions | Already merged, delete |
| `dependabot/github_actions/actions/checkout-6` | Dependabot PR | Review and merge/close |
| `dependabot/github_actions/actions/github-script-8` | Dependabot PR | Review and merge/close |
| `dependabot/github_actions/actions/setup-node-6` | Dependabot PR | Review and merge/close |

## Steps to Complete Branch Cleanup

### 1. Create the Main Branch

After merging this PR, create the `main` branch from this branch:

```bash
# From the repository settings or via command line:
git checkout copilot/clean-up-and-create-main-branch
git checkout -b main
git push -u origin main
```

Or via GitHub UI:
1. Go to repository **Settings** → **Branches**
2. Click "Add branch protection rule" or "Rename branch"
3. Create `main` branch from the current PR branch

### 2. Set Main as Default Branch

1. Go to repository **Settings** → **General**
2. Under "Default branch", click the switch icon
3. Select `main` as the default branch
4. Confirm the change

### 3. Handle Dependabot PRs

Review and address the pending Dependabot PRs:
- `dependabot/github_actions/actions/checkout-6`
- `dependabot/github_actions/actions/github-script-8`
- `dependabot/github_actions/actions/setup-node-6`

For each PR:
1. Review the changes
2. Either merge if approved, or close if not needed
3. The branch will be automatically deleted after merge/close

### 4. Delete Stale Branches

After the main branch is set up, delete the following branches:

```bash
# Delete remote branches
git push origin --delete claude/p2p-web-crawler-ipfs-3CRWa
git push origin --delete copilot/create-ci-cd-pipeline
git push origin --delete copilot/clean-up-and-create-main-branch
```

Or via GitHub UI:
1. Go to repository **Code** → **Branches**
2. Click the trash icon next to each stale branch
3. Confirm deletion

## CI/CD Configuration

The existing CI/CD workflows are already configured to run on the `main` branch:
- `ci.yml` - Continuous Integration
- `cd.yml` - Continuous Deployment
- `code-quality.yml` - Code Quality Checks
- `nightly.yml` - Nightly Builds
- `pr-automation.yml` - PR Automation

All workflows reference `main` and `develop` branches, so they will work correctly once the main branch is created.

## Verification

After completing the cleanup:

1. ✅ `main` branch exists with the latest code
2. ✅ `main` is set as the default branch
3. ✅ CI/CD workflows run on pushes to `main`
4. ✅ Stale branches are deleted
5. ✅ Dependabot PRs are handled

## Notes

- This file (`BRANCH_CLEANUP.md`) can be deleted after the cleanup is complete
- The codebase has been verified to build and pass all 47 tests
- All CI/CD workflows are configured and ready to use
