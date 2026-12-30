/**
 * Peach 多链配置 —— 所有链相关常量的单一事实源。
 *
 * 加新链只改这个文件：路由名、URL 前缀、RPC、原生币语义、默认币对。
 * env.ts / balance-checker.ts / swap.page.ts / spec 都从这里取值，
 * 不再各自硬编码 BSC 的 56 / BNB / bsc-dataseed。
 *
 * ⚠️ dashboard/src/lib/peach-chains.ts 是本文件的前端副本，
 *    改路由名或默认币对时两边要同步。
 */

export interface ChainToken {
  label: string;
  address: string;
}

export interface PeachChainConfig {
  /** 稳定标识，Dashboard 通过 PEACH_CHAIN 环境变量传入 */
  key: string;
  label: string;
  chainId: number;
  /** 前端 URL 里的链前缀，例如 "/bsc"。导航必须带上，否则会被重定向到默认链 */
  urlPrefix: string;
  /** 主节点 + 备用节点。BalanceChecker 依次失败回退 */
  rpcUrls: string[];
  /** 原生币符号，用于日志和 gas 警告文案 */
  nativeSymbol: string;
  /**
   * 与原生币共享同一份余额的合约地址（小写）。
   *
   * ARC 的原生币就是 USDC：`0x3600…0000` 是它的 ERC-20 precompile 视图，
   * 读的是同一个余额（只是 6 位精度 vs 18 位 wei）。所以这两个地址
   * 必须视为同一资产 —— 既不能互相组成币对，也要在余额断言里
   * 一律按「gas 从中扣除」处理。
   *
   * BSC 上 WBNB 是真正独立的 ERC-20 合约（需要 wrap），不属于此列。
   */
  nativeAliases: string[];
  /** Liquidity Sources 弹窗里的来源名称。大小写以 UI 实际渲染为准 */
  routes: readonly string[];
  /** 未指定路由时的兜底单路由 */
  defaultRoute: string;
  defaultPay: ChainToken;
  defaultReceive: ChainToken;
  /**
   * 按「支付币种」覆盖 swap 金额，key 是代币地址（小写）。
   *
   * 统一用 0.001 对高单价币来说金额过大：cirBTC ≈ $82,000/枚，
   * 0.001 就是 $82 一笔，远超测试所需，而且很容易打穿小额池子的流动性。
   * 这里按币种配一个合适的数量级，哪个币作为 You Pay 就用它的值。
   *
   * 仅作为默认值：显式传 SWAP_PAY_AMOUNT 或币对里的 amountA/amountB 优先。
   */
  payAmountByToken?: Record<string, string>;
}

/** 各链通用的原生币占位地址（前端 URL 参数和 token 选择器都用它） */
export const NATIVE_PLACEHOLDER = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';

// ── BNB Smart Chain ─────────────────────────────────────────────────────────

/**
 * BSC 的 24 条流动性来源，与 Swap 设置里 Liquidity Sources 面板一致（24/24）。
 *
 * 前端已下线 "Peach PQF"（原 Other Quotes 分组）和 "Fluid"，新增 "Woofi"。
 */
const BSC_ROUTES = [
  'Uniswap V2',
  'Uniswap V3',
  'Uniswap V4',
  'PancakeSwap Infinity CL',
  'PancakeSwap V1',
  'PancakeSwap V2',
  'PancakeSwap V3',
  'PancakeSwap Stable',
  'PancakeSwap Infinity LBAMM',
  'Thena V3',
  'Thena Fusion',
  'SushiSwap V2',
  'SushiSwap V3',
  'DODO',
  'Nomiswap Stable',
  'BiSwap',
  'ApeSwap',
  'BabySwap',
  'SquadSwap V2',
  'SquadSwap V3',
  'Wombat',
  'BakerySwap',
  'Woofi',
  'BabyDogeSwap',
] as const;

// ── ARC Mainnet ─────────────────────────────────────────────────────────────

/**
 * ARC Mainnet 的 22 条流动性来源，以线上 https://www.peach.ag/arc/swap 为准。
 * 名称按 UI 文案填写，分组子项由 peach 侧的 _expandSourceGroups() 展开。
 */
