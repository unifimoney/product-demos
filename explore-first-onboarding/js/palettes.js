// Color palettes used by the explore-first onboarding demo (light and dark variants).
const colorPalettes = {
    default: {
        name: 'Vibrant Green',
        light: {
            primary: '#86B324',
            primaryDark: '#5B8B18',
            secondary: '#A8D948',
            secondaryDark: '#7CB030',
            accent: '#5A9BB5',
            success: '#10B981',
            warning: '#F59E0B',
            danger: '#EF4444',
            background: '#F8FAFB',
            surface: '#FFFFFF',
            text: '#111827',
            textSecondary: '#6B7280',
            border: '#E5E7EB',
        },
        dark: {
            primary: '#A8D948',
            primaryDark: '#86B324',
            secondary: '#5B8B18',
            secondaryDark: '#4A7314',
            accent: '#A4C2D5',
            success: '#10B981',
            warning: '#F59E0B',
            danger: '#EF4444',
            background: '#1A2328',
            surface: '#243138',
            text: '#E8F0F3',
            textSecondary: '#B8CDD5',
            border: '#FFFFFF',
        },
    },
    ffb: {
        name: 'Navy & Red',
        light: {
            primary: '#1c315f',
            primaryDark: '#152549',
            secondary: '#ec2226',
            secondaryDark: '#c01b1e',
            accent: '#5A7BA5',
            success: '#10B981',
            warning: '#F59E0B',
            danger: '#EF4444',
            background: '#F8FAFB',
            surface: '#FFFFFF',
            text: '#111827',
            textSecondary: '#6B7280',
            border: '#E5E7EB',
        },
        dark: {
            primary: '#2e4d8a',
            primaryDark: '#1c315f',
            secondary: '#ec2226',
            secondaryDark: '#f03438',
            accent: '#7A9BC5',
            success: '#10B981',
            warning: '#F59E0B',
            danger: '#EF4444',
            background: '#0F1419',
            surface: '#1A2330',
            text: '#E8F0F3',
            textSecondary: '#B8CDD5',
            border: '#FFFFFF',
        },
    },
    rcu: {
        name: 'Red & Gold',
        light: {
            primary: '#F20530',
            primaryDark: '#C10426',
            secondary: '#F2C12E',
            secondaryDark: '#D9A826',
            accent: '#E06060',
            success: '#10B981',
            warning: '#F59E0B',
            danger: '#EF4444',
            background: '#F8FAFB',
            surface: '#FFFFFF',
            text: '#111827',
            textSecondary: '#6B7280',
            border: '#E5E7EB',
        },
        dark: {
            primary: '#FF1A47',
            primaryDark: '#F20530',
            secondary: '#F2C12E',
            secondaryDark: '#FFD54F',
            accent: '#FF7A7A',
            success: '#10B981',
            warning: '#F59E0B',
            danger: '#EF4444',
            background: '#1A0A0F',
            surface: '#2B1218',
            text: '#F3E8EA',
            textSecondary: '#D5B8BE',
            border: '#FFFFFF',
        },
    },
}

// Accepts a palette object or the name of a palette above.
function applyPalette(paletteNameOrObject = 'default') {
    const palette = typeof paletteNameOrObject === 'object' && paletteNameOrObject !== null ? paletteNameOrObject : colorPalettes[paletteNameOrObject] || colorPalettes.default

    const isDark = document.documentElement.classList.contains('dark')
    const colors = isDark ? palette.dark : palette.light

    const root = document.documentElement
    Object.entries(colors).forEach(([key, value]) => {
        root.style.setProperty(`--color-${key}`, value)

        if (key === 'success') {
            const hex = value.replace('#', '')
            const r = parseInt(hex.substr(0, 2), 16)
            const g = parseInt(hex.substr(2, 2), 16)
            const b = parseInt(hex.substr(4, 2), 16)
            root.style.setProperty('--color-success-rgb', `${r}, ${g}, ${b}`)
        }
    })
}

window.colorPalettes = colorPalettes
window.applyPalette = applyPalette

applyPalette('default')
