import jwt from 'jsonwebtoken';
// @ts-ignore - jwk-to-pem doesn't have TypeScript definitions
import jwkToPem from 'jwk-to-pem';

interface CognitoJWK {
  keys: Array<{
    kid: string;
    kty: string;
    n: string;
    e: string;
    alg: string;
    use: string;
  }>;
}

export class CognitoAuth {
  private userPoolId: string;
  private region: string;
  private jwksCache: CognitoJWK | null = null;

  constructor(userPoolId: string, region: string) {
    this.userPoolId = userPoolId;
    this.region = region;
  }

  private async getJWKS(): Promise<CognitoJWK> {
    if (this.jwksCache) {
      return this.jwksCache;
    }

    const url = `https://cognito-idp.${this.region}.amazonaws.com/${this.userPoolId}/.well-known/jwks.json`;
    const response = await fetch(url);
    this.jwksCache = await response.json();
    return this.jwksCache!;
  }

  async verifyToken(token: string): Promise<any> {
    const decoded: any = jwt.decode(token, { complete: true });
    if (!decoded) {
      throw new Error('Invalid token');
    }

    const jwks = await this.getJWKS();
    const jwk = jwks.keys.find(k => k.kid === decoded.header.kid);
    if (!jwk) {
      throw new Error('JWK not found');
    }

    const pem = jwkToPem(jwk as any);
    const verified = jwt.verify(token, pem, { algorithms: ['RS256'] });
    return verified;
  }

  extractUserId(token: string): string {
    const decoded: any = jwt.decode(token);
    return decoded?.sub || decoded?.['cognito:username'];
  }

  extractTenantId(token: string): string {
    const decoded: any = jwt.decode(token);
    return decoded?.['custom:tenant_id'] || decoded?.sub;
  }
}