const ARC_ROUTES = [
  // "Launchpad" 分组子项（折叠态，由 _expandSourceGroups 展开）
  'Peach Launchpad',          // LAUNCHPAD            — "Launchpad" 分组
  // "Other Quotes" 分组子项
  'Peach PQF',                // PQF
  // 顶层行，顺序与 UI 一致
  'Uniswap V2',               // UNISWAPV2
  'Uniswap V3',               // UNISWAPV3
  'Uniswap V4',               // UNISWAPV4
  'PancakeSwap Infinity CL',  // PANCAKE_INFINITY_CL
  'SushiSwap V2',             // SUSHISWAPV2
  'SushiSwap V3',             // SUSHISWAPV3
  'Aero Lite',                // AEROLITE
  'Aero Slipstream',          // AEROSLIPSTREAM
  '1inch Aqua',               // ONEINCH_AQUA
  'CircleWarp',               // WARPV2
  'AchSwap V2',               // ACHSWAPV2
  'AchSwap V3',               // ACHSWAPV3
  'Archery',                  // ARCHERYV3            — UI 上没有 "V3" 后缀
  'JpegWorld V2',             // JPEGWORLDV2
  'Synthra V3',               // SYNTHRAV3
  'Topaz',                    // TOPAZCL              — UI 上没有 "CL" 后缀
  'UnitFlow V2.5',            // UNITFLOWV2.5
  'UnitFlow V3',              // UNITFLOWV3
  'Arcade V3',                // ARCADEV3
  'DropSwap V2',              // DROPSWAPV2
] as const;

// ── ARC Mainnet token 地址 ───────────────────────────────────────────────────
// USDC 既是原生币也有 ERC-20 precompile 视图（见 nativeAliases 说明）。
export const ARC_TOKENS = {
  USDC:   '0x3600000000000000000000000000000000000000',
  EURC:   '0xbef5f6d51cb62b58e6a8f77868681825c6fe21c1',
  cirBTC: '0x171a4217b86a807a64eb94757db6849fb4bdbaa0',
} as const;

// ── BSC token 地址 ──────────────────────────────────────────────────────────
export const BSC_TOKENS = {
  BNB:  NATIVE_PLACEHOLDER,
  USDT: '0x55d398326f99059fF775485246999027B3197955',
  USDC: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
} as const;

/** 每个支付币种约 $0.1 的数量（2026-12-28 链上价格），与 dashboard 侧保持一致 */
const BSC_PAY_AMOUNTS: Record<string, string> = {
  [NATIVE_PLACEHOLDER]: '0.00022',                        // BNB
  '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c': '0.00022',   // WBNB
  '0x2170ed0880ac9a755fd29b2688956bd959f933f8': '0.000064',  // ETH
  '0x7130d2a12b9bcbfae4f2634d864a1ee1ce3ead9c': '0.0000021', // BTCB
  '0x55d398326f99059ff775485246999027b3197955': '0.1',       // USDT
  '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d': '0.1',       // USDC
  '0x8d0d000ee44948fc98c9b98a4fa4921476f08b0d': '0.1',       // USD1
  '0xce24439f2d9c6a2289f741120fe202248b666666': '0.1',       // U
  '0xe9e7cea3dedca5984780bafc599bd69add087d56': '0.1',       // BUSD
  '0xc5f0f7b66764f6ec8c8dff7ba683102295e16409': '0.1',       // FDUSD
  '0x000ae314e2a2172a039b26378814c252734f556a': '0.25',      // ASTER
  '0xb86abcb37c3a4b64f74f59301aff131a1becc787': '92',        // ZIL
  '0x2d2567dec25c9795117228adc7fd58116d2e310c': '6.7',       // SQUAD
  '0xbb73bb2505ac4643d5c0a99c2a1f34b3dfd09d11': '0.076',     // MGC
  '0xec69f1351b66902cd5e79f0924a5ad049f682540': '0.15',      // VFX
};

/** ARC 每个支付币种约 $0.1 的数量（2026-12-30 链上报价），与 dashboard 侧保持一致 */
const ARC_PAY_AMOUNTS: Record<string, string> = {
  '0x3600000000000000000000000000000000000000': '0.1', // USDC
  '0xbef5f6d51cb62b58e6a8f77868681825c6fe21c1': '0.094', // EURC
  '0x171a4217b86a807a64eb94757db6849fb4bdbaa0': '0.00000205', // cirBTC
  '0x128cc466b61f542da60c70e3aa11c10e19b84edb': '0.000063', // WETH
  '0xd02d2b38d9ccf08044f0a493350a2339fe8d708b': '0.000061', // WETH_D02D
  '0x8b838fd5196bbdf4df482d56ac69f8b2e72f3a6f': '2740', // ARCADE
  '0x9c0e3165b44aa9b5d3569a8f31ce754fcb98f2b8': '42', // DROP
  '0x0096978165b10ce148cd441e9e2afcaa0ec479ad': '39600', // CHEEKS
  '0x006c9fe8a161dd676238dad44fb5672c45ed83ae': '35600', // SNIFFS
  '0x41358defd0dedc90528b3f1835715e907b686e6a': '605', // DUKE
  '0xadb2b630110bdf2d425570e38bb7a76306f7bbbb': '43200', // Big
  '0x8b8b3f5ee2dddd6ef1850d97a267bc4848f6bd63': '34800', // POUNCH
  '0x384c60f98ecd4c26345499345c03d677e40f115e': '9650', // WARP
  [NATIVE_PLACEHOLDER]: '0.1',
};

