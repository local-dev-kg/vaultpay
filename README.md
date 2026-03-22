# VaultPay

Digital wallet and payment platform.

## Architecture

VaultPay is a polyglot monorepo consisting of five services:

| Service | Language | Path | Description |
|---------|----------|------|-------------|
| Gateway | Go | `backends/gateway/` | API gateway and authentication |
| Payments | C# | `backends/payments/` | Payment processing |
| Frontend | TypeScript | `frontend/` | Next.js web application |
| Mobile | Kotlin | `mobile/` | Android application |
| VaultCrypto | C++ | `libs/vaultcrypto/` | Shared cryptography library |

## Getting Started

### Prerequisites

- Go 1.22+
- .NET 8 SDK
- Node.js 20 LTS
- Android Studio / Kotlin 1.9+
- CMake 3.20+, Conan 2.x

### Development

```bash
# Install frontend dependencies
npm install

# Start infrastructure
docker-compose up -d postgres mongo redis

# Run services individually - see each service directory for instructions
```

## Project Structure

```
vaultpay/
├── backends/
│   ├── gateway/          # Go API gateway
│   └── payments/         # C# payment service
├── frontend/             # Next.js web app
├── mobile/               # Android app
├── libs/
│   └── vaultcrypto/      # C++ crypto library
├── scripts/              # Build and tooling scripts
├── boundaries.yaml       # Service boundary definitions
└── docker-compose.yml    # Development environment
```

## License

Copyright 2024 VaultPay Technologies, Inc. Licensed under the Apache License, Version 2.0.
