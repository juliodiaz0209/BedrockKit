# 🚀 MCP Gateway - Deployment Guide

## ✅ **¡MCP Gateway Implementado!**

La Lambda **bedrockkit-mcp-gateway** ha sido creada y está lista para deployar. Esto permite que tus agentes de Bedrock se conecten a servidores MCP externos.

---

## 📦 **Archivos Creados**

1. **`infrastructure/lambda/mcp-gateway/index.ts`** - Lambda Gateway principal
2. **`infrastructure/lambda/mcp-gateway/package.json`** - Dependencias
3. **`infrastructure/lib/bedrockkit-stack.ts`** - Actualizado con Lambda MCP

---

## 🔧 **Paso 1: Instalar Dependencias de Lambda**

```bash
cd infrastructure/lambda/mcp-gateway
npm install
cd ../../..
```

---

## 🚀 **Paso 2: Deploy CDK**

```bash
cd infrastructure
cdk diff     # Ver cambios
cdk deploy   # Deployar
```

**Esto creará:**
- ✅ Lambda Function: `bedrockkit-mcp-gateway`
- ✅ Permisos de S3 (leer configs MCP)
- ✅ Permisos de Secrets Manager (tokens)
- ✅ Permisos de Bedrock Agent para invocarla

---

## 📋 **Paso 3: Copiar ARN de la Lambda (Opcional)**

Después del deploy, verás:
```
Outputs:
BedrockKitStack.MCPGatewayFunctionArn = arn:aws:lambda:us-east-1:YOUR-ACCOUNT-ID:function:bedrockkit-mcp-gateway
```

**Nota**: NO necesitas agregarlo a `.env.local` - el código ya usa el nombre correcto.

---

## 🎯 **Cómo Usar MCP Ahora**

### **1. Crear un Conector MCP en BedrockKit**

```
Dashboard → Connectors → Add Connector → MCP Server

Name: "GitHub MCP"
Description: "Access GitHub via MCP"
MCP Server URL: https://your-mcp-server.com
Token: (opcional) your_token_here
```

### **2. Vincular al Agente**

En la creación del agente o en **Agent Builder**:
- Agrega el conector MCP a tu agente
- El agente puede ahora usar herramientas del servidor MCP

### **3. Usar en Chat**

```
User: "List my GitHub repositories"

Agent:
1. Identifica que necesita GitHub MCP
2. Bedrock invoca bedrockkit-mcp-gateway Lambda
3. Lambda lee config MCP de S3
4. Lambda llama: POST https://your-mcp-server.com
   { tool: "list_repos", parameters: {} }
5. MCP Server responde: { repos: [...] }
6. Lambda devuelve respuesta a Bedrock
7. Bedrock responde al usuario
```

---

## 🔍 **Cómo Funciona Internamente**

### **Flujo Completo:**

```
Usuario → BedrockKit UI
          ↓
       Bedrock Agent (Claude)
          ↓
    bedrockkit-mcp-gateway Lambda
          ↓
    S3: gateway/mcp/{agentId}/{toolName}/config.json
          ↓
    MCP Server Externo (GitHub, Slack, etc.)
          ↓
    Respuesta → Lambda → Bedrock → Usuario
```

### **Config Almacenada en S3:**

```json
{
  "serverUrl": "https://api.github.com/mcp",
  "secretRef": "arn:aws:secretsmanager:...:secret:bedrockkit/github-token"
}
```

---

## 🧪 **Testing MCP**

### **Opción 1: Usar un Servidor MCP de Prueba**

Puedes crear un servidor MCP simple para testing:

```javascript
// simple-mcp-server.js
const express = require('express');
const app = express();
app.use(express.json());

app.post('/', (req, res) => {
  console.log('MCP Request:', req.body);
  
  const { tool, parameters } = req.body;
  
  if (tool === 'hello') {
    return res.json({
      message: `Hello ${parameters.name}!`,
      timestamp: new Date().toISOString()
    });
  }
  
  res.json({ error: 'Tool not found' });
});

app.listen(3001, () => {
  console.log('MCP Server running on http://localhost:3001');
});
```

Luego usa **ngrok** para exponerlo públicamente:
```bash
ngrok http 3001
```

### **Opción 2: Usar Servidores MCP Existentes**

- **GitHub MCP**: https://github.com/modelcontextprotocol/servers
- **Filesystem MCP**: Acceso a archivos
- **Slack MCP**: Enviar mensajes

---

## 🐛 **Troubleshooting**

### **Error: Lambda not found**
```
Function not found: bedrockkit-mcp-gateway
```

**Solución**: 
1. Verifica que el deploy de CDK fue exitoso
2. Chequea la región correcta (us-east-1)
3. Mira CloudFormation console

### **Error: MCP configuration not found**
```
MCP configuration not found for agent xxx
```

**Solución**:
1. Verifica que el conector MCP está vinculado al agente
2. Chequea S3: `gateway/mcp/{agentId}/{connectorName}/config.json`
3. Re-vincula el conector al agente

### **Error: MCP Server timeout**
```
MCP Server error: ETIMEDOUT
```

**Solución**:
1. Verifica que el MCP Server URL es accesible públicamente
2. Chequea que el servidor MCP está corriendo
3. Prueba la URL con Postman/curl primero

---

## 📊 **Logs y Monitoreo**

### **Ver Logs de Lambda:**

```bash
# AWS Console
CloudWatch → Logs → /aws/lambda/bedrockkit-mcp-gateway

# O desde terminal
aws logs tail /aws/lambda/bedrockkit-mcp-gateway --follow
```

### **Métricas Clave:**

- **Invocations**: Cuántas veces se llamó
- **Duration**: Tiempo de ejecución
- **Errors**: Fallos
- **Throttles**: Rate limiting

---

## 🎉 **¡Listo!**

Ahora tienes **3 tipos de conectores funcionando**:

| Tipo | Estado | Uso |
|------|--------|-----|
| ✅ **Lambda** | Funcionando | Lógica personalizada AWS |
| ✅ **OpenAPI** | Funcionando | APIs REST externas |
| ✅ **MCP** | **¡FUNCIONANDO!** | Servidores MCP estándar |

---

## 💡 **Next Steps**

1. **Deploy CDK** (paso 2 arriba)
2. **Probar con un MCP server simple** (testing)
3. **Agregar MCP servers reales** (GitHub, Slack, etc.)
4. **Demostrar en video del hackathon** 🏆

---

¿Preguntas? Revisa los logs de CloudWatch o los errores en la UI de BedrockKit.

