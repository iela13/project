const{chromium}=require('playwright'),fs=require('fs'),p=require('path');
(async()=>{const b=await chromium.launch(),g=await b.newPage();g.on('pageerror',e=>console.log('ERR',e.message));await g.setContent('<body></body>');await g.addScriptTag({path:p.join(__dirname,'art.js')});
const only=process.argv.slice(2);for(const n of await g.evaluate('names')){if(only.length&&!only.includes(n))continue;try{const d=await g.evaluate(n=>render(n),n);fs.writeFileSync(p.join(__dirname,'../img',n),Buffer.from(d.split(',')[1],'base64'))}catch(e){console.log(n,e.message)}}await b.close()})();
