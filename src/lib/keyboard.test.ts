import { describe, expect, it } from 'vitest'
import { keyToAction } from './calculator'
import { keyboardKeyToKeyId } from './keyboard'

const id = (key: string, mods: object = {}) => keyboardKeyToKeyId({ key, ...mods })

describe('keyboardKeyToKeyId', () => {
  it('maps digits', () => {
    for (const d of '0123456789') expect(id(d)).toBe(d)
  })

  it('maps the decimal point from "." and ","', () => {
    expect(id('.')).toBe('.')
    expect(id(',')).toBe('.')
  })

  it('maps operators', () => {
    expect(id('+')).toBe('+')
    expect(id('-')).toBe('-')
    expect(id('*')).toBe('*')
    expect(id('/')).toBe('/')
  })

  it('maps Enter and "=" to equals', () => {
    expect(id('Enter')).toBe('=')
    expect(id('=')).toBe('=')
  })

  it('maps Escape to clear', () => {
    expect(id('Escape')).toBe('clear')
  })

  it('maps Backspace', () => {
    expect(id('Backspace')).toBe('backspace')
  })

  it('ignores other keys', () => {
    for (const key of ['a', 'x', ' ', 'Tab', 'Shift', 'Delete', 'ArrowUp', 'F5', '10', '']) {
      expect(id(key)).toBeNull()
    }
  })

  it('leaves browser shortcuts alone', () => {
    expect(id('c', { ctrlKey: true })).toBeNull()
    expect(id('5', { ctrlKey: true })).toBeNull()
    expect(id('+', { ctrlKey: true })).toBeNull()
    expect(id('-', { metaKey: true })).toBeNull()
    expect(id('Backspace', { altKey: true })).toBeNull()
  })

  it('only produces ids the calculator understands', () => {
    const keys = [...'0123456789.,+-*/='].concat(['Enter', 'Escape', 'Backspace'])
    for (const key of keys) {
      const keyId = id(key)
      expect(keyId).not.toBeNull()
      expect(keyToAction(keyId!)).not.toBeNull()
    }
  })
})
