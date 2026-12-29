'use client';

import { useEffect } from 'react';

type Item = [term: string, detail: string];

const SECTIONS: Array<{ title: string; note?: string; items: Item[] }> = [
  {
    title: '快速上手（模拟运行，不花钱）',
    items: [
      ['1. 确认应用地址', '页面上方「应用地址配置」填写要测的环境，改动后点「应用」才生效。'],
      ['2. 选代币来源', '默认 coin_list + trending，前 20 个代币。'],
      ['3. 保持模拟模式', '「发送真实交易」关闭时只验证报价，不上链。'],
      ['4. 点「运行测试」', '运行期间配置项会锁定，结束后可点「查看日志」。'],
    ],
  },
  {
    title: '运行前提',
    items: [
      ['测试钱包', 'peach/.env 里需要配置 E2E_PRIVATE_KEY，模拟运行也需要。只能用测试专用钱包。'],
      ['余额', '真实交易需要钱包里有足够的 BNB 支付金额和 Gas。'],
    ],
  },
  {
    title: '配置项',
    items: [
      ['数据源', 'coin_list 按标签取代币；tokenlist 取全代币列表。'],
      ['代币分类 (Tag)', 'trending 热门、new 新币、gainer-loser 涨跌榜。仅 coin_list 模式可选。'],
      ['时间窗口', '1h / 4h / 24h，仅 gainer-loser 生效。'],
      ['代币池大小', '取前 N 个代币，默认 20。'],
      ['支付金额 (BNB)', '每个代币买入使用的 BNB 数量，默认 0.0001。'],
      ['USD 跳过阈值', '收到的美元价值 ÷ 支付的美元价值低于该值就跳过。0.5 表示低于 50% 跳过。'],
      ['测试全部 Token', '忽略代币池大小，拉取数据源里的全部代币。'],
      ['发送真实交易', '开启后逐个代币发送链上买入交易，会消耗真实 BNB 和 Gas。'],
    ],
  },
  {
    title: '自定义代币列表',
    note: '填写后不再从数据源取代币，只测列表里的。',
    items: [
      ['格式', '每行一个「名称:合约地址」，地址以 0x 开头。'],
      ['示例', 'PEPE:0x6982508145454ce325ddbe47a25d4ec3d2311933'],
    ],
  },
  {
    title: '分批配置（代币很多时使用）',
    items: [
      ['批次大小', '每批测试多少个，0 表示不分批。大于 0 时会先拉取全部代币再切分。'],
      ['批次索引', '从 0 开始。批次大小 200 时，索引 1 对应第 201–400 个。'],
      ['确定', '查询代币总数和总批次数。'],
    ],
  },
  {
    title: '执行流程',
    note: '按排名从后往前逐个执行。',
    items: [
      ['打开代币页', '用合约地址直接进入该代币的交易页。'],
      ['选择路由', '首个代币会打开设置并全选流动性来源，之后沿用。'],
      ['检测报价', '输入金额后等待报价，出现即继续，最长 15 秒。'],
      ['校验价值', '按「USD 跳过阈值」判断报价是否异常。'],
      ['下单', '仅真实交易模式：点击 Buy、钱包签名、等待链上结果。'],
    ],
  },
  {
    title: '结果含义',
    note: '只要有「失败」或「错误」，整轮就显示测试失败；「跳过」不影响。',
    items: [
      ['通过', '模拟模式：拿到正常报价。真实模式：链上交易成功。'],
      ['跳过', '收到的美元价值低于阈值。'],
      ['失败', '交易已发起，但链上没有成功。'],
      ['错误', '无路由、报价超时或页面异常。'],
    ],
  },
  {
    title: '常见问题',
    items: [
      ['No Available Route', '页面连续 3 秒显示无路由。可手动打开该代币页确认是否有流动性。'],
      ['Quote timeout', '15 秒内没有拿到报价，多为网络或询价接口慢，可单独重跑该代币。'],
      ['page has been closed', '测试浏览器窗口被关闭，之后的代币并未实际检测，需要重跑。'],
      ['只想重测问题代币', '从结果下方「问题代币」复制名称和地址，填入自定义代币列表。'],
    ],
  },
];

export function TerminalHelpModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="terminal-help-title"
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-orange-900/50 bg-slate-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/80 px-5 py-3.5">
          <h3 id="terminal-help-title" className="text-sm font-semibold text-white">Top Token Swap 验证 · 使用说明</h3>
          <button
            autoFocus
            onClick={onClose}
            aria-label="关闭"
            className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-400 transition hover:border-slate-500 hover:text-white"
          >✕</button>
        </div>
        <div className="space-y-5 overflow-y-auto p-5">
          <p className="text-xs leading-5 text-slate-300">
            逐个打开热门代币的交易页，检查用 BNB 买入时能否拿到合理报价，用来验证路由是否可用。
          </p>
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h4 className="mb-1.5 text-xs font-bold text-orange-400">{section.title}</h4>
              {section.note && <p className="mb-1.5 text-[11px] text-slate-500">{section.note}</p>}
              <dl className="divide-y divide-slate-800 rounded-lg border border-slate-800">
                {section.items.map(([term, detail]) => (
                  <div key={term} className="grid gap-1 px-3 py-2 text-xs leading-5 sm:grid-cols-[10rem_1fr]">
                    <dt className="font-semibold text-slate-200">{term}</dt>
                    <dd className="break-all text-slate-400">{detail}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
