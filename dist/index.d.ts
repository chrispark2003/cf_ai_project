import { SecurityAgent } from './agent/SecurityAgent';
export interface Env {
    SECURITY_AGENT: DurableObjectNamespace;
    AI: Ai;
    VECTORIZE: VectorizeIndex;
    SESSIONS: KVNamespace;
}
declare const _default: {
    fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response>;
};
export default _default;
export { SecurityAgent };
//# sourceMappingURL=index.d.ts.map