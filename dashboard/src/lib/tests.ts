import { getPeachChain } from './peach-chains';

export interface TestCase {
  id: string;
  name: string;
  description: string;
  /** 运行前账户需要满足的条件 */
  precondition?: string;
  script: string;       // npm script name in QA project
  priority: 'P0' | 'P1' | 'P2';
  tags: string[];
  estimatedSeconds: number;
}

export interface TestGroup {
  id: string;
  name: string;
  icon: string;
  color: string;       // Tailwind bg color class
  borderColor: string; // Tailwind border color class
  tests: TestCase[];
}

export const TEST_GROUPS: TestGroup[] = [
  {
    id: 'swap',
    name: 'Swap 兑换',
    icon: '🔄',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'swap', name: '正常兑换', description: '验证 SUI→USDC 兑换的报价、签名与链上成交，校验双边余额变化。', precondition: '账户持有价值 > 0.1 USD 的 SUI', script: 'test:e2e:swap', priority: 'P0', tags: ['swap', 'mainnet'], estimatedSeconds: 90 },
      { id: 'swap-route', name: '路由验证', description: '验证 Auto Router 的路由计算结果与路径展示。', precondition: '仅需连接钱包，无需资产', script: 'test:e2e:swap:route', priority: 'P1', tags: ['swap', 'router'], estimatedSeconds: 45 },
      { id: 'swap-balance', name: '余额不足', description: '验证支付金额超出余额时的拦截提示与按钮状态，不发送交易。', precondition: '账户 SUI 余额大于 0', script: 'test:e2e:swap:balance', priority: 'P0', tags: ['swap', 'negative'], estimatedSeconds: 20 },
      { id: 'swap-precision', name: '精度测试', description: '验证不同精度代币之间的数量换算与成交结果。', precondition: '账户持有价值 > 0.1 USD 的 USDC，以及少量 SUI 作为 Gas', script: 'test:e2e:swap:precision', priority: 'P1', tags: ['swap', 'precision'], estimatedSeconds: 50 },
      { id: 'swap-impact', name: '高价格冲击', description: '验证大额交易触发的高价格冲击风险提示。', precondition: '仅需连接钱包，无需资产', script: 'test:e2e:swap:impact', priority: 'P1', tags: ['swap', 'impact'], estimatedSeconds: 50 },
      { id: 'swap-dust', name: '尘埃金额', description: '验证低于最小可成交金额的兑换请求被拦截。', precondition: '仅需连接钱包，无需资产', script: 'test:e2e:swap:dust', priority: 'P2', tags: ['swap', 'edge'], estimatedSeconds: 30 },
      { id: 'swap-degradation', name: '路由降级', description: '模拟路由接口异常，验证降级报价与页面容错。', precondition: '账户持有价值 > 0.1 USD 的 SUI', script: 'test:e2e:swap:degradation', priority: 'P1', tags: ['swap', 'router'], estimatedSeconds: 60 },
      { id: 'swap-slippage-warning', name: 'Slippage 警告', description: '验证高滑点设置下的风险提示。', precondition: '仅需连接钱包，无需资产', script: 'test:e2e:swap:slippage:warning', priority: 'P1', tags: ['swap', 'slippage'], estimatedSeconds: 30 },
      { id: 'swap-slippage-0.01', name: '0.01% Slippage', description: '验证 0.01% 最小滑点下的成交保护；交易可能回滚并消耗 Gas。', precondition: '账户持有价值 > 0.1 USD 的 SUI', script: 'test:e2e:swap:slippage:0.01', priority: 'P2', tags: ['swap', 'slippage'], estimatedSeconds: 50 },
      { id: 'swap-rejection', name: '拒绝交易', description: '验证钱包拒绝签名后页面状态正确回滚。', precondition: '账户持有价值 > 0.1 USD 的 SUI（拒签不扣款）', script: 'test:e2e:swap:rejection', priority: 'P1', tags: ['swap', 'negative'], estimatedSeconds: 45 },
      { id: 'merge-swap', name: 'Merge Swap', description: '验证两种代币合并兑换为目标代币的流程与成交结果。', precondition: '账户同时持有价值 > 0.1 USD 的 SUI 与 USDC', script: 'test:e2e:merge-swap', priority: 'P1', tags: ['swap', 'merge'], estimatedSeconds: 80 },
    ],
  },
  {
    id: 'limit',
    name: 'Limit Order 限价单',
    icon: '📋',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'limit', name: '下单 (95% 市价)', description: '按市价 95% 创建限价单，校验 Open Orders 记录与余额变化。', precondition: '账户持有价值 > 5 USD 的 SUI', script: 'test:e2e:limit', priority: 'P0', tags: ['limit', 'mainnet'], estimatedSeconds: 60 },
      { id: 'limit-market', name: '市价下单', description: '按当前市价创建限价单，验证订单提交流程。', precondition: '账户持有价值 > 5 USD 的 SUI', script: 'test:e2e:limit:market', priority: 'P0', tags: ['limit'], estimatedSeconds: 55 },
      { id: 'limit-below', name: '低于市价 10%', description: '按市价 90% 创建限价单，验证挂单状态。', precondition: '账户持有价值 > 5 USD 的 SUI', script: 'test:e2e:limit:below', priority: 'P1', tags: ['limit'], estimatedSeconds: 55 },
      { id: 'limit-cancel', name: '取消订单', description: '撤销未成交订单，验证订单状态更新。', precondition: '账户存在未成交的限价单', script: 'test:e2e:limit:cancel', priority: 'P0', tags: ['limit', 'cancel'], estimatedSeconds: 50 },
      { id: 'limit-history', name: 'Order History', description: '连续下单并撤单，校验历史订单的记录字段。', precondition: '账户持有价值 > 15 USD 的 SUI', script: 'test:e2e:limit:history', priority: 'P1', tags: ['limit', 'history'], estimatedSeconds: 180 },
      { id: 'limit-insufficient', name: '余额不足拦截', description: '验证下单金额超出余额时的 Insufficient 拦截。', precondition: '无需资产（账户 SUI 少于 10000）', script: 'test:e2e:limit:insufficient', priority: 'P0', tags: ['limit', 'negative'], estimatedSeconds: 25 },
      { id: 'limit-gas', name: 'Gas 不足拦截', description: '验证余额不足以支付 Gas 时的拦截提示，不发送交易。', precondition: '账户持有少量 SUI', script: 'test:e2e:limit:gas', priority: 'P1', tags: ['limit', 'negative'], estimatedSeconds: 30 },
      { id: 'limit-dust', name: '微额限价单', description: '验证极小金额下单的拦截与最小额提示。', precondition: '无需资产', script: 'test:e2e:limit:dust', priority: 'P2', tags: ['limit', 'edge'], estimatedSeconds: 25 },
      { id: 'limit-tiny', name: '极小价格挂单', description: '验证极小价格的精度处理与按钮状态。', precondition: '账户持有价值 > 5 USD 的 SUI', script: 'test:e2e:limit:tiny', priority: 'P2', tags: ['limit', 'edge'], estimatedSeconds: 30 },
      { id: 'limit-zero', name: 'Rate=0 拦截', description: '验证价格为 0 时下单按钮禁用。', precondition: '账户持有价值 > 5 USD 的 SUI', script: 'test:e2e:limit:0', priority: 'P1', tags: ['limit', 'negative'], estimatedSeconds: 20 },
      { id: 'limit-connect', name: '未连接钱包', description: '验证未连接钱包时的连接引导状态。', precondition: '无需资产，钱包需支持断开连接', script: 'test:e2e:limit:connect', priority: 'P0', tags: ['limit', 'auth'], estimatedSeconds: 15 },
      { id: 'limit-reject', name: '拒绝签名', description: '拒绝签名后验证订单未被创建。', precondition: '账户持有价值 > 5 USD 的 SUI', script: 'test:e2e:limit:reject', priority: 'P1', tags: ['limit', 'negative'], estimatedSeconds: 45 },
      { id: 'limit-expiry', name: '1分钟到期', description: '设置 1 分钟有效期，验证订单到期自动失效。', precondition: '账户持有价值 > 5 USD 的 SUI', script: 'test:e2e:limit:expiry', priority: 'P1', tags: ['limit', 'expiry'], estimatedSeconds: 180 },
      { id: 'limit-ui', name: 'UI 交互验证', description: '验证初始状态、余额展示、HALF/MAX、代币切换与有效期选项。', precondition: '账户 SUI 或 USDC 余额大于 0', script: 'test:e2e:limit:ui', priority: 'P1', tags: ['limit', 'ui'], estimatedSeconds: 60 },
    ],
  },
  {
    id: 'dca',
    name: 'DCA 定投',
    icon: '📈',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'dca-total', name: 'Total 模式下单', description: '按总金额模式创建定投订单并验证订单生成。', precondition: '账户持有价值 > 6.5 USD 的 SUI', script: 'test:e2e:dca:total', priority: 'P0', tags: ['dca'], estimatedSeconds: 60 },
      { id: 'dca-per-order', name: 'Per Order 模式', description: '按单笔金额模式创建定投订单并验证订单生成。', precondition: '账户持有价值 > 6 USD 的 SUI（单笔最低 3 USD）', script: 'test:e2e:dca:per-order', priority: 'P0', tags: ['dca'], estimatedSeconds: 60 },
      { id: 'dca-close', name: '关闭订单', description: '关闭进行中的定投订单，验证状态更新。', precondition: '账户存在进行中的 SUI→USDC 定投订单', script: 'test:e2e:dca:close', priority: 'P1', tags: ['dca', 'cancel'], estimatedSeconds: 50 },
    ],
  },
  {
    id: 'clmm',
    name: 'CLMM 流动性',
    icon: '💧',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'clmm-open', name: '开仓', description: '在 CLMM 池开设流动性仓位，验证仓位生成。', precondition: '账户同时持有价值 > 0.1 USD 的 SUI 与 USDC', script: 'test:e2e:clmm:open', priority: 'P0', tags: ['clmm'], estimatedSeconds: 90 },
      { id: 'clmm-add', name: '增加流动性', description: '向现有仓位追加双币流动性，验证仓位数量变化。', precondition: '账户存在 SUI-USDC CLMM 仓位，且两种代币均有余额', script: 'test:e2e:clmm:add', priority: 'P1', tags: ['clmm'], estimatedSeconds: 70 },
      { id: 'clmm-create', name: '创建池子', description: '验证 CLMM 建池流程与参数校验，最后拒签不上链。', precondition: '仅需连接钱包，无需资产', script: 'test:e2e:clmm:create', priority: 'P2', tags: ['clmm', 'create'], estimatedSeconds: 100 },
      { id: 'clmm-claim', name: '领取奖励', description: '领取仓位的手续费与激励奖励，验证到账。', precondition: '账户存在 SUI-USDC CLMM 仓位且有待领取奖励', script: 'test:e2e:clmm:claim', priority: 'P1', tags: ['clmm', 'reward'], estimatedSeconds: 60 },
      { id: 'clmm-zap', name: 'Zap In', description: '以单一代币一键建立流动性仓位。', precondition: '账户持有 0.01 SUI 以上', script: 'test:e2e:clmm:zap', priority: 'P1', tags: ['clmm', 'zap'], estimatedSeconds: 80 },
      { id: 'clmm-zap-increase', name: 'Zap 加仓', description: '以单一代币向现有仓位加仓。', precondition: '账户存在 SUI-USDC CLMM 仓位，并持有 0.01 SUI 以上', script: 'test:e2e:clmm:zap:increase', priority: 'P2', tags: ['clmm', 'zap'], estimatedSeconds: 80 },
      { id: 'clmm-zap-out', name: 'Zap Out', description: '移除流动性并兑换为单一代币，仓位将全部关闭。', precondition: '账户存在 SUI-USDC CLMM 仓位', script: 'test:e2e:clmm:zap:out', priority: 'P2', tags: ['clmm', 'zap'], estimatedSeconds: 80 },
      { id: 'clmm-remove', name: '移除流动性', description: '按比例移除仓位流动性，验证代币返还。', precondition: '账户存在 SUI-USDC CLMM 仓位', script: 'test:e2e:clmm:remove', priority: 'P1', tags: ['clmm'], estimatedSeconds: 70 },
      { id: 'clmm-swap', name: 'Swap', description: '通过 CLMM 页面内嵌的 Swap 组件完成兑换。', precondition: '账户持有 0.01 SUI 以上', script: 'test:e2e:clmm:swap', priority: 'P0', tags: ['clmm', 'swap'], estimatedSeconds: 60 },
    ],
  },
  {
    id: 'dlmm',
    name: 'DLMM 流动性',
    icon: '💎',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'dlmm-open', name: '开仓', description: '在 DLMM 池开设流动性仓位，验证仓位生成。', precondition: '账户同时持有价值 > 0.1 USD 的 SUI 与 USDC', script: 'test:e2e:dlmm:open', priority: 'P0', tags: ['dlmm'], estimatedSeconds: 90 },
      { id: 'dlmm-add', name: '增加流动性', description: '向现有仓位追加双币流动性，验证仓位数量变化。', precondition: '账户存在 SUI-USDC DLMM 仓位，且两种代币均有余额', script: 'test:e2e:dlmm:add', priority: 'P1', tags: ['dlmm'], estimatedSeconds: 70 },
      { id: 'dlmm-create', name: '创建池子', description: '验证 DLMM 建池流程与参数校验，最后拒签不上链。', precondition: '仅需连接钱包，无需资产', script: 'test:e2e:dlmm:create', priority: 'P2', tags: ['dlmm', 'create'], estimatedSeconds: 100 },
      { id: 'dlmm-claim', name: '领取奖励', description: '领取仓位的手续费与激励奖励，验证到账。', precondition: '账户存在 SUI-USDC DLMM 仓位且有待领取奖励', script: 'test:e2e:dlmm:claim', priority: 'P1', tags: ['dlmm', 'reward'], estimatedSeconds: 60 },
      { id: 'dlmm-zap', name: 'Zap In', description: '以单一代币一键建立流动性仓位。', precondition: '账户持有 0.01 SUI 以上', script: 'test:e2e:dlmm:zap', priority: 'P1', tags: ['dlmm', 'zap'], estimatedSeconds: 80 },
      { id: 'dlmm-zap-increase', name: 'Zap 加仓', description: '以单一代币向现有仓位加仓。', precondition: '账户存在 SUI-USDC DLMM 仓位，并持有 0.01 SUI 以上', script: 'test:e2e:dlmm:zap:increase', priority: 'P2', tags: ['dlmm', 'zap'], estimatedSeconds: 80 },
      { id: 'dlmm-zap-out', name: 'Zap Out', description: '移除流动性并兑换为单一代币，仓位将全部关闭。', precondition: '账户存在 SUI-USDC DLMM 仓位', script: 'test:e2e:dlmm:zap:out', priority: 'P2', tags: ['dlmm', 'zap'], estimatedSeconds: 80 },
      { id: 'dlmm-remove', name: '移除流动性', description: '按比例移除仓位流动性，验证代币返还。', precondition: '账户存在 SUI-USDC DLMM 仓位', script: 'test:e2e:dlmm:remove', priority: 'P1', tags: ['dlmm'], estimatedSeconds: 70 },
    ],
  },
  {
    id: 'margin',
    name: 'Margin 杠杆',
    icon: '⚡',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'margin-open-long', name: '开多仓', description: '开设杠杆多头仓位，验证仓位建立结果。', precondition: '账户持有价值 > 5 USD 的 SUI 作为抵押', script: 'test:e2e:margin:open:long', priority: 'P0', tags: ['margin', 'long'], estimatedSeconds: 90 },
      { id: 'margin-open-short', name: '开空仓', description: '开设杠杆空头仓位，验证仓位建立结果。', precondition: '账户持有价值 > 5 USD 的 SUI 作为抵押', script: 'test:e2e:margin:open:short', priority: 'P0', tags: ['margin', 'short'], estimatedSeconds: 90 },
      { id: 'margin-close', name: '平仓', description: '平掉现有杠杆仓位，验证仓位关闭。', precondition: '账户存在 SUI/USDC 杠杆仓位', script: 'test:e2e:margin:close', priority: 'P0', tags: ['margin', 'close'], estimatedSeconds: 70 },
    ],
  },
  {
    id: 'farm',
    name: 'Farm 质押',
    icon: '🌾',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'farm-stake', name: 'Stake 质押', description: '将 CLMM 仓位质押至 Farm，验证质押结果。', script: 'test:e2e:farm:stake', priority: 'P0', tags: ['farm', 'stake'], estimatedSeconds: 90 },
      { id: 'farm-unstake', name: 'Unstake 解押', description: '解除 Farm 质押，验证仓位赎回。', script: 'test:e2e:farm:unstake', priority: 'P0', tags: ['farm', 'unstake'], estimatedSeconds: 90 },
      { id: 'farm-claim', name: 'Claim 领奖', description: '领取 haSUI-SUI Farm 的待领取奖励，验证到账。', precondition: '账户在该 Farm 有待领取奖励', script: 'test:e2e:farm:claim', priority: 'P0', tags: ['farm', 'claim'], estimatedSeconds: 60 },
    ],
  },
  {
    id: 'deepbook',
    name: 'DeepBook',
    icon: '📖',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'deepbook-buy', name: '现货买入', description: '提交现货买入订单，验证成交结果。', precondition: '账户持有价值 > 2 USD 的 USDC', script: 'test:e2e:deepbook:spot:buy', priority: 'P0', tags: ['deepbook', 'spot'], estimatedSeconds: 60 },
      { id: 'deepbook-sell', name: '现货卖出', description: '提交现货卖出订单，验证成交结果。', precondition: '账户持有 1 SUI 以上', script: 'test:e2e:deepbook:spot:sell', priority: 'P0', tags: ['deepbook', 'spot'], estimatedSeconds: 60 },
      { id: 'deepbook-insufficient', name: '余额不足', description: '验证余额不足时的下单拦截。', precondition: '仅需连接钱包，无需资产', script: 'test:e2e:deepbook:spot:insufficient', priority: 'P1', tags: ['deepbook', 'negative'], estimatedSeconds: 30 },
      { id: 'deepbook-limit', name: '限价单', description: '提交现货限价单，验证订单生成。', precondition: '账户持有 1 SUI 以上及价值 > 2 USD 的 USDC', script: 'test:e2e:deepbook:limit', priority: 'P1', tags: ['deepbook', 'limit'], estimatedSeconds: 70 },
      { id: 'deepbook-cancel-all', name: '批量取消', description: '批量撤销全部挂单，验证订单清空。', precondition: '账户有 SUI-USDC 挂单，或持有 1 SUI 与 2 USDC 用于自动建单', script: 'test:e2e:deepbook:limit:cancel-all', priority: 'P1', tags: ['deepbook', 'cancel'], estimatedSeconds: 60 },
    ],
  },
  {
    id: 'vault',
    name: 'Vault金库',
    icon: '🏦',
    color: 'bg-slate-800',
    borderColor: 'border-slate-600',
    tests: [
      { id: 'vault-stable-add', name: 'vault稳定-add', description: '向 haSUI-SUI Vault 存入 0.01 haSUI，验证存款交易完成。', precondition: '账户持有 0.01 haSUI 以上及配对所需的 SUI', script: 'test:e2e:vault:stable:add', priority: 'P0', tags: ['vault', 'deposit'], estimatedSeconds: 120 },
      { id: 'vault-stable-zap', name: 'vault稳定-zap in', description: '分别以 haSUI、SUI 单币 Zap In 存入 0.01，验证两笔交易完成。', precondition: '账户持有 0.01 haSUI 与 0.01 SUI 以上', script: 'test:e2e:vault:stable:zap', priority: 'P0', tags: ['vault', 'zap'], estimatedSeconds: 240 },
      { id: 'vault-stable-remove', name: 'vault稳定-remove', description: '从 Vault 提取 0.01 haSUI，验证提款交易完成。', precondition: '账户持有可赎回 0.01 haSUI 以上的 Vault 份额', script: 'test:e2e:vault:stable:remove', priority: 'P0', tags: ['vault', 'withdraw'], estimatedSeconds: 120 },
      { id: 'vault-stable-zap-out', name: 'vault稳定-zap out', description: '分别以 haSUI（HALF）、SUI（MAX）单币 Zap Out 提取，验证两笔交易完成。', precondition: '账户持有可分两次退出的 Vault 份额', script: 'test:e2e:vault:stable:zap-out', priority: 'P0', tags: ['vault', 'zap-out'], estimatedSeconds: 240 },
    ],
  },
];

