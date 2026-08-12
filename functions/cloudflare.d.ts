interface KVNamespace {
  get(
    key: string,
    options?: { type?: 'text' | 'json' | 'arrayBuffer' | 'stream'; cacheTtl?: number },
  ): Promise<unknown>
  get(key: string, type: 'text' | 'json' | 'arrayBuffer' | 'stream'): Promise<unknown>
  put(
    key: string,
    value: string | ReadableStream | ArrayBuffer,
    options?: { expirationTtl?: number; metadata?: unknown },
  ): Promise<void>
  delete(key: string): Promise<void>
}

interface EventContext<
  Env = Record<string, unknown>,
  P extends string = string,
  Data = Record<string, unknown>,
> {
  request: Request
  functionPath: string
  waitUntil(promise: Promise<unknown>): void
  passThroughOnException(): void
  next(input?: Request | string, init?: RequestInit): Promise<Response>
  params: Record<P, string | string[]>
  data: Data
  env: Env
  context: EventContext<Env, P, Data>
}

type PagesFunction<
  Env = Record<string, unknown>,
  P extends string = string,
  Data = Record<string, unknown>,
> = (context: EventContext<Env, P, Data>) => Response | Promise<Response>
