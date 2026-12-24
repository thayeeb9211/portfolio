export interface Source { title: string; href: string }
export interface Answer { text: string; sources: Source[]; /** False when nothing in the portfolio matched. */ found: boolean }
/** Implement this to add another provider, then register it in index.ts. */
export interface AssistantProvider { id: string; label: string; ask(question: string): Promise<Answer> }
