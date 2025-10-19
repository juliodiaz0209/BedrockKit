#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { BedrockKitStack } from '../lib/bedrockkit-stack';

const app = new cdk.App();

new BedrockKitStack(app, 'BedrockKitStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  description: 'BedrockKit - AWS Hackathon 2025',
});

app.synth();
