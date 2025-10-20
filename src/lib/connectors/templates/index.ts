// Connector Templates Marketplace
// Pre-built integrations for BedrockKit

export interface ConnectorTemplate {
  id: string;
  name: string;
  description: string;
  type: 'lambda' | 'mcp' | 'openapi';
  category: 'productivity' | 'communication' | 'data' | 'search' | 'payments';
  icon: string;
  author: string;
  stars: number;
  installs: number;
  tags: string[];
  requiresAuth: boolean;
  authType?: 'api-key' | 'oauth' | 'token';
  config: {
    // For Lambda templates
    code?: string;
    runtime?: string;
    // For MCP templates
    serverUrl?: string;
    mcpAuthType?: 'bearer' | 'header' | 'none';
    mcpAuthHeaderName?: string;
    // For OpenAPI templates
    openapiSpec?: string;
    apiUrl?: string;
  };
  configSchema?: {
    // Fields the user needs to provide
    fields: Array<{
      name: string;
      label: string;
      type: 'text' | 'password' | 'select';
      required: boolean;
      placeholder?: string;
    }>;
  };
}

export const CONNECTOR_TEMPLATES: ConnectorTemplate[] = [
  // Gmail
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Send and read emails via Gmail API',
    type: 'lambda',
    category: 'communication',
    icon: '📧',
    author: 'BedrockKit',
    stars: 1250,
    installs: 450,
    tags: ['email', 'google', 'communication'],
    requiresAuth: true,
    authType: 'oauth',
    config: {
      code: `const { google } = require('googleapis');

exports.handler = async (event) => {
  const { apiPath, parameters } = event;
  
  // OAuth token from env or parameters
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: process.env.GMAIL_ACCESS_TOKEN
  });
  
  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
  
  if (apiPath === '/send') {
    const message = [
      'To: ' + parameters.to,
      'Subject: ' + parameters.subject,
      '',
      parameters.body
    ].join('\\n');
    
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\\+/g, '-')
      .replace(/\\//g, '_')
      .replace(/=+$/, '');
    
    const res = await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw: encodedMessage
      }
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ messageId: res.data.id, status: 'sent' })
    };
  }
  
  if (apiPath === '/list') {
    const res = await gmail.users.messages.list({
      userId: 'me',
      maxResults: parameters.limit || 10,
      q: parameters.query || ''
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ messages: res.data.messages })
    };
  }
  
  return {
    statusCode: 404,
    body: JSON.stringify({ error: 'Unknown action' })
  };
};`,
      runtime: 'nodejs20.x'
    },
    configSchema: {
      fields: [
        {
          name: 'gmail_access_token',
          label: 'Gmail OAuth Access Token',
          type: 'password',
          required: true,
          placeholder: 'ya29.a0...'
        }
      ]
    }
  },

  // Notion
  {
    id: 'notion',
    name: 'Notion',
    description: 'Search, create, and update Notion pages and databases',
    type: 'lambda',
    category: 'productivity',
    icon: '📝',
    author: 'BedrockKit',
    stars: 2100,
    installs: 890,
    tags: ['notes', 'productivity', 'database'],
    requiresAuth: true,
    authType: 'api-key',
    config: {
      code: `const { Client } = require('@notionhq/client');

exports.handler = async (event) => {
  const { apiPath, parameters } = event;
  
  const notion = new Client({
    auth: process.env.NOTION_TOKEN
  });
  
  if (apiPath === '/search') {
    const response = await notion.search({
      query: parameters.query || '',
      filter: { property: 'object', value: 'page' }
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        results: response.results.map(page => ({
          id: page.id,
          title: page.properties?.title?.title?.[0]?.plain_text || 'Untitled',
          url: page.url
        }))
      })
    };
  }
  
  if (apiPath === '/createPage') {
    const response = await notion.pages.create({
      parent: { page_id: parameters.parentPageId },
      properties: {
        title: {
          title: [{ text: { content: parameters.title || 'New Page' } }]
        }
      },
      children: [
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [{ type: 'text', text: { content: parameters.content || '' } }]
          }
        }
      ]
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ pageId: response.id, url: response.url })
    };
  }
  
  return {
    statusCode: 404,
    body: JSON.stringify({ error: 'Unknown action' })
  };
};`,
      runtime: 'nodejs20.x'
    },
    configSchema: {
      fields: [
        {
          name: 'notion_token',
          label: 'Notion Integration Token',
          type: 'password',
          required: true,
          placeholder: 'secret_...'
        }
      ]
    }
  },

  // Slack
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send messages, read channels, and manage Slack workspaces',
    type: 'lambda',
    category: 'communication',
    icon: '💬',
    author: 'BedrockKit',
    stars: 1850,
    installs: 620,
    tags: ['chat', 'collaboration', 'messaging'],
    requiresAuth: true,
    authType: 'token',
    config: {
      code: `const { WebClient } = require('@slack/web-api');

exports.handler = async (event) => {
  const { apiPath, parameters } = event;
  
  const slack = new WebClient(process.env.SLACK_TOKEN);
  
  if (apiPath === '/sendMessage') {
    const result = await slack.chat.postMessage({
      channel: parameters.channel,
      text: parameters.text,
      thread_ts: parameters.threadTs
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ ts: result.ts, channel: result.channel })
    };
  }
  
  if (apiPath === '/listChannels') {
    const result = await slack.conversations.list({
      types: 'public_channel,private_channel'
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ channels: result.channels })
    };
  }
  
  return {
    statusCode: 404,
    body: JSON.stringify({ error: 'Unknown action' })
  };
};`,
      runtime: 'nodejs20.x'
    },
    configSchema: {
      fields: [
        {
          name: 'slack_token',
          label: 'Slack Bot Token',
          type: 'password',
          required: true,
          placeholder: 'xoxb-...'
        }
      ]
    }
  },

  // Context7 (MCP)
  {
    id: 'context7',
    name: 'Context7',
    description: 'Up-to-date documentation for 1000+ libraries and frameworks',
    type: 'mcp',
    category: 'search',
    icon: '📚',
    author: 'Upstash',
    stars: 34400,
    installs: 12500,
    tags: ['documentation', 'search', 'development'],
    requiresAuth: true,
    authType: 'api-key',
    config: {
      serverUrl: 'https://mcp.context7.com/mcp',
      mcpAuthType: 'header',
      mcpAuthHeaderName: 'CONTEXT7_API_KEY'
    },
    configSchema: {
      fields: [
        {
          name: 'context7_api_key',
          label: 'Context7 API Key',
          type: 'password',
          required: true,
          placeholder: 'Get from context7.com/dashboard'
        }
      ]
    }
  },

  // Supabase
  {
    id: 'supabase',
    name: 'Supabase',
    description: 'Query and manage Supabase databases and storage',
    type: 'lambda',
    category: 'data',
    icon: '🗄️',
    author: 'BedrockKit',
    stars: 950,
    installs: 340,
    tags: ['database', 'storage', 'backend'],
    requiresAuth: true,
    authType: 'api-key',
    config: {
      code: `const { createClient } = require('@supabase/supabase-js');

exports.handler = async (event) => {
  const { apiPath, parameters } = event;
  
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
  );
  
  if (apiPath === '/query') {
    const { data, error } = await supabase
      .from(parameters.table)
      .select(parameters.select || '*')
      .limit(parameters.limit || 10);
    
    if (error) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: error.message })
      };
    }
    
    return {
      statusCode: 200,
      body: JSON.stringify({ data })
    };
  }
  
  if (apiPath === '/insert') {
    const { data, error } = await supabase
      .from(parameters.table)
      .insert(parameters.data);
    
    if (error) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: error.message })
      };
    }
    
    return {
      statusCode: 200,
      body: JSON.stringify({ data })
    };
  }
  
  return {
    statusCode: 404,
    body: JSON.stringify({ error: 'Unknown action' })
  };
};`,
      runtime: 'nodejs20.x'
    },
    configSchema: {
      fields: [
        {
          name: 'supabase_url',
          label: 'Supabase Project URL',
          type: 'text',
          required: true,
          placeholder: 'https://xxx.supabase.co'
        },
        {
          name: 'supabase_key',
          label: 'Supabase Anon Key',
          type: 'password',
          required: true,
          placeholder: 'eyJ...'
        }
      ]
    }
  },

  // Stripe
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Process payments, manage customers, and handle subscriptions',
    type: 'lambda',
    category: 'payments',
    icon: '💳',
    author: 'BedrockKit',
    stars: 1420,
    installs: 510,
    tags: ['payments', 'billing', 'ecommerce'],
    requiresAuth: true,
    authType: 'api-key',
    config: {
      code: `const Stripe = require('stripe');

exports.handler = async (event) => {
  const { apiPath, parameters } = event;
  
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  
  if (apiPath === '/createPayment') {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: parameters.amount,
      currency: parameters.currency || 'usd',
      metadata: parameters.metadata || {}
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        id: paymentIntent.id
      })
    };
  }
  
  if (apiPath === '/listCustomers') {
    const customers = await stripe.customers.list({
      limit: parameters.limit || 10
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ customers: customers.data })
    };
  }
  
  return {
    statusCode: 404,
    body: JSON.stringify({ error: 'Unknown action' })
  };
};`,
      runtime: 'nodejs20.x'
    },
    configSchema: {
      fields: [
        {
          name: 'stripe_secret_key',
          label: 'Stripe Secret Key',
          type: 'password',
          required: true,
          placeholder: 'sk_...'
        }
      ]
    }
  }
];

// Helper functions
export function getTemplateById(id: string): ConnectorTemplate | undefined {
  return CONNECTOR_TEMPLATES.find(t => t.id === id);
}

export function getTemplatesByCategory(category: string): ConnectorTemplate[] {
  return CONNECTOR_TEMPLATES.filter(t => t.category === category);
}

export function searchTemplates(query: string): ConnectorTemplate[] {
  const lowerQuery = query.toLowerCase();
  return CONNECTOR_TEMPLATES.filter(t =>
    t.name.toLowerCase().includes(lowerQuery) ||
    t.description.toLowerCase().includes(lowerQuery) ||
    t.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}

