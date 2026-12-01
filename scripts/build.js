import {cpSync,mkdirSync,writeFileSync} from 'node:fs'
mkdirSync('dist',{recursive:true});cpSync('site','dist',{recursive:true});cpSync('docs','dist/docs',{recursive:true});writeFileSync('dist/.nojekyll','')
