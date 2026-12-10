export type KeyInfo = {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
}

/**
 * Maps a keyboard event to a keypad key id (see keyToAction), or null when
 * the key is not a calculator key. Shortcuts with Ctrl, Cmd or Alt are left
 * to the browser.
 */
export function keyboardKeyToKeyId(event: KeyInfo): string | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null

  const { key } = event
  if (/^[0-9]$/.test(key)) return key
  switch (key) {
    case '.':
    case ',':
      return '.'
    case '+':
    case '-':
    case '*':
    case '/':
      return key
    case '=':
    case 'Enter':
      return '='
    case 'Escape':
      return 'clear'
    case 'Backspace':
      return 'backspace'
    default:
      return null
  }
}
