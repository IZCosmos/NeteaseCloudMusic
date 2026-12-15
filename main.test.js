const assert = require('assert')
const main = require('./main')

describe('methods in server.js', () => {
  it('has serveNcmApi', () => {
    assert.strictEqual(typeof main.serveNcmApi, 'function')
  })

  it('has getModulesDefinitions', () => {
    assert.strictEqual(typeof main.getModulesDefinitions, 'function')
  })
})

describe('methods in module', () => {
  it('has activate_init_profile', () => {
    assert.strictEqual(typeof main.activate_init_profile, 'function')
  })
})

describe('PAC proxy compatibility', () => {
  it('loads the agent and evaluates a local PAC rule without network access', async () => {
    const axios = require('axios').default
    const request = require('./util/request')
    const original = axios.defaults.adapter
    const rule = 'function FindProxyForURL() { return "DIRECT"; }'
    let agent
    try {
      axios.defaults.adapter = async (config) => {
        assert.strictEqual(config.httpAgent, config.httpsAgent)
        agent = config.httpAgent
        return { status: 200, data: { code: 200 }, headers: {} }
      }
      await request(
        '/test',
        {},
        {
          domain: 'http://localhost',
          crypto: 'api',
          proxy:
            'pac+data:application/x-ns-proxy-autoconfig,' +
            encodeURIComponent(rule),
        },
      )
      const resolve = await agent.getResolver()
      assert.strictEqual(await resolve('http://localhost/'), 'DIRECT')
    } finally {
      axios.defaults.adapter = original
      agent?.destroy()
    }
  })
})
