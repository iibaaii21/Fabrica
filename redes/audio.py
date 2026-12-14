import sys, json, numpy as np, soundfile as sf
sys.path.insert(0,'.'); import guiones
SR=24000; rng=np.random.default_rng(3)
def env(n,a=0.002,dcy=0.2):
    t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-t/dcy)
def kick():
    n=int(.35*SR); t=np.arange(n)/SR; f=50+120*np.exp(-t/0.04)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.001,0.12)
def hat(d=0.04):
    n=int(.08*SR); x=rng.normal(0,1,n); x=np.diff(x,prepend=0); return x*env(n,0.0005,d)*0.25
def clap():
    n=int(.2*SR); x=rng.normal(0,1,n)*env(n,0.001,0.06); return x*0.4
def bassnote(f,dur):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.sign(np.sin(2*np.pi*f*t))*0.5+np.sin(2*np.pi*f*t)
    return x*env(n,0.005,dur*0.6)*0.25
def music(dur,bpm=104):
    N=int(dur*SR); out=np.zeros(N+SR); beat=60/bpm; step=beat/4
    roots=[55,55,65.4,49]  # A, A, C, G
    i=0; t=0
    while t<dur:
        pos=int(t*SR); half=t>dur/2; bar=int(t/(beat*4)); s=i%16
        def add(x,g=1):
            e=min(len(out),pos+len(x)); out[pos:e]+=x[:e-pos]*g
        if s in (0,8) or (half and s==10): add(kick(),0.9)
        if s in (4,12): add(clap(),0.7 if half else 0.4)
        if s%2==0 or half: add(hat(0.02 if s%2 else 0.04),0.8)
        if s in (0,3,6,8,11,14): add(bassnote(roots[bar%4]*(2 if s in (6,14) else 1),step*2))
        i+=1; t+=step
    return out[:N]
def sfx(kind):
    n=int(0.5*SR); t=np.arange(n)/SR
    if kind=='whoosh':
        x=rng.normal(0,1,n); x=np.convolve(x,np.ones(30)/30,'same'); return x*np.sin(np.pi*np.minimum(t/0.35,1))**2*0.5
    if kind=='pop':
        f=600+900*np.exp(-t/0.02); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.001,0.05)*0.5
    if kind=='boom':
        n=int(1.2*SR); t=np.arange(n)/SR; x=rng.normal(0,1,n); x=np.convolve(x,np.ones(60)/60,'same')*3
        f=40+60*np.exp(-t/0.1); return (x+np.sin(2*np.pi*np.cumsum(f)/SR))*env(n,0.002,0.35)*0.9
    if kind=='stamp':
        x=rng.normal(0,1,n)*env(n,0.001,0.03); f=120; return (x+np.sin(2*np.pi*f*t)*env(n,0.001,0.08))*0.6
    if kind=='ding':
        return (np.sin(2*np.pi*1320*t)+0.5*np.sin(2*np.pi*1980*t))*env(n,0.002,0.18)*0.3
for gid in sys.argv[1:]:
    g=getattr(guiones,gid.upper()); tj=json.load(open(f"{g['id']}_t.json"))
    v,_=sf.read(f"{g['id']}_voz.wav"); dur=tj['dur']+1.2; N=int(dur*SR)
    voice=np.zeros(N); voice[:len(v)]=v
    m=music(dur)
    # ducking por envolvente de voz
    e=np.convolve(np.abs(voice),np.ones(2400)/2400,'same'); e=e/(e.max()+1e-9)
    m=m*(0.16-0.07*np.clip(e*3,0,1))*np.linspace(0.85,1.15,N)
    fx=np.zeros(N+SR*2)
    for (voz,sub,sc),(t0,t1) in zip(g['lines'],tj['times']):
        p=int(max(0,t0-0.08)*SR)
        def add(x,g=1,off=0):
            q=p+int(off*SR); fx[q:q+len(x)]+=x*g
        add(sfx('whoosh'),0.5)
        if sc.get('shake'): add(sfx('boom'),0.7)
        if sc.get('stamp'): add(sfx('stamp'),0.8,0.12)
        if sc['k'] in('icon','sloth','big'): add(sfx('pop'),0.5,0.05)
        if 'num' in sc or sc['k']=='bars': add(sfx('ding'),0.7,0.75)
    mix=voice*1.0+m+fx[:N]*0.6
    mix=mix/np.max(np.abs(mix))*0.95
    sf.write(f"{gid}_mix.wav",mix,SR)
    print(gid,'ok')
