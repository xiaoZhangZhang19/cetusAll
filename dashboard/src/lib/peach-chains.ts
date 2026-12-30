/**
 * Peach 多链配置（Dashboard 侧副本）。
 *
 * ⚠️ peach/src/config/chains.ts 是运行时的事实源。
 *    改路由名、默认币对或预设币对时两边必须同步，否则 Dashboard 勾选的
 *    路由名会与测试进程里的不一致。
 */

export interface PeachChainToken {
  label: string;
  address: string;
}

export interface PeachPairPreset {
  labelA: string;
  addressA: string;
  labelB: string;
  addressB: string;
  /** A→B 方向的支付金额（留空则用全局 Swap 金额） */
  amountA?: string;
  /** B→A 方向的支付金额 */
  amountB?: string;
}

export interface PeachChainMeta {
  key: string;
  label: string;
  chainId: number;
  urlPrefix: string;
  nativeSymbol: string;
  /** 与原生币共享余额的地址（小写比对）。见 peach 侧 nativeAliases 说明 */
  nativeAliases: string[];
  routes: readonly string[];
  defaultPay: PeachChainToken;
  defaultReceive: PeachChainToken;
  /**
   * 按「支付币种」覆盖 swap 金额，key 是代币地址（小写）。
   *
   * 高单价币用统一的 0.001 金额过大：cirBTC ≈ $82,000/枚 → 单笔 $82。
   * 与 peach/src/config/chains.ts 的 payAmountByToken 保持一致。
   */
  payAmountByToken?: Record<string, string>;
  /** 多币种模式的候选池 */
  coins: PeachChainToken[];
  /** 多交易对模式的预设币对 */
  pairs: PeachPairPreset[];
  /** 按路由配置模式的默认币对，key 是路由名 */
  routePairs?: Record<string, Array<PeachPairPreset & { enabled: boolean; bothDirections: boolean }>>;
  /** 默认规则变更时递增，让浏览器里保存的旧规则失效 */
  routeSpecsVersion?: number;
}

export const NATIVE_PLACEHOLDER = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';

// ── BNB Smart Chain ─────────────────────────────────────────────────────────

/** BSC token 地址 */
export const BSC_TOKENS = {
  BNB:   NATIVE_PLACEHOLDER,
  WBNB:  '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
  USDT:  '0x55d398326f99059fF775485246999027B3197955',
  USDC:  '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
  USD1:  '0x8d0D000Ee44948FC98c9B98A4FA4921476f08B0d',
  U:     '0xcE24439F2D9C6a2289F741120FE202248B666666',
  ASTER: '0x000Ae314E2A2172a039B26378814C252734f556A',
  BUSD:  '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
  ETH:   '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
  BTCB:  '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c',
  FDUSD: '0xc5f0f7b66764F6ec8C8Dff7BA683102295E16409',
  ZIL:   '0xb86AbCb37C3A4B64f74f59301AFF131a1BEcC787',
  SQUAD: '0x2d2567DeC25c9795117228aDC7FD58116D2E310C',
  MGC:   '0xbb73BB2505AC4643d5C0a99c2A1F34B3DfD09D11',
  VFX:   '0xEC69F1351b66902Cd5E79f0924A5Ad049F682540',
} as const;

type BscSymbol = keyof typeof BSC_TOKENS;

/** BSC 预设币对。每组依次执行 A→B、B→A */
const BSC_PAIR_SYMBOLS: Array<[BscSymbol, BscSymbol]> = [
  ['USD1', 'U'],
  ['USDT', 'USD1'],
  ['USDC', 'USD1'],
  ['ASTER', 'USD1'],
  ['U', 'BNB'],
  ['USDT', 'U'],
  ['USD1', 'BNB'],
  ['USDC', 'U'],
  ['USDT', 'BNB'],
  ['USDC', 'WBNB'],
  ['USDC', 'BNB'],
  ['USDT', 'USDC'],
];

/** BSC 的 24 条流动性来源，顺序与前端 Liquidity Sources 面板一致（24/24）。 */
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

