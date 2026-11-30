import sys
f='app/fotos-canva/CANVA-SALA21.md'
md=open(f,encoding='utf8').read()
lin=f'| {sys.argv[1]} | https://www.canva.com/M/{sys.argv[2]} |\n'
i=md.index('\n## Baixar para o app')
md=md[:i].rstrip('\n')+'\n'+lin+md[i:]
open(f,'w',encoding='utf8').write(md)
import re;print(len(re.findall(r'\.(png|jpg) \|',md)))
