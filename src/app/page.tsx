import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
            BedrockKit
          </h1>
          <p className="text-2xl text-gray-600 mb-8">
            AWS Alternative to OpenAI AgentKit
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
            Build production-ready AI agents with AWS Bedrock AgentCore. 
            Full compliance, cost optimization, and enterprise security.
          </p>
          <div className="flex gap-4 justify-center">
            <Link 
              href="/dashboard" 
              className="px-8 py-3 bg-gradient-to-r from-orange-600 to-pink-600 text-white rounded-lg hover:from-orange-700 hover:to-pink-700 transition-all font-semibold"
            >
              Get Started
            </Link>
            <a 
              href="https://github.com/yourusername/bedrockkit" 
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 border-2 border-orange-600 text-orange-600 rounded-lg hover:bg-orange-50 transition-all font-semibold"
            >
              View on GitHub
            </a>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="max-w-5xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">BedrockKit vs AgentKit</h2>
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-orange-100 to-pink-100">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Feature</th>
                  <th className="px-6 py-4 text-center font-semibold">BedrockKit (AWS)</th>
                  <th className="px-6 py-4 text-center font-semibold">AgentKit (OpenAI)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 font-medium">Infrastructure</td>
                  <td className="px-6 py-4 text-center text-green-600">✓ AWS-Native</td>
                  <td className="px-6 py-4 text-center text-gray-400">Multi-Cloud Required</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 font-medium">Compliance (HIPAA, SOC2)</td>
                  <td className="px-6 py-4 text-center text-green-600">✓ Built-in</td>
                  <td className="px-6 py-4 text-center text-yellow-600">Partial</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-medium">Data Residency</td>
                  <td className="px-6 py-4 text-center text-green-600">✓ Region-Locked</td>
                  <td className="px-6 py-4 text-center text-gray-400">Global</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 font-medium">Agent Runtime</td>
                  <td className="px-6 py-4 text-center">AgentCore</td>
                  <td className="px-6 py-4 text-center">Swarm</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-medium">Tool Connectors</td>
                  <td className="px-6 py-4 text-center text-green-600">Lambda + OpenAPI + MCP</td>
                  <td className="px-6 py-4 text-center">Functions + MCP</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 font-medium">Guardrails</td>
                  <td className="px-6 py-4 text-center text-green-600">✓ Bedrock Guardrails</td>
                  <td className="px-6 py-4 text-center text-gray-400">Manual</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-medium">Observability</td>
                  <td className="px-6 py-4 text-center text-green-600">CloudWatch + X-Ray</td>
                  <td className="px-6 py-4 text-center">3rd Party</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 font-medium">Cost (Enterprise)</td>
                  <td className="px-6 py-4 text-center text-green-600">30-40% Lower</td>
                  <td className="px-6 py-4 text-center">Baseline</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Features */}
        <div className="max-w-6xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Core Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:border-orange-500 transition-colors">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-bold mb-2">Visual Agent Builder</h3>
              <p className="text-gray-600">
                Drag-and-drop canvas to design agents with tools, conditions, and knowledge bases
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:border-orange-500 transition-colors">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-xl font-bold mb-2">Real-time Chat</h3>
              <p className="text-gray-600">
                SSE streaming with reasoning traces, tool execution logs, and performance metrics
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:border-orange-500 transition-colors">
              <div className="text-4xl mb-4">🔌</div>
              <h3 className="text-xl font-bold mb-2">Connector Registry</h3>
              <p className="text-gray-600">
                Lambda, OpenAPI, and MCP tool integration with one-click deployment
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:border-orange-500 transition-colors">
              <div className="text-4xl mb-4">🛡️</div>
              <h3 className="text-xl font-bold mb-2">Guardrails</h3>
              <p className="text-gray-600">
                Configure PII filtering, content policies, and custom rules per agent
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:border-orange-500 transition-colors">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold mb-2">Evaluation Framework</h3>
              <p className="text-gray-600">
                Automated testing with accuracy, latency, and cost metrics
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 hover:border-orange-500 transition-colors">
              <div className="text-4xl mb-4">🧠</div>
              <h3 className="text-xl font-bold mb-2">Memory Controls</h3>
              <p className="text-gray-600">
                Short-term thread memory and long-term knowledge persistence
              </p>
            </div>
          </div>
        </div>

        {/* Why AWS Section */}
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8">Why AWS for AI Agents?</h2>
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
            <ul className="text-left space-y-4 text-gray-700">
              <li className="flex items-start">
                <span className="text-green-600 font-bold mr-3">✓</span>
                <span><strong>Compliance:</strong> HIPAA, SOC2, FedRAMP ready out of the box</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 font-bold mr-3">✓</span>
                <span><strong>Data Sovereignty:</strong> Keep data in your region with no external API calls</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 font-bold mr-3">✓</span>
                <span><strong>Cost Efficiency:</strong> No multi-cloud complexity or data transfer fees</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 font-bold mr-3">✓</span>
                <span><strong>Enterprise Security:</strong> WAF, KMS, VPC, IAM integration included</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 font-bold mr-3">✓</span>
                <span><strong>Observability:</strong> CloudWatch, X-Ray, and audit trails built-in</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}
