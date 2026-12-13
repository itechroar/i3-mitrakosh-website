# Illustration and icon helpers shared by both sites. Everything is drawn in SVG, so no image files are needed.
ICONS = {
 'file': '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
 'users': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 4.5 5.5"/>',
 'wallet': '<path d="M3 7a2 2 0 0 1 2-2h12v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16.5" cy="13.5" r="1.3"/>',
 'shield': '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="m9 12 2 2 4-4"/>',
 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'check': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 'heart': '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
 'hand': '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5M10 11V4.5a1.5 1.5 0 0 1 3 0V11M13 11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5a5 5 0 0 1-4-2L3 14a1.5 1.5 0 0 1 2.4-1.8L7 14"/>',
 'chart': '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
 'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 'phone': '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
 'pin': '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
 'calendar': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 'book': '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 8h6"/>',
 'building': '<path d="M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 8h2M14 8h2M8 12h2M14 12h2"/>',
 'sprout': '<path d="M12 21v-8"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3.5 2.5-5.5 7-5.5 0 3.5-2.5 5.5-7 5.5z"/>',
 'receipt': '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 'inbox': '<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
 'headset': '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M19 20a4 4 0 0 1-4 2h-2"/>',
 'cart': '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h3l2.5 11h10L21 7H7"/>',
 'star': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 'bolt': '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
 'lock': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 'target': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
 'trend': '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 'award': '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',
 'sparkle': '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4"/>',
 'rocket': '<path d="M5 19c1-4 3-6 6-8m-3 3l-3 3m6-6c3-5 7-7 10-7 0 3-2 7-7 10m-3-3l3 3"/><circle cx="15" cy="9" r="1.3"/>',
 'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
}

def icon(name, size=24, cls='ic'):
    return f'<svg class="{cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'

def person(x, y, s=1.0, skin='#C98B62', shirt='#2F6F5E', hair='#2B1B14', kind='a'):
    """A simple standing figure, origin at its feet. Height about 150*s."""
    back = f'<path d="M-19 -118a19 19 0 0 1 38 0v26a8 8 0 0 1-8 8h-22a8 8 0 0 1-8-8z" fill="{hair}"/>' if kind == 'b' else ''
    if kind == 'a':
        front = f'<path d="M-16 -112a16 16 0 0 1 32 0v-3a16 16 0 0 0-32 0z" fill="{hair}"/><path d="M-16 -116a16 16 0 0 1 32 0c-8-4-24-4-32 0z" fill="{hair}"/>'
    elif kind == 'b':
        front = f'<path d="M-16 -114a16 16 0 0 1 32 0c-6-5-22-5-32 0z" fill="{hair}"/>'
    else:
        front = f'<ellipse cx="0" cy="-122" rx="16" ry="8" fill="{hair}"/>'
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<ellipse cx="0" cy="2" rx="30" ry="5" fill="#000" opacity=".12"/>'
            f'<rect x="-13" y="-48" width="11" height="48" rx="5" fill="#2A3350"/><rect x="2" y="-48" width="11" height="48" rx="5" fill="#2A3350"/>'
            f'{back}'
            f'<path d="M-24 -50v-30a16 16 0 0 1 16-16h16a16 16 0 0 1 16 16v30z" fill="{shirt}"/>'
            f'<rect x="-34" y="-92" width="11" height="40" rx="5.5" fill="{shirt}" transform="rotate(8 -28 -92)"/><rect x="23" y="-92" width="11" height="40" rx="5.5" fill="{shirt}" transform="rotate(-8 28 -92)"/>'
            f'<rect x="-5" y="-102" width="10" height="10" rx="4" fill="{skin}"/>'
            f'<circle cx="0" cy="-112" r="15" fill="{skin}"/>'
            f'{front}'
            f'<circle cx="-5" cy="-112" r="1.6" fill="#2B1B14"/><circle cx="5" cy="-112" r="1.6" fill="#2B1B14"/><path d="M-4 -105q4 3 8 0" stroke="#2B1B14" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
            f'</g>')

def card(x, y, w, h, body, fill='#fff', r=14, shadow=True):
    sh = '<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#14213D" flood-opacity=".16"/></filter>' if False else ''
    return (f'<g transform="translate({x} {y})"><rect width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="#0000000f"/>' + body + '</g>')

def text(x, y, t, size=12, weight=600, fill='#26323f', anchor='start', family='inherit'):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" font-family="{family}">{t}</text>'
