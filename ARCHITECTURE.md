# BedrockKit Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                            User Browser                              │
└────────────────────────────────┬────────────────────────────────────┘
                                 │ HTTPS
                    ┌────────────▼────────────┐
                    │   Next.js Frontend      │
                    │   (Vercel/CloudFront)   │
                    │   • Landing Page        │
                    │   • Dashboard           │
                    │   • Agent Builder       │
                    │   • Chat Interface      │
                    └────────────┬────────────┘
                                 │ API Calls
                    ┌────────────▼────────────┐
                    │   Next.js API Routes    │
                    │   (Node Runtime)        │
                    │   • /api/agents         │
                    │   • /api/connectors     │
                    │   • /api/evals          │
                    └────────┬────────┬───────┘
                             │        │
        ┌────────────────────┼────────┼─────────────────────┐
        │                    │        │                     │
┌───────▼────────┐  ┌────────▼───┐  ┌▼──────────┐  ┌──────▼───────┐
│ Bedrock Agent  │  │  DynamoDB  │  │     S3    │  │   Cognito    │
│   AgentCore    │  │  Tables    │  │  Bucket   │  │  User Pool   │
│                │  │            │  │           │  │              │
│ • Runtime      │  │ • Agents   │  │ • Schemas │  │ • Auth       │
│ • Gateway      │  │ • Connctrs │  │ • Configs │  │ • Identity   │
│ • Memory       │  │ • Evals    │  │ • Logs    │  │              │
│ • Identity     │  │ • Sessions │  └───────────┘  └──────────────┘
└───────┬────────┘  └────────────┘
        │
        │ Invokes Tools
        │
┌───────▼─────────────────────────────────────┐
│           Tool Executors                    │
│  • Lambda Functions (Custom Code)          │
│  • OpenAPI Endpoints (External APIs)       │
│  • MCP Servers (Model Context Protocol)    │
└─────────────────────────────────────────────┘
```

## Component Details

### Frontend Layer

**Technology**: Next.js 15 (App Router), React 18, TypeScript

**Key Components**:
- **Landing Page**: Marketing, comparison table, feature showcase
- **Dashboard**: Overview, quick actions, recent activity
- **Agent Builder**: Visual canvas with ReactFlow
- **Chat Interface**: Real-time SSE streaming, trace visualization
- **Connector Registry**: CRUD for Lambda/OpenAPI/MCP tools
- **Evaluations**: Test runner, metrics dashboard

**State Management**: Zustand for local state, React Query for server state

**UI Framework**: shadcn/ui (Radix UI primitives + Tailwind)

### API Layer

**Technology**: Next.js API Routes (Node runtime)

**Endpoints**:

```
GET  /api/models                    # List available Bedrock models
GET  /api/agents                    # List all agents
POST /api/agents                    # Create agent
GET  /api/agents/[id]               # Get agent details
PUT  /api/agents/[id]               # Update agent
POST /api/agents/[id]/invoke        # Invoke agent (SSE)

GET  /api/connectors                # List connectors
POST /api/connectors                # Create connector
POST /api/connectors/stub           # Generate Lambda stub

