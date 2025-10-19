# Deployment Guide

## Prerequisites

1. AWS Account with Bedrock access enabled
2. AWS CLI configured with credentials
3. Node.js 18+ installed
4. AWS CDK CLI installed (`npm install -g aws-cdk`)

## Step-by-Step Deployment

### 1. Enable Bedrock Access

```bash
# Request access to Claude models in AWS Console
# Navigate to: Bedrock → Model access → Request access
# Enable: Claude 3.5 Sonnet
```

### 2. Deploy Infrastructure

```bash
cd infrastructure
npm install

# Bootstrap CDK (first time only)
cdk bootstrap aws://ACCOUNT-ID/REGION

# Deploy
cdk deploy

# Save the outputs!
```

### 3. Configure Application

Create `.env.local` with CDK outputs:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here

# From CDK Outputs
BEDROCK_AGENT_ROLE_ARN=arn:aws:iam::123456789012:role/BedrockKitAgentRole
LAMBDA_ROLE_ARN=arn:aws:iam::123456789012:role/BedrockKitLambdaRole
S3_BUCKET_NAME=bedrockkit-artifacts-123456789012
AGENTS_TABLE_NAME=bedrockkit-agents
CONNECTORS_TABLE_NAME=bedrockkit-connectors
EVALS_TABLE_NAME=bedrockkit-evals
COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx

NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 4. Run Application

```bash
# Development
npm run dev

# Production build
npm run build
npm run start
```

### 5. Deploy to Vercel (Optional)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Settings → Environment Variables
```

## Production Considerations

### Security Checklist

- [ ] Enable WAF on API Gateway
- [ ] Configure VPC for Lambda functions
- [ ] Set up CloudTrail for audit logging
- [ ] Enable GuardDuty for threat detection
- [ ] Configure Cognito MFA
- [ ] Set up backup policies for DynamoDB
- [ ] Review IAM policies (least privilege)
- [ ] Enable CloudWatch alarms

### Cost Optimization

- [ ] Enable DynamoDB auto-scaling
- [ ] Set S3 lifecycle policies
- [ ] Use Lambda reserved concurrency
- [ ] Monitor Bedrock usage and costs
- [ ] Set up billing alarms

### Monitoring

```bash
# CloudWatch Dashboards
aws cloudwatch put-dashboard \
  --dashboard-name BedrockKit \
  --dashboard-body file://cloudwatch-dashboard.json

# Create alarms
aws cloudwatch put-metric-alarm \
  --alarm-name BedrockKit-HighErrors \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --period 300 \
  --statistic Sum \
  --threshold 10
```

## Troubleshooting

### Bedrock Access Denied

```bash
# Check model access
aws bedrock list-foundation-models --region us-east-1

# If no models listed, request access in console
```

### Lambda Timeout

Increase timeout in CDK:
```typescript
const fn = new lambda.Function(this, 'Function', {
  timeout: cdk.Duration.seconds(60),  // Increase from default
});
```

### DynamoDB Throttling

Enable auto-scaling or switch to on-demand billing:
```typescript
const table = new dynamodb.Table(this, 'Table', {
  billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
});
```

## Multi-Region Deployment

To deploy to multiple regions:

```bash
# Deploy to us-east-1
cdk deploy --context region=us-east-1

# Deploy to eu-west-1
cdk deploy --context region=eu-west-1
```

Update `.env.local` for each region.

## Cleanup

To remove all resources:

```bash
cd infrastructure
cdk destroy

# Manually delete:
# - S3 buckets (if versioned)
# - DynamoDB tables (if retention policy is RETAIN)
# - CloudWatch log groups
```
