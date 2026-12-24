/// <reference types="astro/client" />
interface ImportMetaEnv { readonly PUBLIC_ASSISTANT_PROVIDER?: 'local' | 'workers-ai' }
interface ImportMeta { readonly env: ImportMetaEnv }