/**
 * 在 dashboard 中隐藏的分组 id。
 *
 * 只影响展示：cetus 侧的 spec、npm script、catalog.json 全部保留，
 * 仍可通过 API 直接触发，只是首页卡片区与串联执行清单不再列出。
 * 与 catalog.json 的 group 字段同名，两处共用这一份配置。
 */
export const HIDDEN_GROUP_IDS: ReadonlySet<string> = new Set(['deepbook']);

/** 首页实际渲染的分组 */
export const VISIBLE_TEST_GROUPS: TestGroup[] = TEST_GROUPS.filter(
  (g) => !HIDDEN_GROUP_IDS.has(g.id),
);

export function findTestById(id: string): TestCase | undefined {
  for (const group of TEST_GROUPS) {
    const found = group.tests.find((t) => t.id === id);
    if (found) return found;
  }
  return undefined;
}

// ── Cetus Aggregator Routes ────────────────────────────────────────────────

/**
 * Cetus Aggregator 全部 28 条路由（与 cetus/src/config/routes.ts 保持同步）
 *
/**
 * Cetus Aggregator 全部 29 条路由（与 cetus/src/config/routes.ts 保持同步）
 *
 * 分类：
 *   Dex:          18 条（含子路由展开：Cetus 3/3, Kriya 2/2, FlowX 2/2, Magma 2/2, Ferra 2/2）
 *   Other:         7 条（含 Bolt）
 *   Oracle-based:  3 条（Haedal 2/2 + STEAMM OMM）
 *
 * Cetus 子路由实际名称：CLMM / DLMM / Cetus Tide
 * Magma 子路由实际名称：Magma PropAMM / Magma CLMM
 * Ferra 子路由实际名称：Ferra CLMM / Ferra DLMM
 * Haedal(Oracle) 子路由：Haedal HMM / Haedal Prop
 */
