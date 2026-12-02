// Returns index.html with game.css and game.js inlined again, exactly as the single-file game used to read.
// Tests search this text for function bodies and styles, so they work the same before and after the split.
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..','..');
module.exports=function gameSource(){
 const read=file=>fs.readFileSync(path.join(root,file),'utf8');
 let html=read('index.html');
 if(html.includes('<link rel="stylesheet" href="game.css">'))html=html.replace('<link rel="stylesheet" href="game.css">',()=>'<style>\n'+read('game.css')+'</style>');
 if(html.includes('<script src="game.js"></script>'))html=html.replace('<script src="game.js"></script>',()=>'<script>\n'+read('game.js')+'</script>');
 return html;
};
