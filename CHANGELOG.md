# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Comprehensive CI/CD pipeline with GitHub Actions
- Multi-version testing (Node.js 18.x, 20.x, 22.x)
- Automated code quality checks
- Pull request automation with coverage reporting
- Nightly builds and security audits
- Continuous deployment workflow for npm publishing
- Contributing guidelines documentation
- CI/CD badges in README

### Changed
- Updated README with CI/CD documentation
- Enhanced development workflow documentation

### Security
- Added automated dependency security scanning
- Regular security audits via nightly builds

## [0.1.0] - 2024-XX-XX

### Added
- Initial release of P2P Web Crawler with IPFS
- Web crawler with configurable depth and limits
- IPFS storage using Helia
- Search index with full-text search capabilities
- P2P distribution of search indices
- Comprehensive test suite (94% coverage)
- TypeScript support
- Basic documentation

### Features
- WebCrawler for fetching and parsing web pages
- IPFSStore for content-addressed storage
- SearchIndex for building inverted indices
- Export/import functionality for search indices
- CID-based content sharing

[Unreleased]: https://github.com/boyroywax/Deep-current/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/boyroywax/Deep-current/releases/tag/v0.1.0
