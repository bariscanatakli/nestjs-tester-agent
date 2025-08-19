# NestJS Tester Agent 🤖

AI-Powered Testing & Coverage Platform that integrates with GitHub repositories, provides real-time coverage tracking, and automates PR management.

## 🚀 Features

- **GitHub Repository Integration**: Fetch and analyze repositories
- **AI-Powered Code Analysis**: Vision AI integration for code review
- **Real-time Coverage Tracking**: WebSocket-based live updates
- **Automated PR Management**: Coverage comments and status updates
- **Dynamic Coverage Dashboard**: REST API and WebSocket endpoints
- **Coverage History**: Track coverage changes over time

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- GitHub Personal Access Token (for GitHub API)

## 🛠️ Installation

```bash
# Clone the repository
git clone https://github.com/bariscanatakli/nestjs-tester-agent.git
cd nestjs-tester-agent

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your GitHub token
```

## 🏃‍♂️ Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Watch mode with auto-reload
npm run start:dev
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:cov

# Watch mode
npm run test:watch

# E2E tests
npm run test:e2e
```

## 📊 Coverage Tracking

The application automatically tracks test coverage and provides multiple ways to access coverage data:

### REST API Endpoints

- `GET /coverage/dashboard` - Get all coverage reports
- `GET /coverage/current` - Get current coverage
- `GET /coverage/pr/:prNumber` - Get coverage for specific PR
- `GET /coverage/compare?base=PR1&compare=PR2` - Compare coverage between PRs
- `GET /coverage/markdown/:prNumber` - Get coverage as markdown

### WebSocket Events

Connect to `/coverage` namespace:

```javascript
const socket = io('http://localhost:3000/coverage');

// Subscribe to PR coverage updates
socket.emit('subscribe-coverage', { prNumber: '123' });

// Listen for coverage updates
socket.on('coverage-update', (data) => {
  console.log('Coverage updated:', data);
});
```

## 🔧 GitHub Integration

### Setup GitHub Token

1. Go to GitHub Settings > Developer settings > Personal access tokens
2. Create a new token with these permissions:
   - `repo` (Full control of private repositories)
   - `pull_request` (Access to pull requests)
   - `statuses` (Access to commit statuses)

3. Add to your `.env` file:
```env
GITHUB_TOKEN=your_github_token_here
```

### GitHub Workflows

The project includes a CI/CD pipeline that:

1. **Runs on PR events**: opened, synchronize, reopened
2. **Executes tests with coverage**
3. **Publishes coverage to GitHub Pages**
4. **Posts coverage comments on PRs**
5. **Stores coverage history**

## 🌐 API Documentation

### Main Endpoints

- `GET /` - Welcome message
- `GET /status` - Service status and statistics
- `GET /health` - Health check endpoint
- `GET /analyze/:owner/:repo` - Analyze GitHub repository
- `POST /coverage/trigger/:prNumber` - Trigger coverage update

### Coverage API

- `GET /coverage/dashboard` - Coverage dashboard data
- `GET /coverage/pr/:prNumber` - PR-specific coverage
- `GET /coverage/compare` - Compare coverage between PRs

### Example Response

```json
{
  "success": true,
  "data": {
    "total": {
      "statements": { "pct": 85.5, "covered": 171, "total": 200 },
      "branches": { "pct": 78.2, "covered": 89, "total": 114 },
      "functions": { "pct": 92.1, "covered": 35, "total": 38 },
      "lines": { "pct": 84.8, "covered": 169, "total": 199 }
    },
    "timestamp": "2025-01-19T10:30:00.000Z",
    "prNumber": "123"
  }
}
```

## 🎯 Use Cases

### 1. Development Team Dashboard
Real-time coverage monitoring for active development branches.

### 2. CI/CD Integration
Automated coverage reporting in pull requests.

### 3. Code Quality Gates
Enforce coverage thresholds before merging.

### 4. Historical Analysis
Track coverage trends over time.

## 🔄 GitHub Actions Integration

The workflow automatically:

1. **Runs tests** on every PR
2. **Generates coverage reports** (HTML + JSON)
3. **Publishes to GitHub Pages** for easy viewing
4. **Posts PR comments** with coverage summaries
5. **Stores coverage history** for trend analysis

### Coverage Report URLs

- **HTML Report**: `https://username.github.io/repo-name/pr-NUMBER/`
- **API Access**: `/coverage/pr/NUMBER`
- **Comparison**: `/coverage/compare?base=main&compare=NUMBER`

## 🛡️ Environment Variables

```env
# GitHub Integration
GITHUB_TOKEN=your_github_personal_access_token

# Server Configuration
PORT=3000
NODE_ENV=development

# Optional: Database connection for coverage history
DATABASE_URL=your_database_connection_string
```

## 🧩 Architecture

```
src/
├── app.module.ts          # Main application module
├── app.controller.ts      # Root controller
├── app.service.ts         # Main service with GitHub & Coverage integration
├── github/
│   └── github.service.ts  # GitHub API integration
├── coverage/
│   ├── coverage.service.ts    # Coverage data management
│   ├── coverage.controller.ts # Coverage REST API
│   └── coverage.gateway.ts    # WebSocket gateway
└── main.ts               # Application bootstrap
```

## 📈 Monitoring & Observability

### Health Check
```bash
curl http://localhost:3000/health
```

### Service Status
```bash
curl http://localhost:3000/status
```

### WebSocket Statistics
Real-time connection and subscription counts are available through the status endpoint.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure coverage stays above 80%
6. Submit a pull request

## 📄 License

This project is licensed under the UNLICENSED License.

## 🆘 Support

For issues and questions:
1. Check the [Issues](https://github.com/bariscanatakli/nestjs-tester-agent/issues) page
2. Create a new issue if needed
3. Include logs and reproduction steps

---

Made with ❤️ by [Barış Can Ataklı](https://github.com/bariscanatakli)

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