/** 每个支付币种约 $0.1 的数量，按 2026-12-28 链上价格折算 */
const BSC_PAY_AMOUNTS: Record<string, string> = Object.fromEntries(
  ([
    ['BNB', '0.00022'], ['WBNB', '0.00022'], ['ETH', '0.000064'], ['BTCB', '0.0000021'],
    ['USDT', '0.1'], ['USDC', '0.1'], ['USD1', '0.1'], ['U', '0.1'],
    ['BUSD', '0.1'], ['FDUSD', '0.1'], ['ASTER', '0.25'], ['ZIL', '92'],
    ['SQUAD', '6.7'], ['MGC', '0.076'], ['VFX', '0.15'],
  ] as const).map(([symbol, amount]) => [BSC_TOKENS[symbol].toLowerCase(), amount]),
);

type RoutePairSpec<S> = [S, S, options?: { enabled?: boolean; bothDirections?: boolean }];
type BscRoutePair = RoutePairSpec<BscSymbol>;

const USDT_BNB: BscRoutePair = ['USDT', 'BNB'];
const USDT_USDC: BscRoutePair = ['USDT', 'USDC'];

/** 每条路由的验证币对名单；enabled=false 的组默认不勾选 */
const BSC_ROUTE_PAIRS: Record<(typeof BSC_ROUTES)[number], BscRoutePair[]> = {
  'Uniswap V2': [USDT_BNB, ['BNB', 'MGC']],
  'Uniswap V3': [USDT_BNB, ['FDUSD', 'BUSD']],
  'Uniswap V4': [USDT_USDC, USDT_BNB],
  'PancakeSwap Infinity CL': [['ETH', 'USDT'], USDT_BNB],
  'PancakeSwap V1': [['ETH', 'BNB'], USDT_BNB],
  'PancakeSwap V2': [USDT_BNB, ['USDT', 'ZIL']],
  'PancakeSwap V3': [USDT_BNB, ['USDT', 'VFX']],
  'PancakeSwap Stable': [USDT_USDC, ['USDT', 'BUSD']],
  'PancakeSwap Infinity LBAMM': [USDT_USDC, USDT_BNB, ['BTCB', 'BNB']],
  'Thena V3': [USDT_USDC, USDT_BNB],
  'Thena Fusion': [['ETH', 'USDC'], USDT_BNB, ['USDT', 'FDUSD', { enabled: false }]],
  'SushiSwap V2': [USDT_BNB, ['USDC', 'BNB']],
  'SushiSwap V3': [USDT_USDC, USDT_BNB],
  'DODO': [USDT_USDC, USDT_BNB],
  'Nomiswap Stable': [USDT_USDC, ['USDC', 'BUSD']],
  'BiSwap': [['ETH', 'BTCB'], USDT_BNB],
  'ApeSwap': [USDT_BNB, ['BNB', 'BUSD']],
  'BabySwap': [USDT_USDC, USDT_BNB],
  'SquadSwap V2': [USDT_BNB, ['BTCB', 'BNB'], ['SQUAD', 'BNB']],
  'SquadSwap V3': [USDT_BNB, ['BTCB', 'BNB']],
  'Wombat': [USDT_USDC, USDT_BNB],
  'BakerySwap': [USDT_BNB, ['BNB', 'BUSD']],
  'Woofi': [['USDT', 'BTCB'], USDT_BNB],
  'BabyDogeSwap': [USDT_USDC, USDT_BNB],
};

// ── ARC Mainnet ─────────────────────────────────────────────────────────────

/**
 * ARC token 地址。
 *
 * ⚠️ USDC 既是原生币也有 ERC-20 precompile 视图（0x3600…）——
 *    它和 0xeeee… 读的是同一份余额，不能互相组成币对。
 */
export const ARC_TOKENS = {
  USDC:   '0x3600000000000000000000000000000000000000',
  EURC:   '0xbef5f6d51cb62b58e6a8f77868681825c6fe21c1',
  cirBTC: '0x171a4217b86a807a64eb94757db6849fb4bdbaa0',
  WETH:      '0x128cC466B61f542da60c70e3aA11c10e19B84EDB',
  WETH_D02D: '0xd02d2b38d9ccf08044f0a493350a2339fe8d708b',
  ARCADE:    '0x8b838fd5196bbdf4df482d56ac69f8b2e72f3a6f',
  DROP:      '0x9c0e3165b44aa9b5d3569a8f31ce754fcb98f2b8',
  CHEEKS:    '0x0096978165b10ce148cd441e9e2afcaa0ec479ad',
  SNIFFS:    '0x006c9fe8a161dd676238dad44fb5672c45ed83ae',
  DUKE:      '0x41358defd0dedc90528b3f1835715e907b686e6a',
  Big:       '0xadb2b630110bdf2d425570e38bb7a76306f7bbbb',
  POUNCH:    '0x8b8b3f5ee2dddd6ef1850d97a267bc4848f6bd63',
  WARP:      '0x384c60f98ecd4c26345499345c03d677e40f115e',
} as const;

