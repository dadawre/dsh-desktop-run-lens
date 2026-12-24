import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Exercise the shipped client without adding test exports to the Desktop bundle.
const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
const React = { memo: fn => fn, createElement: (type, props, ...children) => ({ type, props, children }) }
let render
const loader = { load({ factory }) { render = factory(() => React).FlowNodeCard } }
runInNewContext(source.replace('exports.apply = apply', 'exports.FlowNodeCard = FlowNodeCard'), {
  window: { __ModuleLoader__: loader }
})

for (const id of ['end', 'agent:child:end']) {
  test('empty end node: ' + id, () => {
    const card = render({ node: { id, kind: 'end', turn: null, x: 42 } })
    assert.equal(card.type, 'div')
    assert.equal(card.props.style.left, 42)
    assert.equal(card.children[0].children[0], '暂无回合记录')
  })
}

test('end node with a turn still opens the inspector', () => {
  let clicked
  const card = render({ node: { id: 'end', kind: 'end', turn: { durationMs: 5 } },
    onSelect: id => { clicked = id } })
  assert.equal(card.type, 'button')
  card.props.onClick()
  assert.equal(clicked, 'end')
})
