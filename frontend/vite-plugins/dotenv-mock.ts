import type { Plugin } from 'vite';

const VIRTUAL_DOTENV_ID = 'virtual:dotenv-mock';
const RESOLVED_DOTENV_ID = '\0' + VIRTUAL_DOTENV_ID;

/**
 * Vite plugin to replace dotenv imports with a browser-compatible mock
 * This is necessary because @story-protocol/core-sdk tries to import dotenv
 * which is a Node.js-only module and doesn't work in the browser
 */
export function dotenvMockPlugin(): Plugin {
  return {
    name: 'dotenv-mock',
    enforce: 'pre',
    resolveId(id) {
      // Intercept dotenv imports from anywhere (including node_modules)
      if (id === 'dotenv' || id === 'dotenv/config') {
        return RESOLVED_DOTENV_ID;
      }
      return null;
    },
    load(id) {
      // Return mock code for dotenv
      if (id === RESOLVED_DOTENV_ID) {
        return `export default {}; export const config = () => {}; export const parse = () => ({});`;
      }
      return null;
    },
  };
}

