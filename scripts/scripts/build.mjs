
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const out=process.argv.includes('--in-place')?root:join(root,'dist');
const get=f=>readFileSync(join(root,f),'utf8');

const previous=JSON.parse(get('version.json')).version;
const normalize=s=>s.replaceAll(previous,'__BUILD_VERSION__');

const page=normalize(get('index.html'));
const sw=normalize(get('sw.js'));

const hash=createHash('sha256').update(page).update(sw);

for(const f of ['manifest.webmanifest','icon-192.png','icon-512.png'])
  hash.update(readFileSync(join(root,f)));

const version=hash.digest('hex').slice(0,20);

mkdirSync(out,{recursive:true});

for(const [f,content] of Object.entries({
  'index.html':page.replaceAll('__BUILD_VERSION__',version),
  'sw.js':sw.replaceAll('__BUILD_VERSION__',version),
  'version.json':JSON.stringify({version,vehicleSearchVersion:14})
})) writeFileSync(join(out,f),content);

if(out!==root)
  for(const f of ['manifest.webmanifest','icon-192.png','icon-512.png','.nojekyll'])
    copyFileSync(join(root,f),join(out,f));

console.log('Diesel Average build: '+version);
