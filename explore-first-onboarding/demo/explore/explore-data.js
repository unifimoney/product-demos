/**
 * Explore-first onboarding demo — catalog, sample content, scenarios and persisted demo state.
 *
 * Front-end demo only: every person, account and market value here is synthetic.
 * Amounts are USD numbers rounded to 2 decimals; crypto quantities are fractional.
 * Shared by the fake FI site (../fi-bank.html) and the Unifimoney app (index.html) via localStorage.
 */
;(function () {
    const STORAGE_KEY = 'umxExploreDemo.v1'

    const FI = {
        name: 'State Credit Union',
        logo: '../../images/scucu_logo.png',
        unifimoneyLogo: '../../images/unifimoney_logo.png',
        fundingAccounts: [
            { id: 'chk', label: 'Everyday Checking', mask: '4821', balance: 5214.33 },
            { id: 'sav', label: 'High-Yield Savings', mask: '9930', balance: 12880.1 },
        ],
    }

    const DEMO_USER = {
        firstName: 'Henry',
        lastName: 'Morgan',
        email: 'henry.morgan@example.com',
        phone: '(555) 010-0142',
        dob: '1974-06-12',
    }

    // Ways to invest shown on Explore. `accounts` lists where each approach is available.
    const PRODUCTS = {
        self: {
            id: 'self',
            related: ['a1', 'a2'],
            name: 'Self-directed investing',
            short: 'Choose your own stocks and ETFs.',
            headline: ['Your investments.', 'Your decisions.'],
            body: 'Research stocks and ETFs, build your portfolio, and place your own trades. You decide what to buy and when.',
            facts: [
                { k: 'You choose', v: 'Stocks & ETFs' },
                { k: 'You manage', v: 'Your portfolio' },
            ],
            cta: 'Explore self-directed',
            accounts: [{ account: 'brokerage', approach: 'self' }],
            how: [
                { t: 'Search and research', d: 'Look up any US-listed stock or ETF, with charts, news and key stats in one place.' },
                { t: 'Buy in dollars or shares', d: 'Fractional shares let you start with $5 instead of a full share price.' },
                { t: 'Track what you own', d: 'See gains, losses and allocation next to your other accounts.' },
            ],
            fees: [
                { k: 'Online US stock & ETF trades', v: '$0 commission' },
                { k: 'Minimum to open', v: '$0' },
                { k: 'Fractional shares from', v: '$5' },
                { k: 'Account maintenance fee', v: 'None' },
            ],
            risk: 'You make every decision, including when to sell. Individual stocks can lose value quickly.',
        },
        auto: {
            id: 'auto',
            related: ['a2', 'a6'],
            name: 'Automated investing',
            short: 'Let a managed portfolio do the work.',
            headline: ['Set your goal.', 'We handle the rest.'],
            body: 'Answer a few questions and get a diversified ETF portfolio matched to your goal and risk level. It rebalances automatically.',
            facts: [
                { k: 'You choose', v: 'Goal & risk level' },
                { k: 'We manage', v: 'Rebalancing' },
            ],
            cta: 'Explore automated',
            accounts: [
                { account: 'brokerage', approach: 'auto' },
                { account: 'traditional', approach: 'auto' },
                { account: 'rollover', approach: 'auto' },
            ],
            how: [
                { t: 'Tell us your goal', d: 'Your timeline and comfort with ups and downs shape a suggested portfolio.' },
                { t: 'Get a diversified mix', d: 'Low-cost ETFs across US, international and bond markets.' },
                { t: 'Stay on track', d: 'Your portfolio is rebalanced as markets move, and deposits are invested for you.' },
            ],
            fees: [
                { k: 'Annual advisory fee', v: '0.25% of balance' },
                { k: 'Minimum to start investing', v: '$100' },
                { k: 'Automatic rebalancing', v: 'Included' },
                { k: 'Fund expense ratios', v: 'Paid to fund providers' },
            ],
            risk: 'Managed portfolios still move with the market and can lose value.',
        },
        retire: {
            id: 'retire',
            related: ['a3', 'a4'],
            name: 'Retirement (IRA)',
            short: 'Save for later with tax advantages.',
            headline: ['Invest today.', 'For the years ahead.'],
            body: 'Open a Traditional IRA for new savings, or a Rollover IRA to move a former employer plan. Invest with Auto-Investing or a single Target Date Fund.',
            facts: [
                { k: 'Accounts', v: 'Traditional & Rollover' },
                { k: 'Invest with', v: 'Auto or Target Date' },
            ],
            cta: 'Explore retirement',
            accounts: [
                { account: 'traditional', approach: 'auto' },
                { account: 'traditional', approach: 'tdf' },
                { account: 'rollover', approach: 'auto' },
                { account: 'rollover', approach: 'tdf' },
            ],
            how: [
                { t: 'Pick the IRA that fits', d: 'Traditional for yearly contributions, Rollover to bring an old 401(k) or 403(b) together.' },
                { t: 'Choose how it is invested', d: 'A managed portfolio, or one Target Date Fund that adjusts as you near retirement.' },
                { t: 'Contribute over time', d: 'Track your yearly contribution against the IRS limit from the dashboard.' },
            ],
            fees: [
                { k: 'Account opening & annual fee', v: '$0' },
                { k: 'Auto-Investing advisory fee', v: '0.25% of balance' },
                { k: 'Target Date Fund expense ratio', v: 'Set by the fund' },
                { k: 'Rollover transfer fee', v: '$0 from us' },
            ],
            risk: 'Withdrawals before age 59½ may be taxed and penalized. Investments can lose value.',
        },
        crypto: {
            id: 'crypto',
            related: ['a5', 'a6'],
            name: 'Crypto',
            short: 'Explore a different kind of asset.',
            headline: ['A different kind of asset.', 'Start small.'],
            body: 'Buy, sell and hold Bitcoin, Ethereum and other coins alongside your other investments. Prices move fast, so many people keep crypto to a small share.',
            facts: [
                { k: 'Trade', v: 'BTC, ETH & more' },
                { k: 'Buy from', v: '$5' },
            ],
            cta: 'Explore crypto',
            accounts: [{ account: 'crypto', approach: null }],
            how: [
                { t: 'Buy any amount', d: 'Start with as little as $5 and own a fraction of a coin.' },
                { t: 'Set recurring buys', d: 'Spread purchases over time instead of timing the market.' },
                { t: 'See it with everything else', d: 'Crypto sits next to your brokerage and IRA balances.' },
            ],
            fees: [
                { k: 'Trading spread', v: 'Up to 1.5% per trade' },
                { k: 'Minimum buy', v: '$5' },
                { k: 'Account fee', v: 'None' },
                { k: 'Transfers to outside wallets', v: 'Not available' },
            ],
            risk: 'Crypto is highly volatile, is not a security or deposit, and is not covered by SIPC or FDIC/NCUA.',
        },
    }

    const PRODUCT_ORDER = ['self', 'auto', 'retire', 'crypto']

    // `tone` is a palette-independent hue used for tabs, dots and balance cards.
    const ACCOUNT_TYPES = {
        brokerage: {
            id: 'brokerage',
            name: 'Brokerage',
            group: 'Stocks & funds',
            desc: 'A taxable account you can add to or withdraw from at any time.',
            approaches: ['self', 'auto'],
            tone: 'brokerage',
        },
        traditional: {
            id: 'traditional',
            name: 'Traditional IRA',
            group: 'Stocks & funds',
            desc: 'Contributions may be tax-deductible. Taxes are paid when you withdraw.',
            approaches: ['auto', 'tdf'],
            tone: 'traditional',
        },
        rollover: {
            id: 'rollover',
            name: 'Rollover IRA',
            group: 'Stocks & funds',
            desc: "Move savings from a former employer's 401(k) or 403(b).",
            approaches: ['auto', 'tdf'],
            tone: 'rollover',
        },
        crypto: {
            id: 'crypto',
            name: 'Crypto',
            group: 'Crypto',
            desc: 'Buy, sell and hold cryptocurrency.',
            approaches: [],
            tone: 'crypto',
        },
    }

    const ACCOUNT_ORDER = ['brokerage', 'traditional', 'rollover', 'crypto']

    const APPROACHES = {
        self: { id: 'self', name: 'Self-directed', desc: 'You pick stocks and ETFs and place your own trades.' },
        auto: { id: 'auto', name: 'Auto-Investing', desc: 'A managed ETF portfolio matched to your goal and risk level.' },
        tdf: { id: 'tdf', name: 'Target Date Fund', desc: 'One fund that grows more conservative as your retirement year nears.' },
    }

    // Deterministic pseudo-random walk so sparklines look the same on every load.
    const sparkline = (seed, drift) => {
        let x = seed
        let v = 50
        const points = []
        for (let i = 0; i < 24; i++) {
            x = (x * 9301 + 49297) % 233280
            v += (x / 233280 - 0.5) * 6 + drift
            points.push(Math.round(v * 100) / 100)
        }
        return points
    }

    const MARKET = {
        asOf: 'As of Nov 11, 2:20 PM ET',
        indices: [
            { id: 'spx', name: 'S&P 500', value: 6812.4, change: 28.47, pct: 0.42, points: sparkline(7, 0.25) },
            { id: 'ndx', name: 'Nasdaq', value: 23105.18, change: 162.9, pct: 0.71, points: sparkline(19, 0.4) },
            { id: 'dji', name: 'Dow Jones', value: 47288.6, change: -56.79, pct: -0.12, points: sparkline(33, -0.1) },
            { id: 'btc', name: 'Bitcoin', value: 98420.0, change: 1739.6, pct: 1.8, points: sparkline(57, 0.5) },
            { id: 'eth', name: 'Ethereum', value: 3366.9, change: -40.88, pct: -1.2, points: sparkline(71, -0.2) },
        ],
        news: [
            { id: 'n1', image: '../../images/infocard.png', title: 'Treasury yields edge lower ahead of this week’s inflation report', source: 'Newswire', ago: '35 min ago', tickers: ['TLT', 'SPY'] },
            { id: 'n2', image: '../../images/intronewui_mobile_2.png', title: 'Chipmakers lead tech shares higher as earnings season wraps up', source: 'Newswire', ago: '1 hr ago', tickers: ['QQQ', 'SMH'] },
            { id: 'n3', image: null, title: 'What a steady rate outlook could mean for savers and borrowers', source: 'Markets Desk', ago: '3 hr ago', tickers: [] },
            { id: 'n4', image: '../../images/intronewui_mobile_1.png', title: 'Bitcoin holds near recent highs as trading volumes thin', source: 'Markets Desk', ago: '5 hr ago', tickers: ['BTC'] },
        ],
    }

    // Ranked by objective market data (volume / % change), never editorial picks. Max 5 per list.
    // Logos are not bundled in this static copy; symbol initials are shown instead.
    const STOCK_LOGO_BASE = ''
    const stock = (symbol, name, exchange, price, pct, seed, stats) => ({ symbol, name, exchange, price, pct, points: sparkline(seed, pct / 4), ...stats })
    const TOP_STOCKS = {
        mostTraded: [
            stock('NVDA', 'NVIDIA Corp.', 'NASDAQ', 186.42, 2.14, 3, { mktCap: '4.54T', pe: '52.1', volume: '212M' }),
            stock('TSLA', 'Tesla, Inc.', 'NASDAQ', 412.05, -1.37, 5, { mktCap: '1.33T', pe: '118.4', volume: '98M' }),
            stock('AAPL', 'Apple Inc.', 'NASDAQ', 231.88, 0.56, 9, { mktCap: '3.44T', pe: '35.2', volume: '61M' }),
            stock('AMZN', 'Amazon.com, Inc.', 'NASDAQ', 219.3, 0.88, 13, { mktCap: '2.34T', pe: '44.7', volume: '44M' }),
            stock('PLTR', 'Palantir Technologies Inc.', 'NASDAQ', 128.6, 3.42, 17, { mktCap: '304B', pe: '410.3', volume: '39M' }),
        ],
        gainers: [
            stock('SMCI', 'Super Micro Computer, Inc.', 'NASDAQ', 48.17, 9.82, 21, { mktCap: '28.6B', pe: '24.9', volume: '31M' }),
            stock('COIN', 'Coinbase Global, Inc.', 'NASDAQ', 312.44, 6.15, 23, { mktCap: '79.2B', pe: '31.6', volume: '12M' }),
            stock('PLTR', 'Palantir Technologies Inc.', 'NASDAQ', 128.6, 3.42, 17, { mktCap: '304B', pe: '410.3', volume: '39M' }),
            stock('AMD', 'Advanced Micro Devices, Inc.', 'NASDAQ', 164.9, 3.05, 27, { mktCap: '267B', pe: '98.2', volume: '35M' }),
            stock('NVDA', 'NVIDIA Corp.', 'NASDAQ', 186.42, 2.14, 3, { mktCap: '4.54T', pe: '52.1', volume: '212M' }),
        ],
        losers: [
            stock('MRNA', 'Moderna, Inc.', 'NASDAQ', 27.31, -6.48, 29, { mktCap: '10.6B', pe: '—', volume: '14M' }),
            stock('NKE', 'NIKE, Inc.', 'NYSE', 68.92, -3.71, 31, { mktCap: '102B', pe: '28.3', volume: '18M' }),
            stock('INTC', 'Intel Corp.', 'NASDAQ', 24.05, -2.96, 37, { mktCap: '105B', pe: '—', volume: '67M' }),
            stock('BA', 'The Boeing Company', 'NYSE', 171.4, -2.21, 41, { mktCap: '129B', pe: '—', volume: '9M' }),
            stock('TSLA', 'Tesla, Inc.', 'NASDAQ', 412.05, -1.37, 5, { mktCap: '1.33T', pe: '118.4', volume: '98M' }),
        ],
    }

    // Ranked by 24h trading volume (objective), max 5. Coin icons are not bundled in this static copy; initials are shown instead.
    const COIN_CONFIG_URL = ''
    const TOP_COINS = [
        stock('BTC', 'Bitcoin', 'Crypto', 98420.0, 1.8, 57, { mktCap: '1.95T', pe: '—', volume: '38.2B' }),
        stock('ETH', 'Ethereum', 'Crypto', 3366.9, -1.2, 71, { mktCap: '405B', pe: '—', volume: '17.6B' }),
        stock('SOL', 'Solana', 'Crypto', 214.37, 4.6, 83, { mktCap: '102B', pe: '—', volume: '5.1B' }),
        stock('XRP', 'XRP', 'Crypto', 2.41, 0.9, 89, { mktCap: '138B', pe: '—', volume: '4.4B' }),
        stock('DOGE', 'Dogecoin', 'Crypto', 0.3812, -2.3, 97, { mktCap: '56B', pe: '—', volume: '2.9B' }),
    ]

    const ARTICLES = [
        {
            id: 'a1',
            cover: '../../images/intronewui_mobile_4.png',
            category: 'Basics',
            minutes: 4,
            title: 'Stocks, ETFs and funds: what’s the difference?',
            dek: 'Three building blocks, and when each one makes sense.',
            body: [
                'A stock is a small piece of one company. Its value rises and falls with how that company is expected to do.',
                'An ETF (exchange-traded fund) holds many stocks or bonds at once and trades during the day like a stock. One ETF can spread your money across hundreds of companies.',
                'A mutual fund also pools many investments, but it is priced once a day. Target Date Funds are a type of fund built for a specific retirement year.',
            ],
        },
        {
            id: 'a2',
            cover: '../../images/intronewui_mobile_3.png',
            category: 'Getting started',
            minutes: 5,
            title: 'Automated or self-directed: which fits you?',
            dek: 'It comes down to how involved you want to be.',
            body: [
                'Self-directed investing suits people who enjoy research and want to choose each holding themselves.',
                'Automated investing suits people who want a diversified portfolio without picking investments. You set the goal; the portfolio is managed and rebalanced for you.',
                'Many people use both: automated for long-term goals, self-directed for a smaller amount they want to manage directly.',
            ],
        },
        {
            id: 'a3',
            cover: '../../images/infocard_2.png',
            category: 'Retirement',
            minutes: 6,
            title: 'Traditional IRA or Rollover IRA?',
            dek: 'Same tax treatment, different starting point.',
            body: [
                'A Traditional IRA is for new contributions from your income, up to a yearly IRS limit. Contributions may be tax-deductible.',
                'A Rollover IRA holds money moved from a former employer plan such as a 401(k) or 403(b). A direct rollover avoids withholding and keeps the tax-deferred status.',
                'Both are taxed when you withdraw, and withdrawals before age 59½ may carry a penalty.',
            ],
        },
        {
            id: 'a4',
            cover: '../../images/infocard_3.png',
            category: 'Retirement',
            minutes: 4,
            title: 'How Target Date Funds change over time',
            dek: 'One fund, a shifting mix.',
            body: [
                'A Target Date Fund is named for the year you plan to retire, such as 2055.',
                'Early on it holds mostly stocks for growth. As the year approaches, it gradually moves toward bonds and cash to reduce swings. This shift is called the glide path.',
                'Funds with the same target year can still differ in fees and in how quickly they shift, so check the fund details.',
            ],
        },
        {
            id: 'a5',
            cover: '../../images/intronewui_mobile_1.png',
            category: 'Crypto',
            minutes: 5,
            title: 'Crypto basics: volatility and position size',
            dek: 'Why many investors keep crypto small.',
            body: [
                'Crypto prices can move 10% or more in a single day. That makes the amount you hold as important as which coin you choose.',
                'A common approach is to decide in advance what share of your total investments you are comfortable seeing swing sharply, and keep crypto within it.',
                'Recurring buys spread your purchases over time, which can reduce the impact of buying at a short-term peak.',
            ],
        },
        {
            id: 'a6',
            cover: '../../images/infocard_1.png',
            category: 'Strategy',
            minutes: 3,
            title: 'Dollar-cost averaging, explained',
            dek: 'Investing a set amount on a schedule.',
            body: [
                'Dollar-cost averaging means investing the same amount at regular intervals, regardless of price.',
                'When prices are lower, your fixed amount buys more; when higher, it buys less. Over time this smooths the price you pay.',
                'It does not guarantee a profit or protect against loss in a falling market, but it builds a steady habit.',
            ],
        },
        {
            id: 'a7',
            cover: '../../images/intronewui_mobile_1.png',
            category: 'Crypto',
            minutes: 4,
            title: 'Bitcoin and Ethereum: what’s the difference?',
            dek: 'The two largest coins do different jobs.',
            body: [
                'Bitcoin was designed as digital money with a fixed supply of 21 million coins. Many holders treat it as a long-term store of value.',
                'Ethereum is a platform for applications and smart contracts. Its coin, ETH, pays for activity on that network.',
                'Both can swing sharply in price. Owning a little of each spreads your exposure, but it does not remove the risk.',
            ],
        },
        {
            id: 'a8',
            cover: '../../images/infocard_2.png',
            category: 'Crypto',
            minutes: 3,
            title: 'What moves crypto prices?',
            dek: 'Supply, demand and a lot of headlines.',
            body: [
                'Crypto trades around the clock, so prices react to news at any hour, including weekends.',
                'Coins with smaller markets can move faster on less trading, which makes them riskier.',
                'Spreading buys over time, rather than reacting to every headline, can help you stay with your plan.',
            ],
        },
    ]

    // Sample holdings. Allocation is computed at render time from values.
    const HOLDINGS = {
        brokerage: {
            change: 251.27,
            pct: 6.23,
            rows: [
                { name: 'Auto-Invest (Robo Advisor)', kind: 'auto', approach: 'auto', value: 2361.5, gain: 119.15, pct: 5.3, info: 'A managed, diversified ETF portfolio built for your goal and risk level.' },
                {
                    name: 'Self-selected Stocks & Funds',
                    kind: 'self',
                    approach: 'self',
                    value: 954.19,
                    gain: 41.68,
                    pct: 4.6,
                    info: 'Stocks, ETFs and money market funds you choose and trade yourself.',
                },
                { name: 'My Cash', kind: 'cash', value: 968.56, gain: null, pct: null, info: 'Funds available to invest. Add or withdraw any time.' },
            ],
            transactions: [
                { date: '11/10/2026', time: '9:42 AM', type: 'Buy', desc: 'Apple Inc. (AAPL) · 1.2 shares', amount: -278.26, status: 'completed' },
                { date: '11/03/2026', time: '8:00 AM', type: 'Auto-invest', desc: 'Monthly robo deposit from Everyday Checking ••4821', amount: 200, status: 'completed' },
                { date: '10/28/2026', time: '2:15 PM', type: 'Deposit', desc: 'Deposit to My Cash from Everyday Checking ••4821', amount: 500, status: 'completed' },
                { date: '10/15/2026', time: '10:05 AM', type: 'Dividend', desc: 'Vanguard Total Stock Market ETF (VTI)', amount: 6.42, status: 'completed' },
                { date: '10/02/2026', time: '11:30 AM', type: 'Sell', desc: 'Tesla, Inc. (TSLA) · 0.5 shares', amount: 204.1, status: 'completed' },
            ],
        },
        traditional: {
            change: 1425.0,
            pct: 8.5,
            rows: [
                { name: 'Auto-Invest (Robo Advisor)', kind: 'auto', approach: 'auto', value: 7300.0, gain: 609.0, pct: 9.1, info: 'A managed, diversified ETF portfolio inside your IRA.' },
                { name: 'Target Date 2055 Fund', kind: 'tdf', ticker: 'VFFVX', approach: 'tdf', value: 10200.0, gain: 816.0, pct: 8.7, info: 'One fund that grows more conservative as 2055 approaches.' },
                { name: 'IRA Cash', kind: 'cash', value: 750.0, gain: null, pct: null, info: 'Uninvested cash in your IRA.' },
            ],
            contribution: { year: 2026, made: 4500, limit: 8600 },
            recurring: [{ id: 'r1', label: 'Plan toward 2026 limit', amount: 2050, schedule: 'Monthly on the 1st · Nov 1 to Dec 1', from: 'Everyday Checking ••4821', status: 'Scheduled' }],
            transactions: [
                { date: '10/22/2026', time: '8:00 AM', type: 'Contribution', desc: 'Recurring monthly contribution from Everyday Checking ••4821', amount: 2050, status: 'pending' },
                { date: '10/15/2026', time: '9:31 AM', type: 'Contribution', desc: '2026 tax-year contribution from Everyday Checking ••4821', amount: 500, status: 'completed' },
                { date: '10/01/2026', time: '7:00 AM', type: 'Dividend', desc: 'Total Bond Market Index (BND)', amount: 38.42, status: 'completed' },
                { date: '09/16/2026', time: '10:12 AM', type: 'Buy', desc: 'Target Date 2055 Fund (VFFVX) · 4.2 shares', amount: -480, status: 'completed' },
            ],
        },
        rollover: {
            change: 412.0,
            pct: 6.0,
            rows: [
                { name: 'Target Date 2050 Fund', kind: 'tdf', ticker: 'VFIFX', approach: 'tdf', value: 6900.0, gain: 412.0, pct: 6.3, info: 'One fund that grows more conservative as 2050 approaches.' },
                { name: 'IRA Cash', kind: 'cash', value: 350.0, gain: null, pct: null, info: 'Uninvested cash in your IRA.' },
            ],
            rolloverFrom: 'Acme Corp 401(k) · Sep 2026',
            transactions: [
                { date: '10/01/2026', time: '7:00 AM', type: 'Dividend', desc: 'Total Intl Stock Index (VXUS)', amount: 21.75, status: 'completed' },
                { date: '09/14/2026', time: '11:02 AM', type: 'Buy', desc: 'Target Date 2050 Fund (VFIFX) · 22.6 shares', amount: -3958.5, status: 'completed' },
                { date: '09/12/2026', time: '3:20 PM', type: 'Rollover in', desc: 'Direct rollover from Acme Corp 401(k)', amount: 6637.6, status: 'completed' },
            ],
        },
        crypto: {
            change: 88.4,
            pct: 7.67,
            rows: [
                { name: 'Bitcoin', kind: 'coin', ticker: 'BTC', qty: 0.0085, value: 836.57, gain: 61.2, pct: 7.9 },
                { name: 'Ethereum', kind: 'coin', ticker: 'ETH', qty: 0.12, value: 404.03, gain: 27.2, pct: 7.2 },
            ],
            transactions: [
                { date: '11/08/2026', time: '4:12 PM', type: 'Buy', desc: 'Bitcoin (BTC) · 0.0011 BTC', amount: -108.26, status: 'completed' },
                { date: '11/01/2026', time: '9:00 AM', type: 'Buy', desc: 'Recurring buy · Ethereum (ETH) · 0.0148 ETH', amount: -50, status: 'completed' },
                { date: '10/20/2026', time: '1:47 PM', type: 'Sell', desc: 'Bitcoin (BTC) · 0.0005 BTC', amount: 47.9, status: 'completed' },
            ],
        },
    }

    const openAccount = (type, approaches) => {
        const h = HOLDINGS[type]
        const balance = Math.round(h.rows.reduce((s, r) => s + r.value, 0) * 100) / 100
        return {
            type,
            approaches,
            status: 'open',
            balance,
            change: h.change,
            pct: h.pct,
            rows: h.rows.map(r => ({ ...r, children: r.children ? r.children.map(c => ({ ...c })) : undefined })),
            contribution: h.contribution ? { ...h.contribution } : null,
            rolloverFrom: h.rolloverFrom || null,
            beneficiary: type === 'traditional' ? 'On file' : type === 'rollover' ? 'Not on file' : null,
            recurring: (h.recurring || []).map(r => ({ ...r })),
            transactions: (h.transactions || []).map(t => ({ ...t })),
        }
    }

    const PROFILE_DONE = {
        about: { firstName: 'Henry', middleName: '', lastName: 'Morgan', suffix: '', dob: '1974-06-12', marital: 'married', email: 'henry.morgan@example.com', phone: '(555) 010-0142' },
        address: { street: '100 Sample Street', unit: '', city: 'Austin', state: 'TX', zip: '78701', citizenship: 'us' },
        employment: { status: 'employed', employer: 'Example Co.', occupation: 'Analyst', controlPerson: 'no', pep: 'no', affiliated: 'no' },
        trusted: { addTrusted: 'no' },
        profile: { income: '50001_100000', horizon: '4', netWorth: '100001_200000', priority: 'balance', risk: 'keep', knowledge: 'average' },
    }

    const application = (account, approach, status, stepIndex, extra = {}) => ({
        account,
        approach,
        status,
        stepIndex,
        data: extra.data || {},
        savedAt: extra.savedAt || 'Nov 9, 2026',
        submittedAt: status === 'draft' ? null : 'Nov 10, 2026',
        requestedInfo: status === 'more_info' ? 'address' : null,
    })

    const SCENARIOS = [
        {
            id: 'new',
            label: 'New user',
            hint: 'No accounts. Lands on Explore.',
            build: () => ({ profileComplete: false, accounts: [], application: null }),
        },
        {
            id: 'incomplete',
            label: 'Setup incomplete',
            hint: 'Brokerage application saved at step 2.',
            build: () => ({
                profileComplete: false,
                accounts: [],
                application: application('brokerage', 'self', 'draft', 1, {
                    data: { about: { ...PROFILE_DONE.about }, address: { street: '100 Sample Street', city: 'Austin', state: 'TX', zip: '', unit: '', citizenship: '' } },
                }),
            }),
        },
        {
            id: 'review',
            label: 'Submitted · under review',
            hint: 'Traditional IRA waiting on approval.',
            build: () => ({ profileComplete: true, accounts: [], application: application('traditional', 'auto', 'review', 0, { data: { ...PROFILE_DONE } }) }),
        },
        {
            id: 'more_info',
            label: 'More information needed',
            hint: 'Brokerage needs an address check.',
            build: () => ({ profileComplete: true, accounts: [], application: application('brokerage', 'auto', 'more_info', 0, { data: { ...PROFILE_DONE } }) }),
        },
        {
            id: 'declined',
            label: 'Not approved',
            hint: 'Crypto application declined.',
            build: () => ({ profileComplete: true, accounts: [], application: application('crypto', null, 'declined', 0, { data: { ...PROFILE_DONE } }) }),
        },
        {
            id: 'approved',
            label: 'Approved · not funded',
            hint: 'New Brokerage account, $0 balance.',
            build: () => ({
                profileComplete: true,
                accounts: [{ ...openAccount('brokerage', ['self']), balance: 0, change: 0, pct: 0, rows: [{ name: 'My Cash', kind: 'cash', value: 0, gain: null, pct: null }], transactions: [], isNew: true, openedAt: 'Nov 11, 2026' }],
                application: null,
                unifiCash: 0,
            }),
        },
        {
            id: 'approved_auto',
            label: 'Approved · Auto-Investing, not funded',
            hint: 'New Brokerage with Auto-Investing, $0.',
            build: () => ({
                profileComplete: true,
                accounts: [{ ...openAccount('brokerage', ['auto']), balance: 0, change: 0, pct: 0, rows: [{ name: 'My Cash', kind: 'cash', value: 0, gain: null, pct: null }], transactions: [], isNew: true, openedAt: 'Nov 11, 2026' }],
                application: null,
                unifiCash: 0,
            }),
        },
        {
            id: 'approved_both',
            label: 'Approved · Auto + Self-directed, not funded',
            hint: 'Brokerage with both approaches at $0.',
            build: () => ({
                profileComplete: true,
                accounts: [{ ...openAccount('brokerage', ['auto', 'self']), balance: 0, change: 0, pct: 0, rows: [{ name: 'My Cash', kind: 'cash', value: 0, gain: null, pct: null }], transactions: [], isNew: true, openedAt: 'Nov 11, 2026' }],
                application: null,
                unifiCash: 0,
            }),
        },
        {
            id: 'approved_crypto',
            label: 'Approved · Crypto, cash on hand',
            hint: 'New Crypto account; Cash already funded.',
            build: () => ({
                profileComplete: true,
                accounts: [openAccount('brokerage', ['self']), { ...openAccount('crypto', []), balance: 0, change: 0, pct: 0, rows: [{ name: 'Crypto', kind: 'coin', value: 0, gain: null, pct: null }], transactions: [], isNew: true, openedAt: 'Nov 11, 2026' }],
                application: null,
            }),
        },
        {
            id: 'approved_ira',
            label: 'IRAs approved · not funded',
            hint: 'New Traditional + Rollover IRA at $0.',
            build: () => {
                const empty = type => ({
                    ...openAccount(type, [type === 'traditional' ? 'auto' : 'tdf']),
                    balance: 0,
                    change: 0,
                    pct: 0,
                    rows: [{ name: 'IRA Cash', kind: 'cash', value: 0, gain: null, pct: null }],
                    contribution: type === 'traditional' ? { year: 2026, made: 0, limit: 8600 } : null,
                    rolloverFrom: null,
                    beneficiary: 'Not on file',
                    recurring: [],
                    transactions: [],
                    isNew: true,
                    openedAt: 'Nov 11, 2026',
                })
                return { profileComplete: true, accounts: [openAccount('brokerage', ['auto', 'self']), empty('traditional'), empty('rollover')], application: null }
            },
        },
        {
            id: 'existing',
            label: 'Existing account',
            hint: 'One funded Brokerage account.',
            build: () => ({ profileComplete: true, accounts: [openAccount('brokerage', ['auto', 'self'])], application: null }),
        },
        {
            id: 'mixed',
            label: 'Open account + IRA in review',
            hint: 'Dashboard shows each account’s status.',
            build: () => ({
                profileComplete: true,
                accounts: [openAccount('brokerage', ['auto', 'self'])],
                application: application('traditional', 'tdf', 'review', 0, { data: { ...PROFILE_DONE } }),
            }),
        },
        {
            id: 'multi',
            label: 'Multiple accounts',
            hint: 'Brokerage, Traditional IRA, Rollover IRA, Crypto.',
            build: () => ({
                profileComplete: true,
                accounts: [openAccount('brokerage', ['auto', 'self']), openAccount('traditional', ['auto', 'tdf']), openAccount('rollover', ['tdf']), openAccount('crypto', [])],
                application: null,
            }),
        },
    ]

    const PROMOS = [
        { id: 'p-robo50', img: '../../images/infocard_1.png', alt: 'Get $50 when you start investing. Activate your Robo Advisor and earn instantly.', href: '#/product/auto' },
        { id: 'p-autopilot', img: '../../images/infocard.png', alt: 'Put your investing on autopilot. Robo Advisors make it easy to let automated investing support your long-term goals.', href: '#/product/auto' },
        { id: 'p-crypto', img: '../../images/intronewui_mobile_1.png', alt: 'Break into crypto. Start investing in digital assets directly from your account.', href: '#/product/crypto' },
    ]

    // Real prism routes, relative to /public/demo/explore/ so the /v2 prefix is preserved when deployed.
    const PRISM_ROUTES = {
        deposit: '../outside-prototype.html#move-money-deposit',
        withdraw: '../outside-prototype.html#move-money-withdraw',
        depositSchedule: '../outside-prototype.html#move-money-deposit-schedule',
        roboDeposit: '../outside-prototype.html#robo-deposit-funds',
        stockDetail: '../outside-prototype.html#stocks-detail',
        marketNews: '../outside-prototype.html#market-news',
        stocks: '../outside-prototype.html#stocks',
        robo: '../outside-prototype.html#robo',
        cryptoDetail: '../outside-prototype.html#crypto-detail',
        moveMoney: '../outside-prototype.html#move-money',
        transactionHistory: '../outside-prototype.html#transaction-history',
        profile: '../outside-prototype.html#profile',
        stockStatement: '../outside-prototype.html#stock-statement',
        taxStatement: '../outside-prototype.html#stock-tax-statement',
        tradeConfirmation: '../outside-prototype.html#trade-confirmation',
        acats: '../outside-prototype.html#acats',
        crypto: '../outside-prototype.html#crypto',
    }

    const LIFEPATH_FUNDS = [2030, 2035, 2040, 2045, 2050, 2055, 2060, 2065, 2070].map(y => ({ year: String(y), name: `iShares LifePath Target ${y} ETF` }))

    const THEMES = [
        { id: 'default', label: 'State Credit Union (default)' },
        { id: 'ffb', label: 'Navy & red FI' },
        { id: 'rcu', label: 'Red & gold FI' },
    ]

    const createState = scenarioId => {
        const scenario = SCENARIOS.find(s => s.id === scenarioId) || SCENARIOS[0]
        return { version: 3, scenario: scenario.id, user: { ...DEMO_USER }, unifiCash: 1668.39, ...scenario.build() }
    }

    const loadState = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY)
            const parsed = raw && JSON.parse(raw)
            if (parsed?.version === 3) return parsed
        } catch (error) {
            console.warn('Explore demo: stored state unreadable, starting fresh.', error)
        }
        return createState('new')
    }

    const saveState = state => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    }

    const money = (value, { sign = false } = {}) => {
        const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(value))
        if (!sign) return value < 0 ? `-${formatted}` : formatted
        return `${value < 0 ? '−' : '+'}${formatted}`
    }

    window.UMX = {
        FI,
        DEMO_USER,
        PRODUCTS,
        PRODUCT_ORDER,
        ACCOUNT_TYPES,
        ACCOUNT_ORDER,
        APPROACHES,
        MARKET,
        ARTICLES,
        PROFILE_DONE,
        SCENARIOS,
        THEMES,
        PROMOS,
        PRISM_ROUTES,
        TOP_STOCKS,
        TOP_COINS,
        COIN_CONFIG_URL,
        STOCK_LOGO_BASE,
        LIFEPATH_FUNDS,
        createState,
        loadState,
        saveState,
        money,
    }
})()
