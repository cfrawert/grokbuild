export type IdentityResult =
  | { verified: false; reason: string }
  | {
      verified: true;
      sub: string;
      name: string;
      email: string;
      kind: "person" | "key";
      stage: "production" | "preview";
      simulated?: boolean;
    };

export function getIdentity(request: unknown): Promise<IdentityResult>;

export function requireIdentity(
  request: Request,
  options?: { onFailure?: "throw" },
): Promise<IdentityResult | Response>;
