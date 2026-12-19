import { createRequire } from "node:module";
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';

const { text } = buildSync({ entryPoints: ['src/uploader.ts'], bundle: true, write: false,
    format: 'cjs', platform: 'node', packages: 'external' }).outputFiles[0];
const mod = {};
let handle;
new Function('module', 'require', text)(mod, name => {
    if (name === 'obsidian') return { requestUrl: async req => handle(req) };
    if (name === 'electron') return {};
    return createRequire(import.meta.url)(name);
});
const uploader = new mod.exports.GoogleDriveUploader({ accessToken: 'test' });
const bytes = Uint8Array.from({ length: 8193 }, (_, i) => i % 256);
const upload = () => uploader.uploadFile(new File([bytes], 'test.jpg', { type: 'image/jpeg' }), 'album');
const ok = json => ({ status: 200, json });
for (const result of [{status: 503, json: {files: []}}, ok({}), ok({files: [{}]}),
    ok({files: [], incompleteSearch: true}), ok({files: [], nextPageToken: 'loop'})]) {
    const calls = [];
    handle = req => { calls.push(req.method); return result; };
    assert.equal(await upload(), null);
    assert.deepEqual(calls, result.json.nextPageToken ? ['GET','GET'] : ['GET']);
}
let searches = 0, creates = 0, uploads = 0;
handle = ({url, method, body}) => {
    if (url.includes('files?') && method === 'GET') {
        searches++;
        return ok(url.includes('pageToken=abc') ? {files: []} : {files: [], nextPageToken: 'abc'});
    }
    if (url.endsWith('/files')) { creates++; return ok({id: 'albumId'}); }
    if (url.includes('uploadType=')) {
        assert.ok(body.includes('"parents":["albumId"]'));
        assert.ok(body.includes(Buffer.from(bytes).toString('base64')));
        return ok({id: 'item' + ++uploads});
    }
    return ok({});
};
const results = await Promise.all([upload(), upload()]);
assert.deepEqual(results.map(r => r.fileId), ['item1','item2']);
assert.deepEqual([searches, creates, uploads], [2,1,2]);
