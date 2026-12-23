/**
 * Explore-first onboarding demo — Alpine component.
 *
 * Hash routes:
 *   #/                      entry: checks user + account status and routes (diagram: "Check user and account status")
 *   #/explore               Explore home (ways to invest, markets, news, learn, resume/status card)
 *   #/product/:id           product detail (self | auto | retire | crypto)
 *   #/open                  choose account type + investment approach (one application at a time)
 *   #/apply                 application steps, auto-saved, resumable
 *   #/review                review, explicit accept and submit
 *   #/status                verification & approval outcome
 *   #/dashboard/:type       accounts dashboard
 *   #/ira/:type/:action     IRA money movement: contribute | withdraw | rollover
 *
 * Brokerage deposit/withdraw, ACATS and scheduled deposits link to the existing prism routes (UMX.PRISM_ROUTES).
 */
;(function () {
    const { PRODUCTS, ACCOUNT_TYPES, APPROACHES, PROFILE_DONE, PRISM_ROUTES, LIFEPATH_FUNDS, PROMOS, TOP_STOCKS, TOP_COINS, COIN_CONFIG_URL, STOCK_LOGO_BASE } = window.UMX

    const ACTIVE_APPLICATION = ['draft', 'review', 'more_info']
    const SUPPORT_EMAIL = 'appsupport@unifi.money'

    const STEP_META = {
        about: { title: 'About you', lead: 'We filled this in from your credit union profile. Check it’s right.' },
        address: { title: 'Home address & citizenship', lead: 'Use the address where you live. We can’t accept a P.O. box.' },
        employment: { title: 'Employment & disclosures', lead: 'Regulators ask every investment firm to collect this.' },
        trusted: { title: 'Trusted contact', lead: 'Optional. Someone we can reach if we have concerns about your wellbeing or account activity.' },
        profile: { title: 'Investment profile', lead: 'Your answers help us suggest suitable options. There are no wrong answers.' },
        portfolio: { title: 'Your portfolio', lead: 'Based on your answers, here is the recommended allocation. You can choose another.' },
        targetYear: { title: 'Choose your fund', lead: 'Each LifePath fund is one diversified ETF that gets more conservative as its target year gets closer.' },
        cryptoAck: { title: 'Before you trade crypto', lead: 'Crypto works differently from stocks and deposits. Please confirm you understand.' },
        identity: { title: 'Verify your identity', lead: 'Federal law requires us to verify who you are. This won’t affect your credit score.' },
    }

    const OPTIONS = {
        states: [
            ['AZ', 'Arizona'],
            ['CA', 'California'],
            ['CO', 'Colorado'],
            ['FL', 'Florida'],
            ['GA', 'Georgia'],
            ['IL', 'Illinois'],
            ['ME', 'Maine'],
            ['NY', 'New York'],
            ['TX', 'Texas'],
            ['WA', 'Washington'],
        ],
        suffix: [
            ['Jr.', 'Jr.'],
            ['Sr.', 'Sr.'],
            ['II', 'II'],
            ['III', 'III'],
        ],
        marital: [
            ['single', 'Single'],
            ['married', 'Married'],
            ['divorced', 'Divorced'],
            ['widowed', 'Widowed'],
        ],
        citizenship: [
            ['us', 'US citizen'],
            ['resident', 'Permanent resident (green card)'],
            ['other', 'Other'],
        ],
        employment: [
            ['employed', 'Employed'],
            ['self', 'Self-employed'],
            ['retired', 'Retired'],
            ['student', 'Student'],
            ['none', 'Not employed'],
        ],
        yesNo: [
            ['no', 'No'],
            ['yes', 'Yes'],
        ],
        relationship: [
            ['spouse', 'Spouse'],
            ['child', 'Child'],
            ['parent', 'Parent'],
            ['sibling', 'Sibling'],
            ['friend', 'Friend'],
            ['other', 'Other'],
        ],
        income: [
            ['0_25000', 'Under $25,000'],
            ['25001_50000', '$25,000 – $50,000'],
            ['50001_100000', '$50,000 – $100,000'],
            ['100001_200000', '$100,000 – $200,000'],
            ['200001_500000', '$200,000 – $500,000'],
            ['500001_plus', 'Over $500,000'],
        ],
        horizon: [
            ['1', 'Under 2 years'],
            ['2', '2 – 5 years'],
            ['3', '5 – 10 years'],
            ['4', '10 – 15 years'],
            ['5', 'Over 15 years'],
        ],
        netWorth: [
            ['0_50000', 'Under $50,000'],
            ['50001_100000', '$50,000 – $100,000'],
            ['100001_200000', '$100,000 – $200,000'],
            ['200001_500000', '$200,000 – $500,000'],
            ['500001_plus', 'Over $500,000'],
        ],
        priority: [
            ['growth', 'Growing my money, even with bigger swings'],
            ['balance', 'A balance of growth and stability'],
            ['protect', 'Protecting what I have'],
        ],
        risk: [
            ['sell_all', 'Sell everything'],
            ['sell_some', 'Sell some'],
            ['keep', 'Keep everything'],
            ['buy_more', 'Buy more'],
        ],
        knowledge: [
            ['none', 'None'],
            ['limited', 'Limited'],
            ['average', 'Good'],
            ['expert', 'Extensive'],
        ],
        subscriber: [
            ['personal', 'Yes, for personal use'],
            ['professional', 'No, for professional use as a trader or financial institution'],
        ],
        planTypeEmployer: [
            ['401k', '401(k)'],
            ['403b', '403(b)'],
            ['457b', '457(b)'],
            ['other', 'Other employer plan'],
        ],
        planTypeFirm: [
            ['ira', 'Traditional IRA'],
            ['sep', 'SEP IRA'],
            ['simple', 'SIMPLE IRA'],
        ],
        providers: [
            ['Fidelity Investments', 'Fidelity Investments'],
            ['Vanguard', 'Vanguard'],
            ['Empower', 'Empower'],
            ['Principal', 'Principal'],
            ['other', 'Other'],
        ],
        withdrawReason: [
            ['early', 'Early distribution (under age 59½)'],
            ['exception', 'Early distribution, IRS exception applies'],
            ['disability', 'Disability'],
            ['normal', 'Normal distribution (age 59½ or older)'],
        ],
    }
    OPTIONS.years = LIFEPATH_FUNDS.map(f => [f.year, f.year])

    const yes = field => d => d[field] === 'yes'
    const inWork = d => ['employed', 'self'].includes(d.status)

    // Schema for generic step fields. `portfolio`, `targetYear` (fund list) and `identity` add custom templates.
    const STEP_FIELDS = {
        about: [
            { name: 'firstName', label: 'First name', type: 'text', autocomplete: 'given-name', half: true },
            { name: 'middleName', label: 'Middle name', type: 'text', autocomplete: 'additional-name', half: true, optional: true },
            { name: 'lastName', label: 'Last name', type: 'text', autocomplete: 'family-name', half: true },
            { name: 'suffix', label: 'Suffix', type: 'select', options: 'suffix', half: true, optional: true },
            { name: 'dob', label: 'Date of birth', type: 'date', autocomplete: 'bday', half: true },
            { name: 'marital', label: 'Marital status', type: 'select', options: 'marital', half: true },
            { name: 'email', label: 'Email', type: 'email', autocomplete: 'email' },
            { name: 'phone', label: 'Mobile phone', type: 'tel', autocomplete: 'tel-national', inputmode: 'tel' },
        ],
        address: [
            { name: 'street', label: 'Street address', type: 'text', autocomplete: 'address-line1' },
            { name: 'unit', label: 'Apt, suite or unit', type: 'text', autocomplete: 'address-line2', optional: true },
            { name: 'city', label: 'City', type: 'text', autocomplete: 'address-level2' },
            { name: 'state', label: 'State', type: 'select', options: 'states', autocomplete: 'address-level1', half: true },
            { name: 'zip', label: 'ZIP code', type: 'text', autocomplete: 'postal-code', inputmode: 'numeric', maxlength: 5, half: true },
            { name: 'citizenship', label: 'Citizenship', type: 'radio', options: 'citizenship' },
        ],
        employment: [
            { name: 'status', label: 'Employment status', type: 'chips', options: 'employment' },
            { name: 'employer', label: 'Employer', type: 'text', autocomplete: 'organization', showIf: inWork },
            { name: 'occupation', label: 'Occupation', type: 'text', autocomplete: 'organization-title', showIf: inWork },
            { name: 'controlPerson', short: 'Control person', label: 'Are you or an immediate family member a control person (officer, director or 10%+ shareholder) of a public company?', type: 'chips', options: 'yesNo' },
            { name: 'companySymbol', label: 'Company ticker symbol', type: 'text', autocomplete: 'off', showIf: yes('controlPerson') },
            { name: 'pep', short: 'Politically exposed', label: 'Are you or an immediate family member a senior political figure, government official or politically exposed person (PEP)?', type: 'chips', options: 'yesNo' },
            { name: 'pepRelation', label: 'Name of relation', type: 'text', autocomplete: 'off', showIf: yes('pep') },
            { name: 'pepOrg', label: 'Related political organization', type: 'text', autocomplete: 'off', showIf: yes('pep') },
            { name: 'affiliated', short: 'Firm affiliation', label: 'Are you employed by or affiliated with a broker-dealer, FINRA member firm or stock exchange?', type: 'chips', options: 'yesNo' },
            { name: 'firmName', label: 'Name of affiliated firm', type: 'text', autocomplete: 'off', showIf: yes('affiliated'), hint: 'We’ll email you a secure link to upload the firm’s approval letter.' },
        ],
        trusted: [
            { name: 'addTrusted', short: 'Trusted contact', label: 'Would you like to add a trusted contact?', type: 'chips', options: 'yesNo', hint: 'A trusted contact can’t make decisions or trades for you.' },
            { name: 'tcRelationship', label: 'Relationship to you', type: 'select', options: 'relationship', showIf: yes('addTrusted') },
            { name: 'tcFirst', label: 'First name', type: 'text', autocomplete: 'off', half: true, showIf: yes('addTrusted') },
            { name: 'tcLast', label: 'Last name', type: 'text', autocomplete: 'off', half: true, showIf: yes('addTrusted') },
            { name: 'tcPhone', label: 'Phone number', type: 'tel', autocomplete: 'off', inputmode: 'tel', showIf: yes('addTrusted') },
            { name: 'tcEmail', label: 'Email', type: 'email', autocomplete: 'off', optional: true, showIf: yes('addTrusted') },
        ],
        profile: [
            { name: 'income', label: 'Annual income', type: 'select', options: 'income' },
            { name: 'horizon', short: 'Time horizon', label: 'When might you need to withdraw 20% of this portfolio?', type: 'chips', options: 'horizon' },
            { name: 'netWorth', short: 'Net worth', label: 'What is your net worth?', type: 'select', options: 'netWorth', hint: 'Include taxable accounts, workplace retirement plans and IRAs. Exclude your home.' },
            { name: 'priority', short: 'What matters more', label: 'When deciding how to invest, what matters more to you?', type: 'radio', options: 'priority' },
            { name: 'risk', short: 'If it lost 10%', label: 'If your portfolio lost 10% of its value in a month, what would you do?', type: 'radio', options: 'risk' },
            { name: 'knowledge', short: 'Investing knowledge', label: 'How would you rate your investing knowledge?', type: 'chips', options: 'knowledge' },
            { name: 'subscriber', short: 'Market data use', label: 'Are you opening this account for personal use?', type: 'radio', options: 'subscriber', showIf: (d, app) => app?.approach === 'self' },
        ],
        targetYear: [{ name: 'year', label: 'Expected retirement year', type: 'select', options: 'years', hintFn: 'yearHint' }],
        cryptoAck: [
            { name: 'volatile', label: 'Crypto prices can rise or fall sharply, and I could lose some or all of what I invest.', type: 'checkbox' },
            { name: 'notInsured', label: 'Crypto is not a deposit and is not protected by FDIC, NCUA or SIPC.', type: 'checkbox' },
            { name: 'noWallet', label: 'I can buy, sell and hold here, but can’t send crypto to an outside wallet.', type: 'checkbox' },
        ],
    }

    const PORTFOLIOS = [
        { id: 'conservative', name: 'Conservative', stocks: 30, bonds: 70, note: 'Smaller swings, slower growth.' },
        { id: 'moderate', name: 'Moderate', stocks: 60, bonds: 40, note: 'A balance of growth and stability.' },
        { id: 'growth', name: 'Growth', stocks: 85, bonds: 15, note: 'Larger swings, more growth potential.' },
    ]

    const PERIOD_FACTOR = { '1M': 0.18, '3M': 0.42, YTD: 1, '1Y': 1.12, SINCE: 1 }
    const PERIOD_LABEL = { '1M': 'past month', '3M': 'past 3 months', YTD: 'year to date', '1Y': 'past year', SINCE: 'time since your rollover' }

    const DISTRIBUTION_CODES = {
        early: 'Code 1, Early distribution, no known exception',
        exception: 'Code 2, Early distribution, exception applies',
        disability: 'Code 3, Disability',
        normal: 'Code 7, Normal distribution',
    }

    const ICONS = {
        'arrow-right': 'M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3',
        'arrow-left': 'M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18',
        'chevron-right': 'm8.25 4.5 7.5 7.5-7.5 7.5',
        'chevron-left': 'M15.75 19.5 8.25 12l7.5-7.5',
        'chevron-down': 'm19.5 8.25-7.5 7.5-7.5-7.5',
        compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.75-12.75-2.25 5.25-5.25 2.25 2.25-5.25 5.25-2.25Z',
        x: 'M6 18 18 6M6 6l12 12',
        check: 'm4.5 12.75 6 6 9-13.5',
        info: 'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
        clock: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
        alert: 'M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z',
        external: 'M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25',
        plus: 'M12 4.5v15m7.5-7.5h-15',
        lock: 'M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z',
        sliders: 'M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75',
        mail: 'M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75',
        home: 'm2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
        pause: 'M15.75 5.25v13.5m-7.5-13.5v13.5',
        play: 'M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z',
        transfer: 'M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5',
        doc: 'M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z',
    }

    const round2 = n => Math.round(n * 100) / 100
    const nowTime = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const todayNumeric = () => new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
    const parseAmount = v => {
        const n = Number(String(v ?? '').replace(/[$,\s]/g, ''))
        return Number.isFinite(n) ? round2(n) : NaN
    }

    // Pick dark or light text for a filled primary surface so it stays ≥ 4.5:1 on any FI palette.
    const luminance = hex => {
        const c = hex.replace('#', '')
        const ch = [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
    }
    const contrast = (a, b) => {
        const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
        return (l1 + 0.05) / (l2 + 0.05)
    }

    window.exploreApp = function exploreApp() {
        return {
            ...window.UMX,
            OPTIONS,
            PORTFOLIOS,
            STEP_META,
            SUPPORT_EMAIL,
            state: window.UMX.loadState(),
            route: { name: 'boot', params: [] },
            routeQuery: new URLSearchParams(),
            checking: true,
            selectedProduct: 'self',
            mobileProduct: null,
            stockList: 'mostTraded',
            previewStock: null,
            quick: {},
            fundMode: null,
            aboutAccount: null,
            expandedTx: {},
            coinIcons: {},
            menuOpen: false,
            learnCategory: 'All',
            panelLoading: false,
            openArticle: null,
            feesProduct: 'self',
            choose: { account: null, approach: null },
            errors: {},
            savedLabel: '',
            agree: { terms: false, consent: false, edelivery: false },
            dashTab: null,
            period: 'YTD',
            slide: 0,
            slidePaused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            slideHold: false,
            flow: {},
            toast: '',
            theme: localStorage.getItem('umxExploreDemo.theme') || 'default',

            init() {
                this.applyTheme(this.theme)
                const scenario = new URLSearchParams(location.search).get('scenario')
                if (scenario) {
                    this.state = this.createState(scenario)
                    this.persist()
                    history.replaceState(null, '', location.pathname + (location.hash || '#/'))
                }
                this.quick = this.freshQuick()
                this.loadCoinIcons()
                if (sessionStorage.getItem(window.UMX.HANDOFF_KEY)) this.$nextTick(() => this.openSheet('welcomeNotice'))
                // Only one video plays at a time.
                document.addEventListener('play', event => this.pauseVideos(event.target), true)
                window.addEventListener('hashchange', () => this.readRoute())
                this.readRoute()
                // Rotating "Next step" card; holds while hovered/focused and never runs under reduced motion.
                setInterval(() => {
                    if (this.route.name === 'dashboard' && !this.slidePaused && !this.slideHold && this.slides.length > 1) this.slide = (this.slide + 1) % this.slides.length
                }, 6000)
            },

            // ---------- theme ----------
            applyTheme(id) {
                const base = window.colorPalettes?.[id] || window.colorPalettes?.default
                if (!base) return
                // Corrected Unifimoney greens for the default palette (demo-level override; prism's palettes.js is untouched).
                const palette = id === 'default' ? { ...base, light: { ...base.light, primary: '#85B324', secondary: '#A8D949' } } : base
                // Object form avoids writing `colorPalette` to localStorage, which the real prism app reads.
                window.applyPalette(palette)
                const primary = palette.light.primary
                const onPrimary = contrast(primary, '#0B0F0C') >= contrast(primary, '#FFFFFF') ? '#0B0F0C' : '#FFFFFF'
                const onDark = [palette.light.primary, palette.light.secondary, palette.dark.primary].sort((a, b) => contrast(b, '#151A16') - contrast(a, '#151A16'))[0]
                const root = document.documentElement.style
                root.setProperty('--on-primary', onPrimary)
                root.setProperty('--accent-on-dark', onDark)
                this.theme = id
                localStorage.setItem('umxExploreDemo.theme', id)
            },

            // ---------- routing ----------
            readRoute() {
                const [path, query] = (location.hash.replace(/^#/, '') || '/').split('?')
                const parts = path.split('/').filter(Boolean)
                const name = parts[0] || 'entry'
                this.routeQuery = new URLSearchParams(query || '')
                if (name === 'entry') return this.checkStatusAndRoute()
                this.checking = false
                this.route = { name, params: parts.slice(1) }
                this.onEnter(name)
                window.scrollTo({ top: 0, behavior: 'instant' })
                this.$nextTick(() => document.getElementById('view-title')?.focus({ preventScroll: true }))
            },

            go(path) {
                if (location.hash === `#${path}`) this.readRoute()
                else location.hash = path
            },

            checkStatusAndRoute() {
                this.checking = true
                this.route = { name: 'boot', params: [] }
                // Mirrors the server-side status check; short delay only so the step is visible in the demo.
                setTimeout(() => {
                    const app = this.state.application
                    let target = '/explore'
                    if (this.openAccounts.length) target = '/dashboard'
                    else if (app && ['review', 'more_info', 'declined'].includes(app.status)) target = '/status'
                    location.replace(`#${target}`)
                }, 650)
            },

            onEnter(name) {
                this.errors = {}
                if (name === 'open') {
                    const account = this.routeQuery.get('account')
                    const approach = this.routeQuery.get('approach')
                    this.choose = { account: this.canChooseAccount(account) ? account : null, approach: null }
                    if (this.choose.account) this.choose.approach = ACCOUNT_TYPES[account].approaches.includes(approach) ? approach : this.defaultApproach(account)
                }
                if (name === 'apply') {
                    if (!this.state.application || this.state.application.status !== 'draft') return this.go('/explore')
                    if (!this.steps.length) return this.go('/review')
                    this.state.application.stepIndex = Math.min(this.state.application.stepIndex, this.steps.length - 1)
                    this.ensureStepData()
                }
                if (name === 'review') {
                    if (!this.state.application || this.state.application.status !== 'draft') return this.go('/explore')
                    this.agree = { terms: false, consent: false, edelivery: false }
                }
                if (name === 'status' && !this.state.application && !this.state.justApproved) return this.go('/explore')
                if (name === 'dashboard') {
                    if (!this.dashTabs.length) return this.go('/explore')
                    const wanted = this.route.params[0]
                    this.dashTab = this.dashTabs.find(t => t.key === wanted)?.key || this.dashTab
                    if (!this.dashTabs.find(t => t.key === this.dashTab)) this.dashTab = this.dashTabs[0].key
                    this.slide = 0
                    this.period = this.currentTab?.type === 'rollover' ? 'SINCE' : 'YTD'
                    const selectedKey = this.dashTab
                    this.$nextTick(() => {
                        document.getElementById(`mtab-${selectedKey}`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' })
                        this.paintPeek(document.querySelector('.peek-row'))
                    })
                }
                if (name === 'ira') this.startFlow(this.route.params[0], this.route.params[1])
                if (name === 'product' && !PRODUCTS[this.route.params[0]]) return this.go('/explore')
            },

            persist() {
                // The SSN stays in memory only; it is never written to localStorage.
                const copy = JSON.parse(JSON.stringify(this.state))
                if (copy.application?.data?.identity) copy.application.data.identity.ssn = ''
                window.UMX.saveState(copy)
            },

            // ---------- derived ----------
            get openAccounts() {
                return this.state.accounts.filter(a => a.status === 'open')
            },
            get activeApplication() {
                const app = this.state.application
                return app && ACTIVE_APPLICATION.includes(app.status) ? app : null
            },
            get totalValue() {
                return round2(this.openAccounts.reduce((s, a) => s + a.balance, 0))
            },
            get product() {
                return PRODUCTS[this.route.params[0]] || PRODUCTS.self
            },
            get age() {
                const dob = new Date(`${this.state.application?.data?.about?.dob || this.state.user.dob}T00:00:00`)
                const now = new Date()
                return now.getFullYear() - dob.getFullYear() - (now < new Date(now.getFullYear(), dob.getMonth(), dob.getDate()) ? 1 : 0)
            },
            get steps() {
                const app = this.state.application
                if (!app) return []
                const steps = []
                if (!this.state.profileComplete) steps.push('about', 'address', 'employment', 'trusted', 'profile')
                if (app.approach === 'auto') steps.push('portfolio')
                if (app.approach === 'tdf') steps.push('targetYear')
                if (app.account === 'crypto') steps.push('cryptoAck')
                if (!this.state.profileComplete) steps.push('identity')
                return steps
            },
            get stepKey() {
                return this.steps[this.state.application?.stepIndex || 0]
            },
            get stepData() {
                return this.state.application?.data?.[this.stepKey] || {}
            },
            get progressPct() {
                const app = this.state.application
                if (!app || !this.steps.length) return 0
                return Math.round((app.stepIndex / (this.steps.length + 1)) * 100)
            },
            get dashTabs() {
                const tabs = this.openAccounts.map(a => ({ key: a.type, type: a.type, account: a, pending: null }))
                const app = this.activeApplication
                if (app && this.openAccounts.length) tabs.push({ key: `app-${app.account}`, type: app.account, account: null, pending: app })
                return tabs
            },
            get currentTab() {
                return this.dashTabs.find(t => t.key === this.dashTab) || this.dashTabs[0]
            },
            get flowAccount() {
                return this.openAccounts.find(a => a.type === this.route.params[0])
            },

            // ---------- helpers for templates ----------
            icon(name, cls = 'w-5 h-5') {
                return `<svg class="${cls} shrink-0" fill="none" viewBox="0 0 24 24" stroke-width="1.75" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="${ICONS[name]}"/></svg>`
            },
            fmt(n, opts) {
                return this.money(n, opts)
            },
            // Quote prices: sub-dollar assets need more precision than balances (balances stay 2 dp).
            fmtPrice(n) {
                const digits = n < 1 ? 4 : 2
                return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
            },
            fmtNum(n, digits = 2) {
                return new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
            },
            fmtQty(n) {
                return new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 }).format(n)
            },
            pctLabel(p) {
                return `${p < 0 ? '−' : '+'}${Math.abs(p).toFixed(2)}%`
            },
            accountName(type) {
                return ACCOUNT_TYPES[type]?.name || ''
            },
            approachName(id) {
                return APPROACHES[id]?.name || ''
            },
            investLabel(id) {
                return { auto: 'Managed (Robo-Advisor)', tdf: 'Target Date Fund', self: 'Self-directed' }[id] || 'IRA cash'
            },
            appTitle(app) {
                if (!app) return ''
                return app.approach ? `${this.accountName(app.account)} · ${this.approachName(app.approach)}` : this.accountName(app.account)
            },
            optionLabel(list, value) {
                return (OPTIONS[list]?.find(o => o[0] === value) || [])[1] || '—'
            },
            sparkPath(points, w = 96, h = 32) {
                const min = Math.min(...points)
                const max = Math.max(...points)
                const span = max - min || 1
                return points.map((p, i) => `${i ? 'L' : 'M'}${((i / (points.length - 1)) * w).toFixed(1)},${(h - 2 - ((p - min) / span) * (h - 4)).toFixed(1)}`).join(' ')
            },
            allocation(account, row) {
                if (!account.balance) return '—'
                return `${((row.value / account.balance) * 100).toFixed(1)}%`
            },
            periodGain(row) {
                return row.gain == null ? null : round2(row.gain * PERIOD_FACTOR[this.period])
            },
            periodPct(row) {
                return row.pct == null ? null : row.pct * PERIOD_FACTOR[this.period]
            },
            periodLabel() {
                return PERIOD_LABEL[this.period]
            },
            prismHref(key) {
                return PRISM_ROUTES[key]
            },

            // ---------- explore ----------
            selectProduct(id) {
                this.selectedProduct = id
            },
            // Phones: one panel open at a time, expanding under the tapped option (progressive disclosure).
            toggleMobileProduct(id) {
                this.mobileProduct = this.mobileProduct === id ? null : id
                this.selectedProduct = id
            },
            openSheet(ref) {
                this.$refs[ref]?.showModal()
            },
            closeSheet(ref) {
                this.$refs[ref]?.close()
            },
            articleMeta(article) {
                return `${article.category} · ${article.minutes} min ${article.video ? 'video' : 'read'}`
            },
            acceptWelcome() {
                sessionStorage.removeItem(window.UMX.HANDOFF_KEY)
                this.closeSheet('welcomeNotice')
            },
            declineWelcome() {
                sessionStorage.removeItem(window.UMX.HANDOFF_KEY)
                location.href = '../fi-bank.html'
            },
            pauseVideos(except) {
                document.querySelectorAll('video').forEach(video => video !== except && video.pause())
            },
            readArticle(article) {
                this.pauseVideos()
                this.openArticle = article
                this.openSheet('articleSheet')
            },
            showFees(id) {
                this.feesProduct = id
                this.openSheet('feesSheet')
            },
            startOpen(account, approach) {
                const q = new URLSearchParams()
                if (account) q.set('account', account)
                if (approach) q.set('approach', approach)
                this.go(`/open${q.toString() ? `?${q}` : ''}`)
            },

            // ---------- choose account (one at a time) ----------
            accountState(type) {
                if (this.openAccounts.some(a => a.type === type)) return 'open'
                const app = this.activeApplication
                if (app && app.account === type) return app.status === 'draft' ? 'draft' : 'review'
                return 'available'
            },
            canChooseAccount(type) {
                return !!ACCOUNT_TYPES[type] && !this.activeApplication && this.accountState(type) === 'available'
            },
            defaultApproach(type) {
                return ACCOUNT_TYPES[type].approaches[0] || null
            },
            pickAccount(type) {
                if (!this.canChooseAccount(type)) return
                this.choose.account = type
                if (!ACCOUNT_TYPES[type].approaches.includes(this.choose.approach)) this.choose.approach = this.defaultApproach(type)
            },
            get chooseReady() {
                const a = this.choose.account
                return !!a && (ACCOUNT_TYPES[a].approaches.length === 0 || !!this.choose.approach)
            },
            startApplication() {
                if (!this.chooseReady || this.activeApplication) return
                const data = this.state.profileComplete ? JSON.parse(JSON.stringify(PROFILE_DONE)) : { about: { ...this.state.user } }
                this.state.application = {
                    account: this.choose.account,
                    approach: ACCOUNT_TYPES[this.choose.account].approaches.length ? this.choose.approach : null,
                    status: 'draft',
                    stepIndex: 0,
                    data,
                    savedAt: nowTime(),
                    submittedAt: null,
                }
                this.persist()
                this.go(this.steps.length ? '/apply' : '/review')
            },
            cancelApplication() {
                const app = this.state.application
                if (app && !window.confirm(`Remove your ${this.appTitle(app)} application? Saved answers for it will be deleted.`)) return
                this.state.application = null
                this.persist()
                this.flash('Application removed. You can start a different one any time.')
                this.go(this.openAccounts.length ? '/dashboard' : '/explore')
            },

            // ---------- application ----------
            fieldsFor(key) {
                return STEP_FIELDS[key] || []
            },
            fieldVisible(f, d) {
                return !f.showIf || f.showIf(d, this.state.application)
            },
            fieldHint(f) {
                if (f.hintFn === 'yearHint') return `Suggested: ${this.suggestedYear()}, based on your date of birth. It’s a starting point, not a personalized recommendation.`
                return f.hint || ''
            },
            ensureStepData() {
                const app = this.state.application
                const key = this.stepKey
                if (!app.data[key]) app.data[key] = {}
                const d = app.data[key]
                this.fieldsFor(key).forEach(f => {
                    if (d[f.name] === undefined) d[f.name] = f.type === 'checkbox' ? false : ''
                })
                if (key === 'portfolio' && !d.choice) d.choice = this.suggestedPortfolio()
                if (key === 'targetYear') {
                    if (!d.year) d.year = String(this.suggestedYear())
                    if (!d.fund) d.fund = d.year
                }
                if (key === 'identity' && d.ssn === undefined) d.ssn = ''
            },
            suggestedPortfolio() {
                const p = this.state.application?.data?.profile || {}
                const score = (Number(p.horizon) || 3) + ({ sell_all: 0, sell_some: 1, keep: 2, buy_more: 3 }[p.risk] ?? 2) + ({ protect: -1, balance: 0, growth: 1 }[p.priority] ?? 0)
                return score <= 3 ? 'conservative' : score <= 6 ? 'moderate' : 'growth'
            },
            suggestedYear() {
                const dob = this.state.application?.data?.about?.dob || this.state.user.dob
                const year = Number(String(dob).slice(0, 4)) + 65
                return Math.max(2030, Math.min(2070, Math.round(year / 5) * 5))
            },
            autosave() {
                if (!this.state.application) return
                this.state.application.savedAt = nowTime()
                this.persist()
                this.savedLabel = `Saved ${this.state.application.savedAt}`
            },
            validateStep(key, d) {
                const e = {}
                this.fieldsFor(key)
                    .filter(f => this.fieldVisible(f, d) && !f.optional)
                    .forEach(f => {
                        if (f.type === 'checkbox' ? !d[f.name] : !String(d[f.name] ?? '').trim()) e[f.name] = f.type === 'checkbox' ? 'Please confirm to continue.' : ['select', 'radio', 'chips'].includes(f.type) ? 'Choose an answer.' : `Enter your ${f.label.toLowerCase()}.`
                    })
                const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '')
                const phoneOk = v => (v || '').replace(/\D/g, '').length === 10
                if (key === 'about') {
                    if (!emailOk(d.email)) e.email = 'Enter an email like name@example.com.'
                    if (!phoneOk(d.phone)) e.phone = 'Enter a 10-digit US phone number.'
                }
                if (key === 'address') {
                    if (/p\.?\s*o\.?\s*box/i.test(d.street || '')) e.street = 'Use a street address, not a P.O. box.'
                    if (!/^\d{5}$/.test(d.zip || '')) e.zip = 'Enter a 5-digit ZIP code.'
                    if (d.citizenship === 'other') e.citizenship = 'Online accounts are available to US citizens and permanent residents. Email appsupport@unifi.money for other options.'
                }
                if (key === 'trusted' && d.addTrusted === 'yes') {
                    if (!phoneOk(d.tcPhone)) e.tcPhone = 'Enter a 10-digit US phone number.'
                    if (d.tcEmail && !emailOk(d.tcEmail)) e.tcEmail = 'Enter an email like name@example.com, or leave it blank.'
                }
                if (key === 'portfolio' && !d.choice) e.choice = 'Choose a portfolio.'
                if (key === 'targetYear' && !d.fund) e.fund = 'Choose a fund.'
                if (key === 'identity' && (d.ssn || '').replace(/\D/g, '').length !== 9) e.ssn = 'Enter all 9 digits of your Social Security number.'
                return e
            },
            nextStep() {
                const app = this.state.application
                this.errors = this.validateStep(this.stepKey, this.stepData)
                if (Object.keys(this.errors).length) {
                    this.$nextTick(() => document.querySelector('[aria-invalid="true"]')?.focus())
                    return
                }
                if (app.stepIndex >= this.steps.length - 1) {
                    app.stepIndex = this.steps.length - 1
                    this.autosave()
                    return this.go('/review')
                }
                app.stepIndex += 1
                this.ensureStepData()
                this.autosave()
                this.errors = {}
                window.scrollTo({ top: 0, behavior: 'instant' })
                this.$nextTick(() => document.getElementById('view-title')?.focus({ preventScroll: true }))
            },
            prevStep() {
                const app = this.state.application
                if (app.stepIndex === 0) return this.go('/open')
                app.stepIndex -= 1
                this.errors = {}
                this.autosave()
                this.$nextTick(() => document.getElementById('view-title')?.focus({ preventScroll: true }))
            },
            editStep(key) {
                const idx = this.steps.indexOf(key)
                if (idx < 0) return
                this.state.application.stepIndex = idx
                this.persist()
                this.go('/apply')
            },
            maskSsn(value) {
                const digits = (value || '').replace(/\D/g, '').slice(0, 9)
                return digits.replace(/^(\d{3})(\d{0,2})(\d{0,4}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join('-'))
            },
            summaryFor(key) {
                const d = this.state.application?.data?.[key] || {}
                if (key === 'portfolio') {
                    const p = PORTFOLIOS.find(x => x.id === d.choice)
                    return p ? [['Portfolio', `${p.name} · ${p.stocks}% stocks / ${p.bonds}% fixed income`]] : []
                }
                if (key === 'targetYear') return [['Retirement year', d.year || '—'], ['Fund', LIFEPATH_FUNDS.find(f => f.year === d.fund)?.name || '—']]
                if (key === 'identity') {
                    const digits = (d.ssn || '').replace(/\D/g, '')
                    return [['Social Security number', digits.length === 9 ? `•••-••-${digits.slice(5)}` : 'Re-enter before submitting']]
                }
                return this.fieldsFor(key)
                    .filter(f => this.fieldVisible(f, d) && !(f.optional && !d[f.name]))
                    .map(f => {
                        const v = d[f.name]
                        const label = f.short || f.label
                        if (f.type === 'checkbox') return [label, v ? 'Confirmed' : 'Not confirmed']
                        if (f.options) return [label, this.optionLabel(f.options, v)]
                        if (f.type === 'date' && v) return [label, new Date(`${v}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })]
                        return [label, v || '—']
                    })
            },
            relatedArticles(product) {
                return (product.related || []).map(id => this.ARTICLES.find(a => a.id === id)).filter(Boolean)
            },
            termsLabel() {
                const app = this.state.application
                if (!app) return ''
                if (app.account === 'crypto') return 'Crypto Account Agreement and risk disclosure'
                if (app.account === 'traditional' || app.account === 'rollover') return `IRA Custodial Agreement, IRA disclosure statement${app.approach === 'auto' ? ', Advisory Agreement' : ' and fund prospectus'}`
                if (app.approach === 'auto') return 'Account Agreement, Advisory Agreement and Form CRS'
                return 'Self-directed Account Agreement and Form CRS'
            },
            submitApplication() {
                if (!(this.agree.terms && this.agree.consent && this.agree.edelivery)) {
                    this.errors = { agree: 'Accept each agreement to submit.' }
                    return
                }
                const app = this.state.application
                app.status = 'review'
                app.submittedAt = today()
                this.state.profileComplete = true
                this.persist()
                this.go('/status')
            },

            // ---------- status / decisions ----------
            isIra(type) {
                return type === 'traditional' || type === 'rollover'
            },
            contributionLimit() {
                return this.age >= 50 ? 8600 : 7500
            },
            decide(outcome) {
                const app = this.state.application
                if (!app) return
                if (outcome === 'approved') {
                    const type = app.account
                    const isIra = this.isIra(type)
                    this.state.accounts.push({
                        type,
                        approaches: app.approach ? [app.approach] : [],
                        status: 'open',
                        balance: 0,
                        change: 0,
                        pct: 0,
                        rows: [{ name: isIra ? 'IRA Cash' : type === 'crypto' ? 'Crypto' : 'My Cash', kind: type === 'crypto' ? 'coin' : 'cash', value: 0, gain: null, pct: null }],
                        contribution: type === 'traditional' ? { year: 2026, made: 0, limit: this.contributionLimit() } : null,
                        rolloverFrom: null,
                        beneficiary: isIra ? 'Not on file' : null,
                        recurring: [],
                        transactions: [],
                        isNew: true,
                        openedAt: today(),
                    })
                    this.state.justApproved = { account: type, approach: app.approach }
                    this.state.application = null
                } else {
                    app.status = outcome
                }
                this.persist()
                this.readRoute()
            },
            resendUploadLink() {
                this.flash(`We’ve sent a new secure upload link to ${this.state.user.email}.`)
            },
            approvedPrimary() {
                const type = this.state.justApproved?.account
                return {
                    brokerage: { label: 'Add money', href: PRISM_ROUTES.deposit },
                    crypto: { label: 'Buy crypto', href: PRISM_ROUTES.crypto },
                    traditional: { label: 'Make a contribution', path: '/ira/traditional/contribute' },
                    rollover: { label: 'Start your rollover', path: '/ira/rollover/rollover' },
                }[type]
            },
            leaveApproved(path) {
                this.state.justApproved = null
                this.persist()
                this.go(path)
            },
            startOver() {
                this.state.application = null
                this.persist()
                this.go('/open')
            },

            // ---------- dashboard ----------
            isUnfunded(account) {
                return !!account && !account.balance
            },
            // One next best action per unfunded account; no stepper, no "approved" recap.
            nextBest(account) {
                const room = this.contributionRoom(account)
                if (account.type === 'brokerage' || account.type === 'crypto') return { kind: 'fund' }
                if (account.type === 'traditional')
                    return { kind: 'contribute', title: 'Make your first contribution', room, body: 'Once or every month, from Unifimoney Cash or your credit union account.', cta: 'Contribute', path: '/ira/traditional/contribute' }
                if (account.rolloverPending)
                    return { kind: 'waiting', title: 'Waiting for your rollover', body: `About ${this.money(account.rolloverPending.amount)} from ${account.rolloverPending.from}. We’ll email you when it arrives, usually within 2–3 weeks.` }
                return { kind: 'rollover', title: 'Start your rollover', body: 'Move money from a former employer’s 401(k), 403(b) or 457(b), or an IRA at another firm.', cta: 'Start rollover', path: '/ira/rollover/rollover' }
            },
            // Funding destinations differ by approach:
            //  - Auto-Investing: bank → managed portfolio directly (no manual step from Cash).
            //  - Self-directed & Crypto: bank → Unifimoney Cash first; trades are paid from Cash.
            fundModes(account) {
                if (account.type === 'crypto') return ['crypto']
                return ['auto', 'self'].filter(m => account.approaches.includes(m))
            },
            currentFundMode(account) {
                const modes = this.fundModes(account)
                return modes.includes(this.fundMode) ? this.fundMode : modes[0]
            },
            freshQuick() {
                const one = () => ({ amount: '500', other: '', recurring: false, error: '' })
                return { auto: one(), self: one(), crypto: one() }
            },
            fundPlan(account, mode = this.currentFundMode(account)) {
                const bank = `Checking ••${this.FI.fundingAccounts[0].mask}`
                const cash = this.state.unifiCash || 0
                if (mode === 'auto')
                    return {
                        mode,
                        step: 'invest',
                        title: 'Make your first investment',
                        path: [bank, 'Auto-Investing portfolio'],
                        min: 100,
                        cta: amt => `Invest ${amt}`,
                        href: PRISM_ROUTES.roboDeposit,
                        note: 'Goes straight from your bank into your managed portfolio and is invested for you. No separate step from Cash.',
                        recurring: true,
                    }
                const target = mode === 'self' ? 'Stocks & ETFs' : 'Crypto'
                if (cash >= 5)
                    return {
                        mode,
                        step: 'trade',
                        title: mode === 'self' ? 'Make your first trade' : 'Make your first crypto buy',
                        path: ['Unifimoney Cash', target],
                        body: `You have ${this.money(cash)} in Unifimoney Cash ready to use. Buy from $5.`,
                        ctaLabel: mode === 'self' ? 'Buy stocks & ETFs' : 'Buy crypto',
                        href: mode === 'self' ? PRISM_ROUTES.stocks : PRISM_ROUTES.crypto,
                    }
                return {
                    mode,
                    step: 'cash',
                    title: 'Add money to start trading',
                    path: [bank, 'Unifimoney Cash', target],
                    min: 5,
                    cta: amt => `Add ${amt} to Cash`,
                    href: PRISM_ROUTES.deposit,
                    note: `${mode === 'self' ? 'Stock and ETF trades' : 'Crypto buys'} are paid from Unifimoney Cash. It’s ready to use once the deposit arrives, usually in 1–3 business days.`,
                }
            },
            fundModeLabel(mode) {
                return { auto: 'Auto-Investing', self: 'Self-directed', crypto: 'Crypto' }[mode]
            },
            quickDepositAmount(mode) {
                const q = this.quick[mode]
                if (!q) return 0
                return q.amount === 'other' ? parseAmount(q.other) : Number(q.amount)
            },
            quickDeposit(plan) {
                const state = this.quick[plan.mode]
                const amount = this.quickDepositAmount(plan.mode)
                if (!(amount > 0)) return (state.error = 'Enter an amount greater than $0.00.')
                if (amount < plan.min) return (state.error = `The minimum is ${this.money(plan.min)}. Enter ${this.money(plan.min)} or more.`)
                const q = new URLSearchParams({ amount: amount.toFixed(2) })
                if (plan.recurring && state.recurring) q.set('frequency', 'monthly')
                location.href = `${plan.href}?${q}`
            },
            // ---------- Portfolio & transactions (prism dashboard design) ----------
            // Icon paths follow prism dashboard.html (heroicons outline, 2px stroke).
            rowIcon(kind) {
                return {
                    auto: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
                    self: 'M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z',
                    stocks: 'M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
                    mmf: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
                    tdf: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
                    cash: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
                    coin: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
                }[kind]
            },
            rowSvg(kind) {
                return `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${this.rowIcon(kind) || this.rowIcon('cash')}"/></svg>`
            },
            // Each asset opens its existing prism detail flow.
            rowHref(row) {
                if (row.kind === 'auto') return PRISM_ROUTES.robo
                if (row.kind === 'self' || row.kind === 'stocks') return PRISM_ROUTES.stocks
                if (row.kind === 'mmf') return '../outside-prototype.html#money-market'
                if (row.kind === 'tdf') return `${PRISM_ROUTES.stockDetail}?symbol=${row.ticker}`
                if (row.kind === 'coin' && row.ticker) return `${PRISM_ROUTES.cryptoDetail}?symbol=${row.ticker}`
                return PRISM_ROUTES.moveMoney
            },
            txTypeClass(type) {
                return (
                    {
                        'Auto-invest': 'bg-purple-100 text-purple-800',
                        Buy: 'bg-green-100 text-green-800',
                        Sell: 'bg-red-100 text-red-800',
                        Dividend: 'bg-blue-100 text-blue-800',
                        Deposit: 'bg-green-100 text-green-800',
                        Contribution: 'bg-green-100 text-green-800',
                        'Rollover in': 'bg-indigo-100 text-indigo-800',
                        Withdrawal: 'bg-orange-100 text-orange-800',
                        Distribution: 'bg-orange-100 text-orange-800',
                    }[type] || 'bg-gray-100 text-gray-800'
                )
            },
            txStatusClass(status) {
                const st = String(status || '').toLowerCase()
                if (st === 'completed') return 'bg-green-100 text-green-800'
                if (st === 'scheduled') return 'bg-blue-100 text-blue-800'
                if (st === 'pending' || st.startsWith('waiting')) return 'bg-yellow-100 text-yellow-800'
                return 'bg-gray-100 text-gray-800'
            },
            toggleTx(key) {
                this.expandedTx = { ...this.expandedTx, [key]: !this.expandedTx[key] }
            },

            // ---------- IRA details (mock 7B) ----------
            rolledOverTotal(account) {
                return round2(account.transactions.filter(t => t.type === 'Rollover in' && t.status === 'completed').reduce((s, t) => s + t.amount, 0))
            },
            lastRollover(account) {
                return account.transactions.find(t => t.type === 'Rollover in' && t.status === 'completed')
            },
            openAbout(account) {
                this.aboutAccount = account
                this.openSheet('aboutSheet')
            },
            addBeneficiaries() {
                this.flash('Beneficiaries are set per IRA. The beneficiary flow comes in the next build.')
            },
            get learnCategories() {
                return ['All', ...new Set(this.ARTICLES.map(a => a.category))]
            },
            get learnArticles() {
                return this.learnCategory === 'All' ? this.ARTICLES : this.ARTICLES.filter(a => a.category === this.learnCategory)
            },
            // Same icon source as prism's crypto pages; initials are shown if it can't be reached.
            async loadCoinIcons() {
                if (!COIN_CONFIG_URL) return
                try {
                    const res = await fetch(COIN_CONFIG_URL)
                    if (!res.ok) throw new Error(`HTTP ${res.status}`)
                    const json = await res.json()
                    const map = {}
                    Object.entries(json.MAP_OF_BASIC_CURRENCY_DETAILS || {}).forEach(([k, v]) => v?.image && (map[k] = v.image))
                    this.coinIcons = map
                } catch (error) {
                    console.warn('Coin icons unavailable, using initials.', error.message)
                }
            },
            get topCoins() {
                return TOP_COINS.slice(0, 5)
            },
            // Learning content follows the selected account.
            get dashArticles() {
                const type = this.currentTab?.type
                const by = ids => ids.map(id => this.ARTICLES.find(a => a.id === id)).filter(Boolean)
                if (type === 'crypto') return by(['a5', 'a7', 'a8'])
                if (type === 'traditional' || type === 'rollover') return by(['a3', 'a4', 'a6'])
                return by(['a2', 'a1', 'a6'])
            },
            get stockRows() {
                return TOP_STOCKS[this.stockList].slice(0, 5)
            },
            isCoin(item) {
                return item?.exchange === 'Crypto'
            },
            stockLogo(symbol, item) {
                if (this.isCoin(item)) return this.coinIcons[symbol] || ''
                return STOCK_LOGO_BASE ? `${STOCK_LOGO_BASE}${symbol}.png` : ''
            },
            openStock(stock) {
                this.previewStock = stock
                this.openSheet('stockSheet')
            },
            get hasBrokerage() {
                return this.openAccounts.some(a => a.type === 'brokerage')
            },
            stockCta(stock) {
                if (this.isCoin(stock)) {
                    if (this.openAccounts.some(a => a.type === 'crypto')) return { label: `Buy ${stock.symbol}`, href: `${PRISM_ROUTES.cryptoDetail}?symbol=${stock.symbol}` }
                    return { label: 'Open a Crypto account to trade', path: '/open?account=crypto' }
                }
                if (this.hasBrokerage) return { label: `Buy ${stock.symbol}`, href: `${PRISM_ROUTES.stockDetail}?symbol=${stock.symbol}` }
                return { label: 'Open a Brokerage account to trade', path: '/open?account=brokerage&approach=self' }
            },
            runStockCta(stock) {
                const cta = this.stockCta(stock)
                this.closeSheet('stockSheet')
                if (cta.href) location.href = cta.href
                else this.go(cta.path)
            },

            // One source of truth for per-account actions; rendered in the desktop balance card and the mobile action row.
            accountActions(account) {
                const t = account.type
                const empty = !account.balance
                if (t === 'brokerage') return [{ label: 'Deposit', href: PRISM_ROUTES.deposit, primary: true }, { label: 'Withdraw', href: PRISM_ROUTES.withdraw }]
                if (t === 'crypto') return [{ label: 'Buy', href: PRISM_ROUTES.crypto, primary: true }, { label: 'Sell', href: PRISM_ROUTES.crypto, disabled: empty }]
                if (t === 'traditional')
                    return [
                        { label: 'Contribute', path: '/ira/traditional/contribute', primary: true },
                        { label: 'Withdraw', path: '/ira/traditional/withdraw', disabled: empty },
                        { label: 'Manage contributions', sheet: 'manageSheet', wide: true },
                    ]
                return [{ label: 'Roll over funds', path: '/ira/rollover/rollover', primary: true }, { label: 'Withdraw', path: '/ira/rollover/withdraw', disabled: empty }]
            },
            runAction(action) {
                if (action.disabled) return
                if (action.href) location.href = action.href
                else if (action.path) this.go(action.path)
                else if (action.sheet) this.openSheet(action.sheet)
            },
            selectTab(key, { scroll = true } = {}) {
                if (this.dashTab === key && !scroll) return
                const changed = this.dashTab !== key
                this.dashTab = key
                if (changed) {
                    this.fundMode = null
                    this.quick = this.freshQuick()
                }
                // Brief skeleton while the account's content "loads"; mirrors the real per-account fetch.
                if (changed) {
                    this.panelLoading = true
                    clearTimeout(this._panelTimer)
                    this._panelTimer = setTimeout(() => (this.panelLoading = false), 420)
                }
                this.slide = 0
                this.period = this.currentTab?.type === 'rollover' ? 'SINCE' : 'YTD'
                history.replaceState(null, '', `#/dashboard/${key}`)
                // Keep the chosen card in view in the mobile peek row.
                if (scroll) this.$nextTick(() => document.getElementById(`mtab-${key}`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }))
            },
            // Swiping the peek row selects the card that snapped into place (2A): content below follows the card.
            // ---------- app menu (customers with an open account) ----------
            // Evaluated against prism nav-desktop.html: "Invest" is replaced by the account cards, "News" lives in
            // Explore, Metals is not part of the new account structure, and Theme waits for dark mode on new screens.
            get primaryNav() {
                const r = this.route.name
                return [
                    { label: 'Home', icon: 'home', href: '#/dashboard', current: r === 'dashboard' || r === 'ira' },
                    { label: 'Activity', icon: 'clock', href: PRISM_ROUTES.transactionHistory, current: false },
                    { label: 'Move money', icon: 'transfer', href: PRISM_ROUTES.moveMoney, current: false },
                    { label: 'Explore', icon: 'compass', href: '#/explore', current: ['explore', 'learn', 'product'].includes(r) },
                ]
            },
            get accountMenu() {
                return [
                    { title: '', items: [{ label: 'Profile & settings', icon: 'sliders', href: PRISM_ROUTES.profile }] },
                    {
                        title: 'Documents',
                        items: [
                            { label: 'Statements', icon: 'doc', href: PRISM_ROUTES.stockStatement },
                            { label: 'Tax forms', icon: 'doc', href: PRISM_ROUTES.taxStatement },
                            { label: 'Trade confirmations', icon: 'doc', href: PRISM_ROUTES.tradeConfirmation },
                        ],
                    },
                    {
                        title: 'Support',
                        items: [
                            { label: 'Help', icon: 'info', sheet: 'helpSheet' },
                            { label: 'Disclosures', icon: 'lock', sheet: 'disclosureSheet' },
                        ],
                    },
                    { title: '', items: [{ label: `Back to ${this.FI.name}`, icon: 'arrow-left', href: '../fi-bank.html' }] },
                ]
            },
            toggleMenu() {
                if (window.matchMedia('(min-width: 760px)').matches) this.menuOpen = !this.menuOpen
                else this.openSheet('menuSheet')
            },
            runMenu(item, event) {
                if (!item.sheet) return
                event.preventDefault()
                this.menuOpen = false
                this.openSheet(item.sheet)
            },

            // Runs every frame while swiping: scale and dim each card by its distance from the centre.
            paintPeek(row) {
                if (!row) return
                const r = row.getBoundingClientRect()
                const mid = r.left + r.width / 2
                row.querySelectorAll('.peek-card').forEach(el => {
                    const b = el.getBoundingClientRect()
                    const t = Math.min(1, Math.abs(b.left + b.width / 2 - mid) / b.width)
                    el.style.setProperty('--peek-scale', (1 - 0.16 * t).toFixed(3))
                    el.style.setProperty('--peek-blur', `${(2 * t).toFixed(2)}px`)
                    el.style.zIndex = String(10 - Math.round(t * 9))
                })
            },
            onPeekFrame(row) {
                if (this._peekRaf) return
                this._peekRaf = requestAnimationFrame(() => {
                    this._peekRaf = null
                    this.paintPeek(row)
                })
            },
            onPeekScroll(row) {
                this.paintPeek(row)
                const r = row.getBoundingClientRect()
                const mid = r.left + r.width / 2
                const center = el => {
                    const b = el.getBoundingClientRect()
                    return Math.abs(b.left + b.width / 2 - mid)
                }
                const cards = [...row.querySelectorAll('[role=tab]')]
                const snapped = cards.reduce((best, el) => (center(el) < center(best) ? el : best), cards[0])
                const key = snapped?.id.replace('mtab-', '')
                if (key) this.selectTab(key, { scroll: false })
            },
            tabKeydown(event, index, prefix = 'tab') {
                const keys = { ArrowRight: 1, ArrowLeft: -1 }
                if (!(event.key in keys)) return
                const tabs = this.dashTabs
                const next = tabs[(index + keys[event.key] + tabs.length) % tabs.length]
                this.selectTab(next.key)
                this.$nextTick(() => document.getElementById(`${prefix}-${next.key}`)?.focus())
            },
            contributionRoom(account) {
                return account.contribution ? round2(account.contribution.limit - account.contribution.made) : null
            },
            nextActions(account) {
                const actions = []
                if (account.type === 'brokerage') {
                    if (!account.balance) actions.push({ title: 'Fund your account to start investing', body: `Move money from ${this.FI.name}. Transfers usually arrive in 1–3 business days.`, cta: 'Add money', href: PRISM_ROUTES.deposit })
                    actions.push({ title: 'Transfer investments from other brokerages', body: 'Move stocks and ETFs you already own with a standard ACAT transfer.', cta: 'Start a transfer', href: PRISM_ROUTES.acats })
                    actions.push({ title: 'Schedule auto cash deposits', body: `Set up recurring deposits from ${this.FI.name}.`, cta: 'Schedule deposits', href: PRISM_ROUTES.depositSchedule })
                    if (account.approaches.includes('auto')) actions.push({ title: 'Schedule auto robo investments', body: 'Invest a set amount in your managed portfolio every month.', cta: 'Set up', href: PRISM_ROUTES.roboDeposit })
                    else actions.push({ title: 'Let part of your money invest itself', body: 'Add Auto-Investing to this Brokerage account. No new application needed.', cta: 'See how it works', path: '/product/auto' })
                }
                if (account.type === 'crypto') actions.push({ title: 'Spread out your crypto buys', body: 'A recurring buy invests a set amount on a schedule.', cta: 'Read: dollar-cost averaging', article: 'a6' })
                return actions
            },
            slidesFor(account) {
                const promos = PROMOS.filter(p => !(account.type === 'crypto' && p.id === 'p-crypto'))
                return [...this.nextActions(account).map(a => ({ kind: 'action', ...a })), ...promos.map(p => ({ kind: 'promo', ...p }))]
            },
            get slides() {
                const acct = this.currentTab?.account
                return acct && (acct.type === 'brokerage' || acct.type === 'crypto') ? this.slidesFor(acct) : []
            },
            runSlide(s) {
                if (s.href) location.href = s.href
                else if (s.path) this.go(s.path)
                else if (s.article) this.readArticle(this.ARTICLES.find(a => a.id === s.article))
            },
            goSlide(i) {
                this.slide = (i + this.slides.length) % this.slides.length
            },
            deleteRecurring(account, item) {
                if (!window.confirm(`Delete “${item.label}” (${this.money(item.amount)} ${item.schedule.toLowerCase()})? Future contributions stop; past ones aren’t affected.`)) return
                account.recurring = account.recurring.filter(r => r.id !== item.id)
                this.persist()
                this.flash('Recurring contribution deleted.')
            },

            // ---------- IRA flows: contribute / withdraw / rollover ----------
            fromOptions() {
                return [{ id: 'cash', label: 'Unifimoney Cash', balance: this.state.unifiCash }, ...this.FI.fundingAccounts.map(f => ({ id: f.id, label: `${f.label} ••${f.mask}`, balance: f.balance }))]
            },
            sourceById(id) {
                return this.fromOptions().find(o => o.id === id)
            },
            startFlow(type, action) {
                const account = this.flowAccount
                const valid = account && ((action === 'contribute' && type === 'traditional') || (action === 'withdraw' && this.isIra(type)) || (action === 'rollover' && type === 'rollover'))
                if (!valid) return this.go('/dashboard')
                const invest = account.approaches[0] || 'auto'
                const base = { action, step: 1, agree: false, errors: {} }
                if (action === 'contribute') this.flow = { ...base, from: 'cash', to: invest, amount: '', taxYear: '2026', frequency: 'once', monthlyDay: '1', planTarget: '', showTracker: false }
                if (action === 'withdraw') {
                    const firstHolding = account.rows.findIndex(r => r.value > 0)
                    this.flow = { ...base, from: String(Math.max(firstHolding, 0)), to: 'cash', amount: '', reason: this.age < 59.5 ? 'early' : 'normal', federal: '10' }
                }
                if (action === 'rollover') this.flow = { ...base, source: 'employer', provider: '', providerOther: '', planType: '', balance: '', moveAll: 'full', partAmount: '', moneyType: 'pretax', investIn: invest, method: 'direct' }
            },
            monthsLeftInYear() {
                return Math.max(1, 11 - new Date().getMonth())
            },
            planMonthly() {
                const target = parseAmount(this.flow.planTarget)
                const room = this.contributionRoom(this.flowAccount)
                if (!(target > 0)) return null
                return round2(Math.min(target, room) / this.monthsLeftInYear())
            },
            contributionAmount() {
                return this.flow.frequency === 'plan' ? this.planMonthly() || 0 : parseAmount(this.flow.amount)
            },
            continueContribution() {
                const account = this.flowAccount
                const e = {}
                const amount = this.contributionAmount()
                const source = this.sourceById(this.flow.from)
                if (this.flow.frequency === 'plan') {
                    const target = parseAmount(this.flow.planTarget)
                    if (!(target > 0)) e.planTarget = 'Enter how much you’d like to contribute for 2026.'
                    else if (target > this.contributionRoom(account)) e.planTarget = `You have ${this.money(this.contributionRoom(account))} of 2026 room left. Enter that amount or less.`
                } else if (!(amount > 0)) e.amount = 'Enter an amount greater than $0.00.'
                else if (amount > this.contributionRoom(account)) e.amount = `That’s more than your ${this.money(this.contributionRoom(account))} of remaining 2026 room. Lower the amount.`
                if (!e.amount && !e.planTarget && amount > source.balance) e.amount = `That’s more than the ${this.money(source.balance)} in ${source.label}. Lower the amount or choose another account.`
                this.flow.errors = e
                if (Object.keys(e).length) return this.$nextTick(() => document.querySelector('[aria-invalid="true"]')?.focus())
                this.flow.step = 2
                window.scrollTo({ top: 0, behavior: 'instant' })
                this.$nextTick(() => document.getElementById('view-title')?.focus({ preventScroll: true }))
            },
            authorizeContribution() {
                if (!this.flow.agree) return (this.flow.errors = { agree: 'Check the box to authorize this contribution.' })
                const account = this.flowAccount
                const amount = this.contributionAmount()
                const source = this.sourceById(this.flow.from)
                if (this.flow.from === 'cash') this.state.unifiCash = round2(this.state.unifiCash - amount)
                else {
                    const fi = this.FI.fundingAccounts.find(f => f.id === this.flow.from)
                    fi.balance = round2(fi.balance - amount)
                }
                account.transactions.unshift({ date: todayNumeric(), type: 'Contribution', desc: `${this.flow.taxYear} tax-year contribution from ${source.label}`, amount, status: 'pending' })
                if (this.flow.frequency !== 'once') {
                    account.recurring.push({
                        id: `r${Date.now()}`,
                        label: this.flow.frequency === 'plan' ? `Plan toward ${this.flow.taxYear} limit` : 'Monthly contribution',
                        amount,
                        schedule: `Monthly on the ${this.flow.monthlyDay === '1' ? '1st' : '15th'}`,
                        from: source.label,
                        status: 'Scheduled',
                    })
                }
                account.isNew = false
                this.persist()
                this.flash(`${this.money(amount)} contribution authorized. It counts toward your limit once it settles.`)
                this.go('/dashboard/traditional')
            },
            withdrawHolding() {
                return this.flowAccount?.rows[Number(this.flow.from)]
            },
            withdrawSummary() {
                const gross = parseAmount(this.flow.amount) || 0
                const pct = Math.min(100, Math.max(0, Number(this.flow.federal) || 0))
                const withheld = round2((gross * pct) / 100)
                return { gross, pct, withheld, net: round2(gross - withheld), additional: this.flow.reason === 'early' ? round2(gross * 0.1) : 0, code: DISTRIBUTION_CODES[this.flow.reason] }
            },
            withdrawMax() {
                this.flow.amount = String(this.withdrawHolding()?.value || 0)
            },
            authorizeWithdrawal() {
                const e = {}
                const holding = this.withdrawHolding()
                const { gross, net } = this.withdrawSummary()
                const pct = Number(this.flow.federal)
                if (!(gross > 0)) e.amount = 'Enter an amount greater than $0.00.'
                else if (gross > holding.value) e.amount = `You can withdraw up to ${this.money(holding.value)} from ${holding.name}.`
                if (!Number.isInteger(pct) || pct < 0 || pct > 100) e.federal = 'Enter a whole number from 0 to 100.'
                if (!this.flow.agree) e.agree = 'Check the box to authorize this withdrawal.'
                this.flow.errors = e
                if (Object.keys(e).length) return this.$nextTick(() => document.querySelector('[aria-invalid="true"]')?.focus())
                const account = this.flowAccount
                holding.value = round2(holding.value - gross)
                account.balance = round2(account.balance - gross)
                if (this.flow.to === 'cash') this.state.unifiCash = round2(this.state.unifiCash + net)
                else this.FI.fundingAccounts[0].balance = round2(this.FI.fundingAccounts[0].balance + net)
                account.transactions.unshift({ date: todayNumeric(), type: 'Distribution', desc: `Withdrawal to ${this.flow.to === 'cash' ? 'Unifimoney Cash' : 'Everyday Checking ••4821'}`, amount: -gross, status: 'pending' })
                this.persist()
                this.flash(`Withdrawal of ${this.money(gross)} authorized. ${this.money(net)} will arrive after withholding.`)
                this.go(`/dashboard/${account.type}`)
            },
            rolloverProvider() {
                return this.flow.provider === 'other' ? this.flow.providerOther.trim() : this.flow.provider
            },
            rolloverPlanLabel() {
                return this.optionLabel(this.flow.source === 'employer' ? 'planTypeEmployer' : 'planTypeFirm', this.flow.planType)
            },
            continueRollover() {
                const e = {}
                if (!this.flow.provider) e.provider = 'Choose the current provider.'
                else if (this.flow.provider === 'other' && !this.flow.providerOther.trim()) e.providerOther = 'Enter the provider name.'
                if (!this.flow.planType) e.planType = 'Choose a plan type.'
                const bal = parseAmount(this.flow.balance)
                if (!(bal > 0)) e.balance = 'Enter an approximate balance greater than $0.00.'
                if (this.flow.moveAll === 'part') {
                    const part = parseAmount(this.flow.partAmount)
                    if (!(part > 0)) e.partAmount = 'Enter the amount to move.'
                    else if (bal > 0 && part > bal) e.partAmount = 'Enter an amount no larger than the approximate balance.'
                }
                this.flow.errors = e
                if (Object.keys(e).length) return this.$nextTick(() => document.querySelector('[aria-invalid="true"]')?.focus())
                this.flow.step = 2
                window.scrollTo({ top: 0, behavior: 'instant' })
                this.$nextTick(() => document.getElementById('view-title')?.focus({ preventScroll: true }))
            },
            submitRollover() {
                if (!this.flow.agree) return (this.flow.errors = { agree: 'Confirm you’ll contact your provider to continue.' })
                const account = this.flowAccount
                const amount = this.flow.moveAll === 'part' ? parseAmount(this.flow.partAmount) : parseAmount(this.flow.balance)
                account.rolloverFrom = `${this.rolloverProvider()} ${this.rolloverPlanLabel()} · requested`
                account.rolloverPending = { amount, from: `${this.rolloverProvider()} ${this.rolloverPlanLabel()}` }
                account.transactions.unshift({ date: todayNumeric(), type: 'Rollover in', desc: `${this.flow.method === 'direct' ? 'Direct rollover' : 'Rollover check'} requested from ${this.rolloverProvider()} ${this.rolloverPlanLabel()} (estimate)`, amount, status: 'waiting for funds' })
                account.isNew = false
                this.persist()
                this.flash('Rollover request saved. We’ll email you when the money arrives.')
                this.go('/dashboard/rollover')
            },

            // ---------- demo ----------
            switchScenario(id) {
                this.state = this.createState(id)
                this.dashTab = null
                this.persist()
                this.closeSheet('demoPanel')
                this.go('/')
            },
            flash(message) {
                this.toast = message
                clearTimeout(this._toastTimer)
                this._toastTimer = setTimeout(() => (this.toast = ''), 4200)
            },
        }
    }
})()