type ArcSymbol = keyof typeof ARC_TOKENS;

/**
 * ARC 预设币对。原生币=USDC，所以不设 USDC/原生币这种自换自的组合。
 *
 * 按流动性排序（实测 0.001 金额、逐条路由）：
 *   USDC/EURC   旧测 16 条里有 9 条可报价 ← 最佳，放首位
 *   USDC/cirBTC 流动性稀薄，仅少数路由可报价
 *   EURC/cirBTC 同上
 * 逐条路由模式下建议只选 USDC/EURC；组合模式三组都能出价。
 */
const ARC_PAIR_SYMBOLS: Array<[ArcSymbol, ArcSymbol]> = [
  ['USDC', 'EURC'],
  ['USDC', 'cirBTC'],
  ['EURC', 'cirBTC'],
];

/** ARC 每个支付币种约 $0.1 的数量，按 2026-12-30 链上报价折算 */
const ARC_PAY_AMOUNTS: Record<string, string> = Object.fromEntries(
  ([
    ['USDC', '0.1'],
    ['EURC', '0.094'],
    ['cirBTC', '0.00000205'],
    ['WETH', '0.000063'],
    ['WETH_D02D', '0.000061'],
    ['ARCADE', '2740'],
    ['DROP', '42'],
    ['CHEEKS', '39600'],
    ['SNIFFS', '35600'],
    ['DUKE', '605'],
    ['Big', '43200'],
    ['POUNCH', '34800'],
    ['WARP', '9650'],
  ] as const).map(([symbol, amount]) => [ARC_TOKENS[symbol].toLowerCase(), amount]),
);

/**
 * ARC Mainnet 的 22 条流动性来源，以线上 https://www.peach.ag/arc/swap 为准。
 * 名称按 UI 文案填写，分组子项由 peach 侧的 _expandSourceGroups() 展开。
 */