GET  /api/evals                     # List evaluations
POST /api/evals                     # Run evaluation
```

**Key Features**:
- JWT authentication via Cognito
- Tenant isolation (multi-tenancy)
- SSE streaming for agent responses
- Error handling and logging

### AWS Bedrock Layer

**Services Used**:
- **Bedrock AgentCore**: Agent orchestration
  - Runtime: Execute agents with streaming
  - Gateway: Route tool calls to Lambda/OpenAPI/MCP
  - Memory: Session and long-term storage
  - Identity: Tenant and user context
- **Claude 3.5 Sonnet**: Foundation model
- **Guardrails**: Content filtering and safety

**Agent Configuration**:
```typescript
{
  name: "Customer Service Agent",
  instructions: "System prompt...",
  modelId: "anthropic.claude-3-5-sonnet-20241022-v2:0",
  tools: [
    { type: "LAMBDA", arn: "..." },
    { type: "OPENAPI", schemaUrl: "s3://..." },
    { type: "MCP", serverUrl: "https://..." }
  ],
  guardrails: { id: "...", version: "DRAFT" },
  memory: { shortTerm: true, longTerm: true }
}
```

### Data Layer

**DynamoDB Tables**:

1. **bedrockkit-agents**
   - PK: `tenant_id`
   - SK: `agent_id`
   - Attributes: name, instructions, model, status, tools, guardrails

2. **bedrockkit-connectors**
   - PK: `id`
   - Attributes: name, type, resourceArn, description

3. **bedrockkit-evals**
   - PK: `id`
   - Attributes: agentId, testCases, results, metrics

4. **bedrockkit-sessions**
   - PK: `session_id`
   - TTL: Auto-expire after 24 hours

**S3 Bucket** (bedrockkit-artifacts):
```
/openapi-schemas/          # OpenAPI 3.0 specs
/agent-configs/            # Agent JSON configs
/eval-results/             # Evaluation outputs
/logs/                     # Archived logs
```

### Tool Execution Layer

**Lambda Functions**:
- Written in Node.js/Python
- Invoked by Bedrock Gateway
- Access to DynamoDB, S3, external APIs
- Execution role with least privilege

**OpenAPI Integration**:
- Schema stored in S3
- Bedrock Gateway parses and calls endpoints
- Supports authentication headers

**MCP (Model Context Protocol)**:
- External server URL
- Bedrock Gateway forwards requests
- Standardized tool interface

### Security Layer

**Authentication Flow**:
```
User → Cognito Hosted UI → JWT Token → API Gateway → Verify JWT → API Handler
```

**Authorization**:
- Tenant ID extracted from JWT custom attributes
- DynamoDB queries filtered by tenant_id
- S3 objects tagged with tenant metadata

**Encryption**:
- **At Rest**: KMS CMKs for S3 and DynamoDB
- **In Transit**: TLS 1.2+ for all connections
- **Secrets**: AWS Secrets Manager for API keys

**Network Security**:
- WAF on API Gateway (rate limiting, SQL injection protection)
- VPC endpoints for Lambda → DynamoDB/S3
- Security groups and NACLs

### Observability Layer

**CloudWatch**:
- **Logs**: All Lambda functions, API Gateway, Bedrock
- **Metrics**: Custom metrics for agent invocations, latency, errors
- **Dashboards**: Real-time monitoring

**X-Ray**:
- Distributed tracing across API → Lambda → Bedrock → Tools
- Latency analysis per component

**CloudTrail**:
- Audit log for all AWS API calls
- Compliance and forensics

## Data Flow: Agent Invocation

```
1. User sends message in Chat UI
   │
2. Frontend calls POST /api/agents/[id]/invoke
   │
3. API route validates JWT, extracts tenant_id
   │
4. API creates InvokeAgentCommand
   │
5. Bedrock AgentCore receives request
   │
6. Claude 3.5 Sonnet processes input
   │
7. If tool needed:
   ├─→ Gateway routes to Lambda
   ├─→ Lambda executes and returns result
   └─→ Claude processes tool output
   │
8. Response streamed via SSE
   │
9. Frontend renders chunks in real-time
   │
10. Trace events displayed in timeline
```

## Scalability Considerations

### Horizontal Scaling

- **Frontend**: Vercel Edge Network (global CDN)
- **API**: Serverless (auto-scales with traffic)
- **Lambda**: Concurrent executions (default 1000)
- **DynamoDB**: On-demand billing (auto-scales)

### Performance Optimizations

- **Caching**: React Query for API responses
- **Connection Pooling**: Reuse AWS SDK clients
- **Lazy Loading**: Code splitting in Next.js
- **Edge Functions**: For auth checks

### Cost Management

- **DynamoDB**: Use GSI for efficient queries
- **S3**: Lifecycle policies for old artifacts
- **Lambda**: Reserved concurrency for predictable workloads
- **Bedrock**: Batch requests where possible

## Disaster Recovery

**Backup Strategy**:
- DynamoDB: Point-in-time recovery enabled
- S3: Versioning and cross-region replication
- Lambda: Code stored in version control

**Recovery Time Objective (RTO)**: < 1 hour
**Recovery Point Objective (RPO)**: < 15 minutes

## Future Enhancements

- [ ] Multi-region active-active deployment
- [ ] GraphQL API with AppSync
- [ ] WebSocket support for real-time updates
- [ ] Agent marketplace for sharing templates
- [ ] Advanced analytics with QuickSight
- [ ] Voice interface with Polly/Transcribe
