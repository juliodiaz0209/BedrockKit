# BedrockKit: AWS Alternative to OpenAI AgentKit – Cursor AI Prompt

## Project Context

Build **BedrockKit** for the **AWS AI Agent Global Hackathon 2025** ($45K). This is an AWS-native alternative to OpenAI’s AgentKit (launched Oct 6, 2025), aligned to **Agents for Amazon Bedrock (AgentCore)**.

### Hackathon Requirements

* **LLM:** Claude 3.5 Sonnet on Amazon Bedrock
* **Core:** **AgentCore** (Runtime, Gateway, Memory, Identity) — **MANDATORY**
* **Optional:** AWS Lambda, S3, API Gateway, DynamoDB, Cognito, CloudWatch, WAF, KMS
* **Agent Must Have:** reasoning, autonomous tool use, connectors
* **Judging:** Technical 50 | Impact 20 | Creativity 10 | Functionality 10 | Demo 10

## Tech Stack

* **Frontend:** Next.js 14 App Router + TypeScript
* **UI:** shadcn/ui + Tailwind (no other UI libs)
* **Backend:** API routes (Node runtime) + AWS SDK (JS v3)
* **Agents:** **AgentCore** (Runtime, Gateway, Memory, Identity) with Claude 3.5 Sonnet
* **Storage:** DynamoDB (multi-tenant) + S3 (artifacts, OpenAPI/MCP metadata)
* **Auth:** Cognito (Hosted UI) → API Gateway JWT authorizer
* **IaC:** AWS CDK (TypeScript)
* **Observability:** CloudWatch Logs & Dashboards, X-Ray
* **Security:** WAF on API Gateway, KMS CMKs for S3/DynamoDB

---

## What to Build

### Core Features (Priority)

1. **Agent Builder (Visual Canvas)**

* `reactflow` canvas: node types **Agent**, **Tool (Lambda/OpenAPI/MCP)**, **Condition**, **Knowledge**
* Configure **instructions**, **model** (region-aware), **guardrails**, **memory** (short/long), **Gateway** bindings
* Save/load configs (DynamoDB + S3 JSON)

2. **ChatKit (Embeddable)**

* Real-time **SSE streaming** from AgentCore Runtime
* Show **reasoning/thinking indicator**, **tool traces**, **ReturnControl hops**, **latency & token usage**
* Session memory toggles (thread vs long-term)

3. **Connector Registry (Tool Management)**

* CRUD connectors of types: **Lambda**, **OpenAPI**, **MCP server**
* One-click **Lambda stub generation & deploy**
* Store OpenAPI/MCP metadata in S3; bind via **Gateway** to agent action groups
* Connection test & minimal secrets management (Cognito Identity + KMS)

4. **Evals Framework**

* Golden tests (prompt → expected), batch **InvokeAgent**
* Auto-grading with Bedrock (judge prompt)
* Metrics: accuracy, latency (p50/p95), cost (tokens), tool latencies, cold-start flag
* Results in DynamoDB; chart with recharts

5. **Guardrails UI**

* Configure **Bedrock Guardrails** (PII, violence, custom rules) and bind to **agent alias**
* Per-tenant profiles; toggle on/off in ChatKit

6. **Landing Page**

* “**BedrockKit vs AgentKit**” comparison (components, infra, compliance)
* Live demo, screenshots, eval metrics, “Why AWS” section

---

## Project Structure

```
bedrockkit/
├─ src/
│  ├─ app/
│  │  ├─ page.tsx                        # Landing (comparison + demo)
│  │  ├─ dashboard/
│  │  │  ├─ page.tsx                     # Main
│  │  │  ├─ agents/
│  │  │  │  ├─ page.tsx                  # List
│  │  │  │  ├─ new/page.tsx              # Visual builder
│  │  │  │  └─ [id]/
│  │  │  │     ├─ page.tsx               # Details
│  │  │  │     └─ chat/page.tsx          # Test chat
│  │  │  ├─ connectors/
│  │  │  │  ├─ page.tsx                  # Registry
│  │  │  │  └─ new/page.tsx              # Add (Lambda/OpenAPI/MCP)
│  │  │  └─ evals/page.tsx               # Eval dashboard
│  │  └─ api/
│  │     ├─ models/route.ts              # ListFoundationModels (region)
│  │     ├─ agents/route.ts              # Create/Update/Delete (bind Gateway, Memory, Guardrails)
│  │     ├─ agents/[id]/invoke/route.ts  # Invoke agent (server SSE)
│  │     ├─ chat/route.ts                # Session mgmt + stream proxy (Node runtime)
│  │     ├─ connectors/route.ts          # Tool CRUD + Lambda deploy
│  │     └─ evals/route.ts               # Run tests & store results
│  ├─ components/
│  │  ├─ agent-builder/{canvas,tool-palette,properties-panel}.tsx
│  │  ├─ chat/{chat-interface,thinking-indicator,trace-timeline}.tsx
│  │  ├─ connectors/{connector-card,connector-form}.tsx
│  │  └─ evals/{eval-runner,results-table}.tsx
│  └─ lib/
│     ├─ aws/
│     │  ├─ agentcore.ts                 # Wrapper: create/prepare/alias/bind tools/guardrails/memory
│     │  ├─ runtime.ts                   # InvokeAgent streaming (SSE)
│     │  ├─ models.ts                    # ListFoundationModels + region filter
│     │  ├─ lambda.ts / s3.ts / dynamodb.ts
│     │  └─ auth.ts                      # Cognito helpers (JWT verification)
│     └─ agents/{agent-manager.ts, tool-registry.ts}
├─ infrastructure/
│  ├─ lib/bedrockkit-stack.ts            # CDK stack
│  ├─ lib/constructs/{api.ts,storage.ts,bedrock.ts,auth.ts,security.ts,observability.ts}
│  └─ lambda/{agent-handler,tool-executor}/index.ts
└─ .env.local
```