// ── 链表 ────────────────────────────────────────────────────────────────────

/**
 * 备用 BSC 公共节点：主节点限流/不可用时依次回退。
 *
 * 被移除的节点及原因（2026-09 本机实测）：
 *   - bsc.publicnode.com：把 eth_getTransactionReceipt 当 archive 请求拒掉（403）
 *   - bsc-dataseed.binance.org 等：本机 curl 直接超时
 */
const BSC_RPC_URLS = [
  'https://bsc-dataseed.bnbchain.org',
  'https://bsc.meowrpc.com',
  'https://1rpc.io/bnb',
  'https://bsc.drpc.org',
];

export const PEACH_CHAINS: Record<string, PeachChainConfig> = {
  bsc: {
    key: 'bsc',
    label: 'BNB Smart Chain',
    chainId: 56,
    urlPrefix: '/bsc',
    rpcUrls: BSC_RPC_URLS,
    nativeSymbol: 'BNB',
    // BSC 的 WBNB 是独立 ERC-20，需要显式 wrap，不与原生币共享余额
    nativeAliases: [NATIVE_PLACEHOLDER],
    routes: BSC_ROUTES,
    defaultRoute: 'Uniswap V3',
    defaultPay:     { label: 'BNB',  address: BSC_TOKENS.BNB },
    defaultReceive: { label: 'USDT', address: BSC_TOKENS.USDT },
    payAmountByToken: BSC_PAY_AMOUNTS,
  },

  'arc-mainnet': {
    key: 'arc-mainnet',
    label: 'ARC Mainnet',
    chainId: 5042,
    // /arc-mainnet/swap 会 308 跳到 /arc/swap，直接用最终路径避免一次重定向
    urlPrefix: '/arc',
    rpcUrls: ['https://arc-rpc.publicnode.com'],
    nativeSymbol: 'USDC',
    // 原生币就是 USDC：0x3600… 是它的 ERC-20 precompile 视图，同一份余额
    nativeAliases: [NATIVE_PLACEHOLDER, ARC_TOKENS.USDC],
    routes: ARC_ROUTES,
    defaultRoute: 'Uniswap V3',
    // 默认用 USDC→EURC：旧版 16 条路由里有 9 条能报价，
    // 而 USDC→cirBTC 只有极少数路由有流动性（逐条模式几乎全军覆没）。
    defaultPay:     { label: 'USDC', address: ARC_TOKENS.USDC },
    defaultReceive: { label: 'EURC', address: ARC_TOKENS.EURC },
    payAmountByToken: ARC_PAY_AMOUNTS,
  },
};

/** 默认链：不传 PEACH_CHAIN 且 E2E_CHAIN_ID 无法反查时使用 */
export const DEFAULT_CHAIN_KEY = 'bsc';

/**
 * 解析当前链配置。
 *
 * 优先级：显式 key（Dashboard 传的 PEACH_CHAIN）> chainId 反查 > 默认 BSC。
 * 未登记的 chainId 会回退默认链并告警，而不是静默跑错链。
 */
export function resolveChain(
  chainKey?: string,
  chainId?: number,
): PeachChainConfig {
  if (chainKey) {
    const byKey = PEACH_CHAINS[chainKey];
    if (byKey) return byKey;
    console.warn(`[chains] 未知的 PEACH_CHAIN="${chainKey}"，将改用 chainId / 默认链`);
  }

  if (chainId !== undefined) {
    const byId = Object.values(PEACH_CHAINS).find((c) => c.chainId === chainId);
    if (byId) return byId;
    console.warn(
      `[chains] chainId ${chainId} 没有登记，回退到 ${DEFAULT_CHAIN_KEY}。` +
      '请在 src/config/chains.ts 的 PEACH_CHAINS 里补充。',
    );
  }

  return PEACH_CHAINS[DEFAULT_CHAIN_KEY];
}

/**
 * 判断某个地址在当前链上是否与原生币共享余额。
 *
 * 用途有两处，都不能漏：
 *   1. 余额断言：gas 从这份余额里扣，收款方是它时净变化可能为负，跳过「增加」断言
 *   2. 币对合法性：ARC 上 0xeeee… 与 0x3600… 是同一资产，不能组成币对
 */
export function isNativeAsset(chain: PeachChainConfig, address: string): boolean {
  const a = address.toLowerCase();
  return chain.nativeAliases.some((alias) => alias.toLowerCase() === a);
}

/**
 * 取某个支付币种该用的 swap 金额。
 *
 * @param payAddress 作为 You Pay 的代币地址
 * @param fallback   没有按币种配置时的默认金额
 */
export function payAmountFor(
  chain: PeachChainConfig,
  payAddress: string,
  fallback: string,
): string {
  return chain.payAmountByToken?.[payAddress.toLowerCase()] ?? fallback;
}
