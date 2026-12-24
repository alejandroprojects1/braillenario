# Confere o braille das fases contra duas fontes independentes: nomes Unicode e tabela portuguesa do liblouis
import json,unicodedata as u,subprocess,re,sys
d=json.load(open('fases.json')); A={**d['alfabeto'],**d['acentos']}; er=0
def louis(t):
    r=subprocess.run(['lou_translate','-f','unicode.dis,'+sys.argv[1]],input=t+'\n',capture_output=True,text=True); 
    if r.returncode: raise SystemExit(r.stderr)
    return r.stdout.strip()
for l,p in A.items():
    s=sum(2**(int(k)-1) for k in p); c=chr(0x2800+s); nome=u.name(c); lo=louis(l)
    if re.findall(r'\d+$',nome)!=[p] or lo!=c: er+=1; print('ERRO',l,p,nome,lo)
for f in d['fases']:
    for w in filter(None,(f['palavra'],f.get('montada'))):
        c=''.join(chr(0x2800+sum(2**(int(k)-1) for k in A[l])) for l in w); lo=louis(w); er+=c!=lo
        print(f['mundo'],f['fase'],w,c,lo,[sum(2**(int(k)-1) for k in A[l]) for l in w],'ok' if c==lo else 'ERRO')
    if f['tipo']=='vire': assert all(set(A[l])<=set('1245') for l in f['palavra'])
    if 'montada' in f:
        n=sum(len(set(A[a])^set(A[b])) for a,b in zip(f['palavra'],f['montada'])); print('tampinhas erradas:',n); er+=n!=1
print(len(A),'letras,',er,'erros'); sys.exit(er>0)
