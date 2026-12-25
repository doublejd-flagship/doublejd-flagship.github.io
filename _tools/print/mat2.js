const QRCode=require('/opt/node22/lib/node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode');
const L=require('/opt/node22/lib/node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode/QRErrorCorrectLevel');
const q=new QRCode(+process.argv[3],L[process.argv[4]||'M']);q.addData(process.argv[2]);q.make();
const n=q.getModuleCount();const m=[];for(let r=0;r<n;r++){let s='';for(let c=0;c<n;c++)s+=q.isDark(r,c)?'1':'0';m.push(s)}
console.log(JSON.stringify(m));