export const CETUS_ROUTES = [
  // Dex（含展开后的子路由）
  'CLMM',
  'DLMM',
  'Cetus Tide',
  'DeepBook V3',
  'Kriya V2',
  'Kriya V3',
  'FlowX V2',
  'FlowX V3',
  'Aftermath',
  'Turbos',
  'Bluefin',
  'Obric',
  'Momentum',
  'Magma PropAMM',
  'Magma CLMM',
  'Full Sail',
  'Ferra CLMM',
  'Ferra DLMM',
  // Other
  'Haedal LSD',
  'Volo',
  'Aftermath LSD',
  'Scallop',
  'SpringSui',
  'stSUI',
  'Bolt',
  // Oracle-based
  'Haedal HMM',
  'Haedal Prop',
  'STEAMM OMM',
] as const;

export type CetusRoute = (typeof CETUS_ROUTES)[number];

/** Cetus swap route execution test case */
export const CETUS_SWAP_ROUTE_TEST = {
  id: 'cetus-swap-route-execution',
  name: '多路由兑换',
  priority: 'P0' as const,
  description: '按指定聚合器路由逐条与组合执行兑换，校验余额变化。', precondition: '每条路由需价值 > 0.1 USD 的 SUI',
} as const;

// ── Peach Protocol ────────────────────────────────────────────────────────────

