import { localProvider } from './local';
import { remoteProvider } from './remote';
import type { AssistantProvider } from './types';

const providers: Record<string, AssistantProvider> = { local: localProvider, 'workers-ai': remoteProvider };
export const getProvider = (id: string | undefined): AssistantProvider => providers[id ?? 'local'] ?? localProvider;
