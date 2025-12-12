/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_SOCKET_URL?: string
  readonly VITE_ALCHEMY_API_KEY?: string
  readonly VITE_CONTRACT_ADDRESS?: string
  readonly VITE_NETWORK?: string
  readonly VITE_GRAPH_NODE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