/**
 * Peach 路由现在按链维护，见 lib/peach-chains.ts。
 *
 * PEACH_ROUTES 保留为 BSC 的别名，仅用于兼容未做多链适配的旧引用；
 * 新代码请用 getPeachChain(key).routes。
 */
export { PEACH_CHAIN_LIST, getPeachChain, DEFAULT_PEACH_CHAIN_KEY } from './peach-chains';

export const PEACH_ROUTES: readonly string[] = getPeachChain('bsc').routes;

export type PeachRoute = string;

/** Peach swap test cases — source of truth for case count */
export const PEACH_SWAP_TESTS = [
  { id: 'peach-swap',         name: '多路由兑换',       priority: 'P0' as const, description: '选择指定流动性路由，执行真实链上 Swap 交易并验证余额变化' },
  { id: 'peach-route-change', name: '路由数量变化监测', priority: 'P1' as const, description: '输入多个金额，观察 Auto Router 路由数量是否随金额变化' },
] as const;

/** Peach Limit Order test cases */
export const PEACH_LIMIT_TESTS = [
  {
    id: 'peach-limit',
    name: 'Limit 挂单 P0',
    priority: 'P0' as const,
    description: '以 BNB 数量挂 +5% 限价单，验证 Open Orders 出现并属于本次操作',
  },
  {
    id: 'peach-limit-price-guard',
    name: '不合理价格限制 P0',
    priority: 'P0' as const,
    description: '输入市价 × 94.9% 触发价格保护，验证按钮置灰且显示 "Adjust price to continue"',
  },
  {
    id: 'peach-limit-price-direction',
    name: '价格方向自动判定 P0',
    priority: 'P0' as const,
    description: '输入 50% 市价验证 below（红色），输入 150% 市价验证 above（绿色）',
  },
  {
    id: 'peach-limit-price-mode',
    name: '价格模式联动 P0',
    priority: 'P0' as const,
    description: '+5%/+10% → 验证 rate 换算；输入 rate=100/200 → 验证百分比反算',
  },
] as const;

