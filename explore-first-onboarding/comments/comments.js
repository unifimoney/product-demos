/**
 * Demo review comments, stored in Supabase. Right-click (or long-press) adds one.
 *
 * The page holds only the publishable key; the database functions check the review passcode on every call.
 * Comment text comes from reviewers, so it is only ever set as textContent.
 */
;(function () {
    const config = window.DEMO_COMMENTS
    const REVIEWER_KEY = 'umxDemoComments.reviewer'
    const FOCUS_KEY = 'umxDemoComments.focus'
    const LONG_PRESS_MS = 600
    const SCREEN = /^demo\/(explore\/index|fi-bank)\.html(\?scenario=[a-z0-9_-]+)?(#\/[A-Za-z0-9/_?=&-]*)?$/i
    // An id or <body>, then child steps only: nothing else from a comment reaches querySelector.
    const PIN = /^((?:body|#[A-Za-z][\w-]*)(?: > [a-z][a-z0-9-]*:nth-of-type\(\d{1,3}\)){0,40}) @ ([01](?:\.\d+)?),([01](?:\.\d+)?)$/
    const ROOT = new URL('../', document.currentScript.src)

    const readReviewer = () => {
        try {
            return JSON.parse(localStorage.getItem(REVIEWER_KEY))
        } catch (error) {
            console.warn('Demo comments: saved sign-in unreadable.', error.message)
            return null
        }
    }

    let reviewer = readReviewer()
    let comments = null

    const el = (tag, props = {}, ...children) => {
        const node = Object.assign(document.createElement(tag), props)
        node.append(...children.filter(Boolean))
        return node
    }

    const currentScreen = () => {
        const page = location.pathname.includes('/fi-bank') ? 'demo/fi-bank.html' : 'demo/explore/index.html'
        const scenario = window.UMX?.loadState().scenario
        return `${page}${scenario ? `?scenario=${scenario}` : ''}${location.hash.startsWith('#/') ? location.hash : ''}`
    }

    const parsePin = line => {
        const match = line?.match(PIN)
        return match ? { selector: match[1], x: Math.min(Number(match[2]), 1), y: Math.min(Number(match[3]), 1) } : null
    }

    const toComment = row => ({
        number: Number(row.id),
        text: row.body,
        screen: SCREEN.test(row.screen) ? row.screen : null,
        pin: parsePin(row.pin),
        author: row.author,
        created: row.created_at,
    })

    const signOut = () => {
        reviewer = null
        comments = null
        localStorage.removeItem(REVIEWER_KEY)
        render()
    }

    const rpc = async (name, args) => {
        const response = await fetch(`${config.url}/rest/v1/rpc/${name}`, {
            method: 'POST',
            headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({ passcode: reviewer?.passcode, ...args }),
        })
        if (response.ok) return response.status === 204 ? null : response.json()
        const { code } = await response.json().catch(() => ({}))
        if (code === '28000') {
            signOut()
            throw new Error('Wrong passcode.')
        }
        throw new Error(`Comments are unavailable (error ${response.status}). Try again.`)
    }

    const refresh = async () => {
        comments = (await rpc('demo_list_comments')).map(toComment)
        render()
    }

    const load = async () => {
        if (!reviewer) return
        status.textContent = 'Loading comments…'
        try {
            await refresh()
        } catch (error) {
            render()
            status.textContent = error.message
        }
    }

    const formatDate = value => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

    const commentBody = comment => [
        el('p', { className: 'dc-text', textContent: comment.text }),
        el('p', { className: 'dc-meta', textContent: `#${comment.number} · ${comment.author} · ${formatDate(comment.created)}` }),
    ]

    const button = (textContent, onClick, className = '') => {
        const node = el('button', { type: 'button', textContent, className })
        node.addEventListener('click', onClick)
        return node
    }

    const closeControls = (comment, ...extra) => {
        const hint = el('p', { className: 'dc-meta', role: 'status' })
        const actions = el('div', { className: 'dc-actions' })
        const setBusy = busy => actions.querySelectorAll('button').forEach(node => (node.disabled = busy))
        const close = (label, newStatus, className) =>
            button(
                label,
                async () => {
                    setBusy(true)
                    try {
                        await rpc('demo_close_comment', { comment_id: comment.number, new_status: newStatus, closed_by: reviewer?.name })
                    } catch (error) {
                        hint.textContent = error.message
                        return setBusy(false)
                    }
                    card.close()
                    await load()
                },
                className,
            )
        actions.append(close('Resolve', 'resolved', 'dc-resolve'), close('Reject', 'rejected', 'dc-reject'), ...extra.filter(Boolean))
        return el('div', {}, actions, hint)
    }

    const commentItem = comment =>
        el('li', {}, ...commentBody(comment), closeControls(comment, comment.screen && button('Show on screen', () => goTo(comment), 'dc-link')))

    const under = (x, y) => document.elementsFromPoint(x, y).find(node => !node.closest('.dc-ui'))

    const selectorFor = element => {
        const path = []
        let node = element
        while (node && node !== document.body) {
            if (/^[A-Za-z][\w-]*$/.test(node.id) && document.querySelectorAll(`#${node.id}`).length === 1) return [`#${node.id}`, ...path].join(' > ')
            const siblings = [...node.parentElement.children].filter(child => child.localName === node.localName)
            path.unshift(`${node.localName}:nth-of-type(${siblings.indexOf(node) + 1})`)
            node = node.parentElement
        }
        return ['body', ...path].join(' > ')
    }

    // Only the wording of headings and controls is saved, not values typed into the demo.
    const describe = element => {
        const control = element.closest('h1, h2, h3, h4, button, a, label, legend, th, [role="tab"]')
        const text = (control?.innerText || '').replace(/[\s`]+/g, ' ').trim().slice(0, 80)
        return text ? `${control.localName} “${text}”` : element.localName
    }

    const pointOf = pin => {
        const element = document.querySelector(pin.selector)
        if (!element?.getClientRects().length) return null
        const rect = element.getBoundingClientRect()
        return { element, x: rect.left + rect.width * pin.x, y: rect.top + rect.height * pin.y }
    }

    const placePins = () => {
        const screen = currentScreen()
        const wanted = new Map((comments || []).filter(c => c.pin && c.screen === screen).map(c => [c.number, c]))
        pins.forEach((pin, number) => {
            if (wanted.has(number)) return
            pin.remove()
            pins.delete(number)
        })
        wanted.forEach((comment, number) => {
            if (!pins.has(number)) {
                const pin = button(String(number), () => showCard(comments.find(c => c.number === number)), 'dc-pin dc-ui')
                pin.ariaLabel = `Comment ${number}`
                pins.set(number, pin)
                document.body.append(pin)
            }
            const pin = pins.get(number)
            const point = pointOf(comment.pin)
            const top = point && under(point.x, point.y)
            // Hidden while off screen or covered, for example by the sticky header.
            pin.hidden = !top || !(point.element.contains(top) || top.contains(point.element))
            if (!pin.hidden) Object.assign(pin.style, { left: `${point.x}px`, top: `${point.y}px` })
        })
    }

    const openCard = (title, point, ...content) => {
        card.ariaLabel = title
        card.replaceChildren(el('header', {}, el('h2', { textContent: title }), button('×', () => card.close(), 'dc-close')), ...content.filter(Boolean))
        if (!card.open) card.show()
        const clamp = (value, size, limit) => Math.max(12, Math.min(value, limit - size - 12))
        const x = point ? point.x + 18 : (window.innerWidth - card.offsetWidth) / 2
        const y = point ? point.y + 18 : (window.innerHeight - card.offsetHeight) / 2
        card.style.setProperty('--dc-x', `${clamp(x, card.offsetWidth, window.innerWidth)}px`)
        card.style.setProperty('--dc-y', `${clamp(y, card.offsetHeight, window.innerHeight)}px`)
    }

    const showCard = comment => {
        draft.hidden = true
        const point = comment.pin && comment.screen === currentScreen() ? pointOf(comment.pin) : null
        const missing = comment.pin && !point && el('p', { className: 'dc-meta', textContent: 'The pinned spot isn’t visible on this screen right now.' })
        openCard(`Comment #${comment.number}`, point, ...commentBody(comment), missing, closeControls(comment))
    }

    const compose = (target, point) => {
        const input = el('textarea', { id: 'dc-input', rows: 3, maxLength: 1500, required: true, placeholder: 'What should change here?' })
        const hint = el('p', { className: 'dc-meta', textContent: 'Everyone with the review passcode can see this. Don’t include personal or confidential information.' })
        const submit = el('button', { type: 'submit', className: 'dc-primary', textContent: 'Add comment' })
        const form = el('form', {}, el('label', { htmlFor: 'dc-input', textContent: `On ${target.element}` }), input, hint, submit)
        form.addEventListener('submit', async event => {
            event.preventDefault()
            const text = input.value.trim()
            if (!text) return input.focus()
            submit.disabled = true
            try {
                await rpc('demo_add_comment', { ...target, author: reviewer?.name, body: text, viewport: `${window.innerWidth}x${window.innerHeight}` })
            } catch (error) {
                hint.textContent = error.message
                submit.disabled = false
                return
            }
            card.close()
            await load()
        })
        openCard('New comment', point, form)
        draft.hidden = false
        Object.assign(draft.style, { left: `${point.x}px`, top: `${point.y}px` })
        input.focus()
    }

    // `then` replaces or closes the sign-in card itself: closing it first would also hide the new draft pin.
    const signIn = (then, point) => {
        const name = el('input', { id: 'dc-name', required: true, maxLength: 60, autocomplete: 'name' })
        const passcode = el('input', { id: 'dc-passcode', type: 'password', required: true, autocomplete: 'off' })
        const hint = el('p', { className: 'dc-meta', role: 'status' })
        const form = el(
            'form',
            {},
            el('label', { htmlFor: 'dc-name', textContent: 'Your name' }),
            name,
            el('label', { htmlFor: 'dc-passcode', textContent: 'Review passcode' }),
            passcode,
            hint,
            el('button', { type: 'submit', className: 'dc-primary', textContent: 'Continue' }),
        )
        form.addEventListener('submit', async event => {
            event.preventDefault()
            if (!name.value.trim()) return name.focus()
            reviewer = { name: name.value.trim(), passcode: passcode.value }
            try {
                await refresh()
            } catch (error) {
                reviewer = null
                hint.textContent = error.message
                return
            }
            localStorage.setItem(REVIEWER_KEY, JSON.stringify(reviewer))
            then()
        })
        openCard('Sign in to comment', point, form)
        name.focus()
    }

    const withReviewer = (action, point) => (reviewer ? action() : signIn(action, point))

    const commentAt = (x, y) => {
        const node = under(x, y)
        let element = node?.closest('svg')?.parentElement ?? node
        if (!element || element === document.documentElement) element = document.body
        const rect = element.getBoundingClientRect()
        const fraction = (offset, size) => (size ? Math.min(Math.max(offset / size, 0), 1) : 0.5).toFixed(3)
        const pin = `${selectorFor(element)} @ ${fraction(x - rect.left, rect.width)},${fraction(y - rect.top, rect.height)}`
        const target = { screen: currentScreen(), pin, element: describe(element) }
        withReviewer(() => compose(target, { x, y }), { x, y })
    }

    // Demo pop-ups cover the comment box, and the comment UI needs the browser's own menu for pasting.
    const canCommentOn = target => !target.closest('.dc-ui, dialog')

    let press = null
    let pressed = false
    const cancelPress = () => {
        clearTimeout(press?.timer)
        press = null
    }

    // Shift + right-click keeps the browser menu.
    const onContextMenu = event => {
        if ((event.shiftKey && event.button === 2) || !canCommentOn(event.target)) return
        event.preventDefault()
        cancelPress()
        commentAt(event.clientX, event.clientY)
    }

    // iOS Safari has no contextmenu event for touch, so a long press is timed here.
    const onTouchStart = event => {
        cancelPress()
        pressed = false
        if (event.touches.length !== 1 || !canCommentOn(event.target)) return
        const { clientX: x, clientY: y } = event.touches[0]
        const timer = setTimeout(() => {
            press = null
            pressed = true
            commentAt(x, y)
        }, LONG_PRESS_MS)
        press = { x, y, timer }
    }

    const onTouchMove = event => {
        const { clientX, clientY } = event.touches[0]
        if (press && Math.hypot(clientX - press.x, clientY - press.y) > 10) cancelPress()
    }

    const onTouchEnd = event => {
        cancelPress()
        // Stops the finger lifting after a long press from also clicking what is underneath.
        if (pressed && event.cancelable) event.preventDefault()
        pressed = false
    }

    // Waits for the demo to render the comment's screen, then scrolls to the pin and opens it.
    const reveal = (comment, deadline = Date.now() + 8000) => {
        const ready = currentScreen() === comment.screen && (!comment.pin || pointOf(comment.pin))
        if (!ready && Date.now() < deadline) return setTimeout(reveal, 200, comment, deadline)
        if (ready && comment.pin) pointOf(comment.pin).element.scrollIntoView({ block: 'center', behavior: 'instant' })
        showCard(comment)
        placePins()
    }

    const goTo = comment => {
        panel.close()
        card.close()
        const url = new URL(comment.screen, ROOT)
        const here = currentScreen()
        // Same page and scenario: change only the route, so demo progress is kept.
        if (here.split('#')[0] === comment.screen.split('#')[0]) {
            if (here === comment.screen) return reveal(comment)
            location.hash = url.hash
            // Wait for the new route: the old view is still rendered and hashchange has not fired yet.
            return setTimeout(reveal, 300, comment)
        }
        // The app applies ?scenario= itself; the FI page only reads saved state.
        const scenario = url.searchParams.get('scenario')
        if (scenario && url.pathname.endsWith('fi-bank.html')) window.UMX.saveState(window.UMX.createState(scenario))
        sessionStorage.setItem(FOCUS_KEY, comment.number)
        const sameDocument = url.pathname === location.pathname && url.search === location.search
        location.assign(url)
        if (sameDocument) location.reload()
    }

    const render = () => {
        status.textContent = ''
        const open = comments || []
        fab.textContent = open.length ? `Comments (${open.length})` : 'Comments'
        list.replaceChildren(...open.map(commentItem))
        if (comments && !open.length) status.textContent = 'No unresolved comments.'
        placePins()
    }

    const status = el('p', { className: 'dc-meta', role: 'status' })
    const list = el('ul')
    const closePanel = button('×', () => panel.close(), 'dc-close')
    closePanel.ariaLabel = 'Close comments'

    const panel = el(
        'dialog',
        { className: 'dc-panel dc-box dc-ui', ariaLabel: 'Unresolved comments' },
        el('header', {}, el('h2', { textContent: 'Comments' }), closePanel),
        el('p', { className: 'dc-meta', textContent: 'Right-click (or long-press) anywhere on a screen to add one.' }),
        button('Refresh', load, 'dc-link'),
        status,
        list,
    )

    const card = el('dialog', { className: 'dc-card dc-box dc-ui' })
    const pins = new Map()
    const draft = el('span', { className: 'dc-pin dc-draft dc-ui', textContent: '+', hidden: true })
    card.addEventListener('close', () => {
        draft.hidden = true
    })

    const openPanel = () => {
        card.close()
        panel.showModal()
        render()
        load()
    }

    const fab = button('Comments', () => withReviewer(openPanel, null), 'dc-fab dc-ui')
    fab.setAttribute('aria-haspopup', 'dialog')

    document.body.append(fab, panel, card, draft)

    document.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: true })
    document.addEventListener('touchend', onTouchEnd)
    document.addEventListener('touchcancel', cancelPress)
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') card.close()
    })
    window.addEventListener('scroll', placePins, { capture: true, passive: true })
    window.addEventListener('resize', placePins)
    window.addEventListener('hashchange', () => card.close())
    // The demo renders and re-renders without events to hook, so pins are re-placed on a timer.
    setInterval(placePins, 300)

    load().then(() => {
        const number = Number(sessionStorage.getItem(FOCUS_KEY))
        sessionStorage.removeItem(FOCUS_KEY)
        const comment = comments?.find(c => c.number === number)
        if (comment) reveal(comment)
    })
})()
