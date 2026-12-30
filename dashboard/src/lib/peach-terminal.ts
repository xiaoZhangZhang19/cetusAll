export type TerminalTokenStatus = 'pending' | 'running' | 'passed' | 'failed' | 'skipped' | 'error';

export interface TerminalTokenResult {
  symbol: string;
  status: TerminalTokenStatus;
  rank?: number;
  reason?: string;
  address?: string;
}

/** 不同链上同名代币很常见，按合约地址区分；没有地址时才退回名称 */
export function terminalTokenKey(symbol: string, address?: string): string {
  return address ? address.toLowerCase() : symbol.toUpperCase();
}

/** 解析 spec 输出的 `##TERMINAL_TOKEN## {json}` 行，同一代币以最后一条为准 */
export function parseTerminalLog(text: string): Record<string, TerminalTokenResult> {
  const results: Record<string, TerminalTokenResult> = {};
  // 要求以换行结尾，避免解析到还没传完的半行
  for (const match of text.matchAll(/##TERMINAL_TOKEN## (\{.*\})\r?\n/g)) {
    try {
      const token = JSON.parse(match[1]) as TerminalTokenResult;
      results[terminalTokenKey(token.symbol, token.address)] = token;
    } catch {
      // 损坏的行直接忽略
    }
  }
  return results;
}