/** Peach module groups — cases count derived dynamically from tests arrays */
export const PEACH_GROUPS = [
  { id: 'swap',     name: 'Swap 兑换',         tests: PEACH_SWAP_TESTS },
  { id: 'limit',    name: 'Limit 限价单',       tests: PEACH_LIMIT_TESTS },
  { id: 'terminal', name: 'Terminal',  tests: [
    { id: 'peach-terminal', name: 'Top Token Swap 验证', priority: 'P0' as const, description: 'Top-20 代币 swap 验证' },
  ]},
] as const;

/** Peach Terminal test config */
export const PEACH_TERMINAL_CONFIG = {
  script: 'test:e2e:terminal',
  payAmount: '0.0001',       // BNB
  tokenCount: 20,
  usdThreshold: 0.5,         // 50%
  tag: 'trending',           // coin_list API tag: new | trending | gainer-loser
  dateType: '24h',           // coin_list date_type: 1h | 4h | 24h
  useTokenlist: false,       // 使用 tokenlist API 代替 coin_list
  batchSize: 0,              // 分批大小（0 表示不分批，测试所有代币）
  batchIndex: 0,             // 当前批次索引（从 0 开始）
} as const;

/** Available data source types */
export const PEACH_TERMINAL_DATA_SOURCES = [
  'coin_list',
  'tokenlist',
] as const;

export type PeachTerminalDataSource = (typeof PEACH_TERMINAL_DATA_SOURCES)[number];

/** Available coin_list API tags — /v1/bsc/pro/coin_list */
export const PEACH_TERMINAL_TAGS = [
  'trending',
  'new',
  'gainer-loser',
] as const;

export type PeachTerminalTag = (typeof PEACH_TERMINAL_TAGS)[number];

/** Available date_type values for coin_list */
export const PEACH_TERMINAL_DATE_TYPES = ['1h', '4h', '24h'] as const;
export type PeachTerminalDateType = (typeof PEACH_TERMINAL_DATE_TYPES)[number];
