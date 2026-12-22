const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

const { nodes, connections } = JSON.parse(readFileSync(
  'n8n/workflows/Conversational Document Intelligence Agent.json', 'utf8'));

test('workflow has no credential references', () => {
  for (const node of nodes) assert.equal(node.credentials, undefined, node.name);
});

test('each search tool filters by its own filename', () => {
  const expected = {
    'Weidmüller Postgres PGVector Store': 'weidmuller_konzern_2021.pdf',
    'Kärcher Postgres PGVector Store': 'kaercher_konzern_2021.pdf',
    'Class Postgres PGVector Store1': 'class_konzern_2021.pdf',
  };
  const tools = nodes.filter(node => node.parameters.mode === 'retrieve-as-tool');
  assert.equal(tools.length, Object.keys(expected).length);
  for (const { name, parameters } of tools) {
    assert.ok(connections[name].ai_tool.flat().some(edge => edge.node === 'AI Agent'));
    assert.deepEqual(parameters.options.metadata.metadataValues,
      [{ name: 'filename', value: expected[name] }], name);
  }
});
