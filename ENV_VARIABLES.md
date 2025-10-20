# BedrockKit - Variables de Entorno Necesarias

## 📋 Lista Completa de Variables

### ✅ **Variables OBLIGATORIAS**

#### 1. AWS Core Configuration
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_key_here
```

#### 2. Bedrock Agent Configuration
```env
# IAM Role ARN que los agentes de Bedrock asumirán
# Obtenlo del CDK output: BedrockAgentRoleArn
BEDROCK_AGENT_ROLE_ARN=arn:aws:iam::123456789012:role/BedrockKitAgentRole
```

#### 3. Lambda Configuration
```env
# IAM Role ARN para ejecución de funciones Lambda
# Obtenlo del CDK output: LambdaRoleArn
LAMBDA_ROLE_ARN=arn:aws:iam::123456789012:role/BedrockKitLambdaRole
```

#### 4. S3 Configuration
```env
# Bucket S3 para artifacts, schemas y configs de herramientas
# Obtenlo del CDK output: ArtifactsBucketName
S3_BUCKET_NAME=bedrockkit-artifacts-123456789012
```

#### 5. DynamoDB Tables
```env
# Nombres de las tablas DynamoDB (obtenerlos de CDK outputs)
AGENTS_TABLE_NAME=bedrockkit-agents
CONNECTORS_TABLE_NAME=bedrockkit-connectors
EVALS_TABLE_NAME=bedrockkit-evals
SESSIONS_TABLE_NAME=bedrockkit-sessions
```

#### 6. Cognito Authentication
```env
# Configuración de Cognito User Pool
# Obtenlos del CDK output: UserPoolId y UserPoolClientId
COGNITO_USER_POOL_ID=us-east-1_XXXXXXXXX
COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

#### 7. Application URL
```env
# URL pública de tu aplicación Next.js
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## 🔧 Variables OPCIONALES (mejoran la experiencia)

```env
# Habilitar X-Ray tracing
AWS_XRAY_TRACING_ENABLED=true

# Nivel de logs en CloudWatch
LOG_LEVEL=info

# Region alternativa para failover
AWS_FALLBACK_REGION=us-west-2
```

---

## 📝 Cómo Obtener los Valores

### Paso 1: Deploy CDK Infrastructure
```bash
cd infrastructure
npm install
cdk bootstrap
cdk deploy
```

### Paso 2: Copiar Outputs
Después del deploy, CDK mostrará outputs como:
```
Outputs:
BedrockKitStack.BedrockAgentRoleArn = arn:aws:iam::123456789012:role/...
BedrockKitStack.LambdaRoleArn = arn:aws:iam::123456789012:role/...
BedrockKitStack.ArtifactsBucketName = bedrockkit-artifacts-123456789012
BedrockKitStack.UserPoolId = us-east-1_XXXXXXXXX
BedrockKitStack.UserPoolClientId = xxxxxxxxxxxxxxxxxxxx
```

### Paso 3: Crear .env.local
Crea un archivo `.env.local` en la raíz del proyecto con todas las variables.

---

## ⚡ Quick Start (Para Desarrollo Local sin CDK)

Si NO quieres deployar CDK aún y solo probar localmente:

```env
# Mínimo para desarrollo local (algunos features no funcionarán)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret

# Estos pueden ser placeholders temporales
BEDROCK_AGENT_ROLE_ARN=arn:aws:iam::000000000000:role/placeholder
LAMBDA_ROLE_ARN=arn:aws:iam::000000000000:role/placeholder
S3_BUCKET_NAME=bedrockkit-dev-bucket
AGENTS_TABLE_NAME=bedrockkit-agents
CONNECTORS_TABLE_NAME=bedrockkit-connectors
EVALS_TABLE_NAME=bedrockkit-evals
SESSIONS_TABLE_NAME=bedrockkit-sessions
COGNITO_USER_POOL_ID=us-east-1_placeholder
COGNITO_CLIENT_ID=placeholder
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**Nota**: Con valores placeholder, algunas funciones no funcionarán hasta que tengas la infraestructura real.

---

## 🔒 Seguridad

- ❌ **NUNCA** comitees `.env.local` al repositorio
- ✅ Asegúrate de que `.env.local` esté en `.gitignore`
- ✅ Usa `.env.example` (sin valores reales) para documentación
- ✅ Rota tus credenciales AWS regularmente
- ✅ Usa IAM roles con permisos mínimos necesarios

---

## ✅ Verificación

Para verificar que todas las variables están configuradas:

```bash
# En la raíz del proyecto
npm run dev
```

Si falta alguna variable crítica, verás errores en la consola indicando cuál falta.

