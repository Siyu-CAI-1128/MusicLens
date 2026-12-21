const ts=require('typescript'),fs=require('node:fs')
for(const name of ['quiz','animalStories']){
 const input=fs.readFileSync('src/lib/'+name+'.ts','utf8')
 fs.writeFileSync('wechat/'+name+'.js',ts.transpileModule(input,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2017}}).outputText)
}