---

## Implementation Instructions

### Phase 1 — Setup (10–15 min)

```bash
npx create-next-app@latest bedrockkit --typescript --tailwind --app --src-dir
cd bedrockkit
npm i @aws-sdk/client-bedrock-agent @aws-sdk/client-bedrock-agent-runtime @aws-sdk/client-bedrock-runtime @aws-sdk/client-dynamodb @aws-sdk/client-s3 @aws-sdk/client-lambda jsonwebtoken jwk-to-pem
npm i ai @ai-sdk/amazon-bedrock reactflow recharts lucide-react zustand @tanstack/react-query zod
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input textarea select label tabs dialog alert badge scroll-area toast dropdown-menu table
# CDK (separate)
cd infrastructure && npm i aws-cdk-lib constructs && cd ..
```

**.env.local**

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
BEDROCK_AGENT_ROLE_ARN=arn:aws:iam::123456789012:role/BedrockAgentRole
COGNITO_USER_POOL_ID=...
COGNITO_CLIENT_ID=...
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Phase 2 — Core

#### 1) Region-aware model selection

* `GET /api/models` uses `ListFoundationModels` and filters by `AWS_REGION`. UI dropdown enforces valid IDs.

#### 2) AgentCore wrapper (`lib/aws/agentcore.ts`)

* `createAgent(name, instructions, modelId, guardrailsId?, memoryConfig?, tools[])`
* `bindGatewayTools(agentId, draftVersion, tools)` (Lambda / OpenAPI / MCP)
* `prepareAgent(agentId)` → `createAlias(agentId, 'prod')`
* `attachGuardrails(agentAliasId, guardrailsId)`
* `configureMemory(agentId, { shortTerm:true, longTerm:true })`
* `deleteAgent(agentId)` / `listAgents()`

#### 3) Chat streaming + traces

* **Server route** (Node runtime) calls `InvokeAgent` and forwards **SSE** chunks + `trace` events to client.
* UI shows messages, **tool badges**, and a **trace timeline** (tool name, duration, payload size).

#### 4) Connector Registry w/ **Gateway + MCP**

* Add connectors as:

  * **Lambda tool**: generate & deploy stub, store ARN; bind via Gateway
  * **OpenAPI tool**: upload OpenAPI JSON to S3; register with Gateway
  * **MCP tool**: store MCP server URL + token and register with Gateway
* “Test connection” button executes a sample action.

#### 5) Guardrails

* CRUD guardrail configs; attach/detach per **agent alias**.
* UI toggles: PII, categories, custom policies.

#### 6) Evals

* Upload golden cases (CSV/JSON).
* Run: invoke agent, grade with Bedrock judge prompt, record metrics (tokens, time, tool latencies, cold starts).
* Dashboard with filters and sparkline trend.

---

## Key Implementation Details

### 1) Invoke Agent (SSE, server route)

```ts
// src/app/api/agents/[id]/invoke/route.ts
import { BedrockAgentRuntimeClient, InvokeAgentCommand } from '@aws-sdk/client-bedrock-agent-runtime';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs'; // ensure Node (not Edge)

export async function POST(req: NextRequest, { params }: { params: { id: string }}) {
  const { agentAliasId, sessionId, inputText } = await req.json();
  const client = new BedrockAgentRuntimeClient({ region: process.env.AWS_REGION });

  const command = new InvokeAgentCommand({
    agentId: params.id,
    agentAliasId,
    sessionId,
    inputText
  });

  const res = await client.send(command);

  return new Response(res.completion as any, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' }
  });
}
```

### 2) List models (region-aware)

```ts
// src/app/api/models/route.ts
import { BedrockClient, ListFoundationModelsCommand } from '@aws-sdk/client-bedrock';

export async function GET() {
  const client = new BedrockClient({ region: process.env.AWS_REGION });
  const out = await client.send(new ListFoundationModelsCommand({}));
  const models = (out.modelSummaries ?? [])
    .filter(m => (m.outputModalities ?? []).includes('TEXT'))
    .map(m => ({ id: m.modelId, name: m.modelName }));
  return Response.json(models);
}
```

### 3) IAM (Agent role)

