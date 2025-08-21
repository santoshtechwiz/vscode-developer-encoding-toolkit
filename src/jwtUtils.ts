import * as vscode from "vscode";

export interface DecodedJWT {
  header: Record<string, any>;
  payload: Record<string, any>;
  signature: string;
  expired: boolean;
  expiresIn: string;
  algorithmSecure: boolean;
  algorithm: string;
}

const SECURE_ALGS = ["RS256", "ES256", "PS256", "EdDSA"];

export function decodeJWT(token: string): DecodedJWT | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], "base64").toString());
    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString());
    const signature = parts[2];
    const now = Math.floor(Date.now() / 1000);
    const exp = payload.exp as number | undefined;
    const expired = exp !== undefined ? now > exp : false;
    let expiresIn = "";
    if (exp !== undefined) {
      const seconds = exp - now;
      if (seconds > 0) {
        const mins = Math.floor(seconds / 60);
        const hrs = Math.floor(mins / 60);
        const days = Math.floor(hrs / 24);
        expiresIn = days > 0 ? `${days}d ${hrs % 24}h ${mins % 60}m` : hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m ${seconds % 60}s`;
      } else {
        expiresIn = "Expired";
      }
    }
    const alg = header.alg as string;
    const algorithmSecure = SECURE_ALGS.includes(alg);
    return {
      header,
      payload,
      signature,
      expired,
      expiresIn,
      algorithmSecure,
      algorithm: alg,
    };
  } catch {
    return null;
  }
}
