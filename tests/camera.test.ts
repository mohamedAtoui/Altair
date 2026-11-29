import test from 'node:test';
import assert from 'node:assert/strict';
import { acquireCameraStream, getCameraStream, releaseCameraStream } from '../src/lib/cameraStream';

test('denied camera access leaves no stream and allows a later retry', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let stopped = false;
  try {
    Object.defineProperty(globalThis, 'navigator', {configurable:true, value:{mediaDevices:{getUserMedia: async () => {
      const error = new Error('permission denied'); error.name = 'NotAllowedError'; throw error;
    }}}});
    await assert.rejects(acquireCameraStream(), {name:'NotAllowedError'});
    assert.equal(getCameraStream(), null);
    const stream = {active:true, getTracks:() => [{stop:() => {stopped=true;}}]};
    Object.defineProperty(globalThis, 'navigator', {configurable:true, value:{mediaDevices:{getUserMedia: async () => stream}}});
    assert.equal(await acquireCameraStream(), stream);
    releaseCameraStream();
    assert.ok(stopped);
    assert.equal(getCameraStream(), null);
  } finally {
    releaseCameraStream();
    if (original) Object.defineProperty(globalThis, 'navigator', original);
  }
});