```ts
// CDK snippet inside bedrock.ts
new iam.Role(this, 'BedrockAgentRole', {
  assumedBy: new iam.ServicePrincipal('bedrock.amazonaws.com'),
  inlinePolicies: {
    BedrockInvoke: new iam.PolicyDocument({
      statements: [
        new iam.PolicyStatement({
          actions: ['bedrock:InvokeModel','bedrock:InvokeModelWithResponseStream'],
          resources: ['arn:aws:bedrock:*:*:foundation-model/*'] // narrow to chosen models if desired
        }),
        new iam.PolicyStatement({
          actions: ['lambda:InvokeFunction'],
          resources: ['arn:aws:lambda:*:*:function:bedrockkit-*']
        })
      ]
    })
  }
});
```

### 4) Lambda tool stub

```ts
// infrastructure/lambda/tool-executor/index.ts
export const handler = async (event: any) => {
  const { apiPath, parameters } = event;
  if (apiPath === '/searchDatabase') {
    // TODO: DynamoDB query by tenant_id + query
    return { statusCode: 200, body: JSON.stringify({ items: [] }) };
  }
  if (apiPath === '/callAPI') {
    const r = await fetch(parameters.url);
    return { statusCode: 200, body: JSON.stringify(await r.json()) };
  }
  return { statusCode: 404, body: 'Not found' };
};
```

### 5) Security, auth, tenancy

* **Cognito Hosted UI** → JWT → API Gateway authorizer; verify JWT in Next.js when needed.
* **Multi-tenancy:** include `tenant_id` in DynamoDB PK/SK; tag principals with `Tenant`; enforce IAM condition keys.
* **S3 signed URLs** for artifacts; **KMS CMKs** for S3/DynamoDB.
* **WAF** on API Gateway; **rate limits** and **usage plans**.

### 6) Memory & long-running work

* Enable **short-term** (thread) and **long-term** memory per agent; UI “Forget” button.
* For multi-minute flows, rely on AgentCore **async jobs** + progress polling; persist status in `sessions` table.

### 7) Knowledge (optional but valuable)

* “Knowledge toggle”: wire **Bedrock Knowledge Bases** or S3-Vectors; surface **source citations** in ChatKit.

---

## Design Guidelines (shadcn/ui)

* **Primary**: orange→pink gradient; **secondary**: outline
* Cards: hover border emphasis; buttons with clear affordances
* **Trace Timeline** component shows: step index, tool name, duration, payload size, result snippet
* Responsive (md, lg breakpoints); dark mode optional for MVP

**Patterns**

```tsx
<Button className="bg-orange-600 hover:bg-orange-700">Create Agent</Button>
<Card className="p-6 hover:border-orange-500 transition-colors">{/* ... */}</Card>
<Label htmlFor="name">Agent Name</Label><Input id="name" placeholder="Enter name..." />
```

---

## Demo Script (3 minutes)

**Min 1 – Problem**
“OpenAI AgentKit just launched. If you’re all-in on AWS, multi-cloud adds cost, risk, and compliance hurdles. We built **BedrockKit** with **AgentCore**.”

**Min 2 – Live**

1. Create agent on canvas → pick region-valid Claude model → toggle Guardrails & Memory
2. Add **Lambda tool**, **OpenAPI tool**, **MCP tool**; one-click deploy/bind via **Gateway**
3. Chat: show streaming + **trace timeline** (tools firing, ReturnControl)
4. Run eval suite: accuracy/latency/cost chart

**Min 3 – Impact**

* Cost table (AWS-only vs multi-cloud)
* Compliance story (data stays in AWS)
* Time-to-prod (CDK, identity, guardrails, observability baked in)

---

## Success Metrics

**Technical (50%)**: AgentCore (Runtime/Gateway/Memory/Identity), Guardrails bound to alias, streaming SSE + traces, MCP + OpenAPI + Lambda tools, CDK, observability.
**Impact (20%)**: cost/compliance table; enterprise-ready features.
**Creativity (10%)**: MCP integration, Memory controls, Knowledge toggle.
**Functionality (10%)**: smooth UX, error handling.
**Demo (10%)**: end-to-end run with trace timeline and evals.

---

## Development Priorities (3 days)

**Day 1**: Project + shadcn, Landing, Models endpoint, AgentCore wrapper, CDK (DynamoDB/S3/Agent role/API GW/Cognito).
**Day 2**: ReactFlow builder, ChatKit streaming (SSE), Connector Registry (Lambda/OpenAPI/MCP), Gateway binds.
**Day 3**: Guardrails UI, Evals framework, Observability (dashboards), polish, record demo, finalize README.

---

## Submission Checklist

* Public GitHub repo with **README**: architecture diagram, setup, service list, env vars
* Deployed URL (Vercel frontend + API Gateway)
* 3-min video: agent creation → tool config (Lambda/OpenAPI/MCP) → live chat traces → eval dashboard → comparison
* Notes on security, tenancy, guardrails, and model region checks

---

## Quick Start

```bash
npm run dev
# Deploy CDK
cd infrastructure && cdk deploy
cp .env.example .env.local  # fill AWS & Cognito
```

**Build tip:** Nail **AgentCore Gateway/MCP + streaming traces** first (it wins Technical + Creativity). Then Memory/Guardrails, then Evals polish. Make it look premium.
