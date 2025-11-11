// Type declarations for missing node_modules types
declare module 'secp256k1' {
  export const ecdsaSign: any;
  export const ecdsaVerify: any;
  export const publicKeyCreate: any;
  export const privateKeyTweakAdd: any;
  export const publicKeyTweakAdd: any;
  export const publicKeyCombine: any;
  export const signatureNormalize: any;
  export const signatureExport: any;
  export const signatureImport: any;
}

declare module 'create-hash' {
  export default function createHash(algorithm: string): any;
}