const ARC_ROUTES = [
  // "Launchpad" 分组子项（折叠态）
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

/**
 * ARC 每条路由的验证币对，来自 Peach Manager 的 Provider 固定检查清单（v211）。
 * 文档只列了单向的路由这里默认双向；实测反向或正向无法按 $0.1 报价的见 bothDirections。
 */
const ARC_ROUTE_PAIRS: Record<(typeof ARC_ROUTES)[number], RoutePairSpec<ArcSymbol>[]> = {
  'Peach Launchpad': [['USDC', 'CHEEKS'], ['USDC', 'SNIFFS', { bothDirections: false }]],
  'Peach PQF': [['USDC', 'cirBTC']],
  'Uniswap V2': [['USDC', 'Big']],
  'Uniswap V3': [['USDC', 'WETH_D02D'], ['USDC', 'cirBTC'], ['USDC', 'EURC']],
  'Uniswap V4': [['USDC', 'DUKE'], ['USDC', 'cirBTC'], ['USDC', 'EURC']],
  'PancakeSwap Infinity CL': [['USDC', 'EURC']],
  'SushiSwap V2': [['USDC', 'DROP']],
  'SushiSwap V3': [['USDC', 'WETH']],
  'Aero Lite': [['USDC', 'EURC']],
  'Aero Slipstream': [['USDC', 'EURC']],
  '1inch Aqua': [['USDC', 'WETH', { bothDirections: false }]],
  'CircleWarp': [['USDC', 'WARP']],
  'AchSwap V2': [['USDC', 'EURC']],
  'AchSwap V3': [['USDC', 'EURC']],
  'Archery': [['USDC', 'EURC']],
  'JpegWorld V2': [['USDC', 'EURC', { bothDirections: false }]],
  'Synthra V3': [['USDC', 'POUNCH']],
  'Topaz': [['USDC', 'EURC']],
  'UnitFlow V2.5': [['USDC', 'EURC']],
  'UnitFlow V3': [['USDC', 'EURC']],
  'Arcade V3': [['USDC', 'ARCADE']],
  'DropSwap V2': [['USDC', 'DROP']],
};

// ── 链表 ────────────────────────────────────────────────────────────────────

/**
 * 展开预设币对，并按「支付币种」填入该方向的金额。
 *
 * 每个方向付的是不同的币：A→B 付 A，B→A 付 B。所以 cirBTC 只在它作为
 * 支付方的那个方向用 0.000001，反方向仍用正常金额。
 */
function toPairs<T extends string>(
  symbols: Array<[T, T]>,
  tokens: Record<T, string>,
  amountByToken: Record<string, string> = {},
): PeachPairPreset[] {
  const amt = (addr: string) => amountByToken[addr.toLowerCase()];
  return symbols.map(([a, b]) => ({
    labelA: a, addressA: tokens[a], amountA: amt(tokens[a]),
    labelB: b, addressB: tokens[b], amountB: amt(tokens[b]),
  }));
}

function toRoutePairs<T extends string>(
  table: Record<string, RoutePairSpec<T>[]>,
  tokens: Record<T, string>,
  amounts: Record<string, string>,
) {
  return Object.fromEntries(Object.entries(table).map(([route, list]) => [
    route,
    list.map(([a, b, options]) => ({
      ...toPairs([[a, b]], tokens, amounts)[0],
      enabled: options?.enabled ?? true,
      bothDirections: options?.bothDirections ?? true,
    })),
  ]));
}

export const PEACH_CHAIN_LIST: PeachChainMeta[] = [
  {
    key: 'bsc',
    label: 'BNB Smart Chain',
    chainId: 56,
    urlPrefix: '/bsc',
    nativeSymbol: 'BNB',
    // BSC 的 WBNB 是独立 ERC-20，需要显式 wrap，不与原生币共享余额
    nativeAliases: [NATIVE_PLACEHOLDER],
    routes: BSC_ROUTES,
    defaultPay:     { label: 'BNB',  address: BSC_TOKENS.BNB },
    defaultReceive: { label: 'USDT', address: BSC_TOKENS.USDT },
    coins: [
      { label: 'BNB',  address: BSC_TOKENS.BNB },
      { label: 'USDT', address: BSC_TOKENS.USDT },
      { label: 'USDC', address: BSC_TOKENS.USDC },
    ],
    payAmountByToken: BSC_PAY_AMOUNTS,
    pairs: toPairs(BSC_PAIR_SYMBOLS, BSC_TOKENS, BSC_PAY_AMOUNTS),
    routePairs: toRoutePairs(BSC_ROUTE_PAIRS, BSC_TOKENS, BSC_PAY_AMOUNTS),
    routeSpecsVersion: 3,
  },
  {
    key: 'arc-mainnet',
    label: 'ARC Mainnet',
    chainId: 5042,
    // /arc-mainnet/swap 会 308 跳到 /arc/swap
    urlPrefix: '/arc',
    nativeSymbol: 'USDC',
    nativeAliases: [NATIVE_PLACEHOLDER, ARC_TOKENS.USDC],
    routes: ARC_ROUTES,
    // 默认 USDC→EURC：旧测 16 条路由里有 9 条能报价，cirBTC 的流动性稀薄得多
    defaultPay:     { label: 'USDC', address: ARC_TOKENS.USDC },
    defaultReceive: { label: 'EURC', address: ARC_TOKENS.EURC },
    coins: [
      { label: 'USDC',   address: ARC_TOKENS.USDC },
      { label: 'EURC',   address: ARC_TOKENS.EURC },
      { label: 'cirBTC', address: ARC_TOKENS.cirBTC },
    ],
    payAmountByToken: ARC_PAY_AMOUNTS,
    pairs: toPairs(ARC_PAIR_SYMBOLS, ARC_TOKENS, ARC_PAY_AMOUNTS),
    routePairs: toRoutePairs(ARC_ROUTE_PAIRS, ARC_TOKENS, ARC_PAY_AMOUNTS),
    routeSpecsVersion: 2,
  },
];

// ── 按路由配置币对（模式 R）────────────────────────────────────────────────

/** 一条路由规则里的单组币对 */
export interface RouteSpecPair {
  id: string;
  labelA: string;
  addressA: string;
  labelB: string;
  addressB: string;
  /** A→B 方向金额；留空则按币种自动解析 */
  amountA?: string;
  /** B→A 方向金额 */
  amountB?: string;
  /** 关掉则只跑 A→B，不跑回程（某些池子只有单边流动性） */
  bothDirections: boolean;
  /** 取消勾选则本轮不跑这组 */
  enabled: boolean;
}

/** 一条路由的完整规则 */
export interface RouteSpec {
  route: string;
  enabled: boolean;
  pairs: RouteSpecPair[];
}

/** 币对下拉的全部选项：通用预设 + 路由名单里额外出现的币对 */
export function routePairOptions(chain: PeachChainMeta): PeachPairPreset[] {
  const byKey = new Map<string, PeachPairPreset>();
  for (const p of [...Object.values(chain.routePairs ?? {}).flat(), ...chain.pairs]) {
    byKey.set(`${p.addressA}|${p.addressB}`, p);
  }
  return [...byKey.values()];
}

/** 初始的按路由规则：有验证名单的路由用名单，否则预填该链首选币对 */
export function defaultRouteSpecs(chain: PeachChainMeta): RouteSpec[] {
  const fallback = chain.pairs.slice(0, 1).map((p) => ({ ...p, enabled: true, bothDirections: true }));
  return chain.routes.map((route) => ({
    route,
    enabled: true,
    pairs: (chain.routePairs?.[route] ?? fallback).map((first, i) => ({
      id: `${route}-${i}`,
      labelA: first.labelA, addressA: first.addressA,
      labelB: first.labelB, addressB: first.addressB,
      amountA: first.amountA, amountB: first.amountB,
      bothDirections: first.bothDirections,
      enabled: first.enabled,
    })),
  }));
}

/**
 * 把 UI 规则转成 runner 的 SWAP_ROUTE_SPECS 载荷。
 * 过滤掉未勾选的路由与币对，并剔除空规则（选中了路由却没有币对等于空跑）。
 */
export function routeSpecsToPayload(specs: RouteSpec[]) {
  return specs
    .filter((s) => s.enabled)
    .map((s) => ({
      route: s.route,
      pairs: s.pairs
        .filter((p) => p.enabled && p.addressA.trim() && p.addressB.trim())
        .map((p) => ({
          labelA: p.labelA, addressA: p.addressA.trim(),
          labelB: p.labelB, addressB: p.addressB.trim(),
          // 留空表示交给 runner 按币种解析，不要传空字符串
          amountA: p.amountA?.trim() || undefined,
          amountB: p.amountB?.trim() || undefined,
          bothDirections: p.bothDirections,
        })),
    }))
    .filter((s) => s.pairs.length > 0);
}

/** 统计一份规则实际会产生多少次 swap（用于预估耗时） */
export function countRouteSpecSwaps(specs: RouteSpec[]): number {
  return routeSpecsToPayload(specs).reduce(
    (n, s) => n + s.pairs.reduce((m, p) => m + (p.bothDirections ? 2 : 1), 0),
    0,
  );
}

/** 取某支付币种该用的金额，没有按币种配置时返回 `fallback`。 */
export function payAmountFor(
  chain: PeachChainMeta,
  payAddress: string,
  fallback: string,
): string {
  return chain.payAmountByToken?.[payAddress.toLowerCase()] ?? fallback;
}

export const DEFAULT_PEACH_CHAIN_KEY = 'bsc';

export function getPeachChain(key: string): PeachChainMeta {
  return (
    PEACH_CHAIN_LIST.find((c) => c.key === key) ??
    PEACH_CHAIN_LIST.find((c) => c.key === DEFAULT_PEACH_CHAIN_KEY)!
  );
}

/** 某地址在该链上是否与原生币共享余额 */
export function isNativeAsset(chain: PeachChainMeta, address: string): boolean {
  const a = address.toLowerCase();
  return chain.nativeAliases.some((alias) => alias.toLowerCase() === a);
}

/** 两个地址在该链上是否是同一资产（不能组成币对） */
export function isSameAsset(
  chain: PeachChainMeta,
  a: string,
  b: string,
): boolean {
  if (a.toLowerCase() === b.toLowerCase()) return true;
  return isNativeAsset(chain, a) && isNativeAsset(chain, b);
}
