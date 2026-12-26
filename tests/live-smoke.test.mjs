import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getReleaseSnapshot } from '../src/lib/release-service.mjs';

const runLive = process.env.RUN_LIVE_SMOKE === '1';

describe('Live GitHub Release Manifest Smoke Test', { skip: !runLive }, () => {
  it('fetches live manifests from renomerx/omiipulse-releases', async () => {
    const snap = await getReleaseSnapshot({ bypassCache: true, timeoutMs: 8000 });
    assert.equal(snap.availabilityState, 'available');
    assert.ok(snap.primary);
    assert.ok(snap.primary.apkUrl.startsWith('https://github.com/renomerx/omiipulse-releases/releases/download/'));
    assert.match(snap.primary.sha256, /^[a-f0-9]{64}$/);
  });
});
