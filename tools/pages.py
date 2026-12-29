"""Main site pages (home, projects, lab, photography, 404). tools/build.mjs runs this first; you rarely call it yourself.
Reusable parts: nav(), head(), card(), case(), pic(). A new project is one case(...) call plus one card(...)."""
import re,os,json
B='https://portfolio.kronos-nexus.com'
NAV=[('Projects','/projects/','/#work'),('Lab','/lab/','/#lab'),('Skills','/#skills','/#skills'),('Timeline','/#path','/#path'),('Contact','/#contact','/#contact')]
def nav(cur,home=False):
    a=''.join(f'<a href="{h if home else u}"{" aria-current=page" if u==cur else ""}>{n}</a>' for n,u,h in NAV)
    return f'<a class="skip" href="#main">Skip to content</a>\n<nav aria-label="Primary"><div class="w"><a class="home" href="/">Jeevan P Rai</a>{a}<i aria-hidden="true"></i><a href="/blog/">Writing</a><a href="/metal/">To the Metal</a><button type="button" data-palette><span class="dk">Search ⌘K</span><span class="mb">Menu</span></button></div></nav>'
FOOT='''<footer class="foot"><span>© 2026 Jeevan P Rai</span><a href="/projects/">Projects</a><a href="/lab/">Lab</a><a href="/blog/">Writing</a><a href="/metal/">To the Metal</a><a href="/photography/">Photography</a><a href="https://www.instagram.com/jeevan.__.rai/">Instagram</a><a href="/blog/feed.xml">RSS</a></footer>'''
def head(title,desc,path,ld,img='/assets/img/og/home.jpg',extra='',typ='website'):
    j=json.dumps(ld,ensure_ascii=False,indent=1)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="author" content="Jeevan P Rai">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#1c2127">
<link rel="canonical" href="{B}{path}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Jeevan P Rai: Writing" href="/blog/feed.xml">
<meta property="og:type" content="{typ}">
<meta property="og:site_name" content="Jeevan P Rai">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{B}{path}">
<meta property="og:image" content="{B}{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{B}{img}">
<link rel="preload" href="/assets/fonts/red-hat-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/red-hat-text.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css">
<script type="module" src="/assets/js/site.js"></script>{extra}
<script type="application/ld+json">
{j}
</script>
</head>
<body>
'''
def page(path,h,body,cur=None,home=False):
    if 'id="out"' in body or 'data-gh' in body: h=h.replace('</head>','<script type="module" src="/assets/js/home.js"></script>\n</head>')
    f=path.strip('/'); f=(f+'/' if f else '')+'index.html' if not path.endswith('.html') else path.strip('/')
    os.makedirs(os.path.dirname(f) or '.',exist_ok=True)
    open(f,'w').write(h+nav(cur,home)+'\n<main id="main">\n'+body.strip()+'\n</main>\n'+FOOT+'\n</body>\n</html>\n')
ME={"@type":"Person","@id":B+"/#me","name":"Jeevan P Rai","url":B+"/","image":B+"/blog/img/jeevan.jpg","jobTitle":"Full-Stack Developer and DevOps Engineer","worksFor":{"@type":"Organization","name":"Adroitx Limited"},"alumniOf":{"@type":"CollegeOrUniversity","name":"KVG College of Engineering, Sullia"},"knowsLanguage":["Tulu","Kannada","English"],"knowsAbout":["Systems engineering","Platform engineering","DevOps","Networking","Virtualisation","Applied machine learning","Computer vision","Flutter","Self-hosting"],"sameAs":["https://github.com/Jeevan-Rai","https://www.linkedin.com/in/jeevanprai","https://pub.dev/packages/fetch_pages","https://www.instagram.com/jeevan.__.rai/"]}
REF={"@id":B+"/#me"}
def crumbs(*x): return {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":B+u} for i,(n,u) in enumerate((('Home','/'),)+x)]}
G=lambda *a:{"@context":"https://schema.org","@graph":list(a)}
def svg(i,vb,cls=''): return f'<svg id="{i}" viewBox="{vb}" aria-hidden="true"{cls}></svg>'
KS=open('assets/js/kronos.js').read(); KS=KS[KS.index('export const STORIES'):KS.index('export default')]
KL=re.findall(r"id: '(\w+)', label: '([^']+)'",KS); KF=re.findall(r"\['[\w]+', '[^']+', '([^']+)'\]",KS.split('] },')[0]); assert len(KL)==6 and len(KF)==5,(KL,KF)
KTABS=''.join(f'<button role="tab" id="k-{a}" aria-controls="k-panel" aria-selected="{"true" if i==0 else "false"}" type="button">{b}</button>' for i,(a,b) in enumerate(KL)); KSTEPS=''.join(f'<li><button type="button">{x}</button></li>' for x in KF)
KR='''<div class="kronos" id="kronos" data-scene="kronos"><svg role="img" aria-label="Map of the Kronos-Nexus homelab. An OpenWrt router joins the internet, a laptop, a phone, smart devices, admin pages and a Proxmox machine running Pi-hole, unbound, Nginx, Gitea, Docker and TrueNAS."></svg><button class="pause" type="button" data-motion>Pause motion</button><div class="k-ui"><div class="k-tabs" role="tablist" aria-label="Choose a story">'''+KTABS+'''</div><div class="k-panel" id="k-panel" role="tabpanel" aria-label="What happens, step by step"><ol class="k-steps">'''+KSTEPS+'''</ol></div></div></div>'''
RULES='''<div class="rules" data-art><div>'''+svg('p0','0 0 240 110')+'''<h3>Admin only over VPN</h3><p>Nothing that controls the lab answers without a WireGuard key.</p></div><div>'''+svg('p1','0 0 240 110')+'''<h3>Closed by default</h3><p>Networks can’t reach each other unless a rule says so.</p></div><div>'''+svg('p2','0 0 240 110')+'''<h3>Built to fail softly</h3><p>When one part goes down, the house keeps working.</p></div><div>'''+svg('p3','0 0 240 110')+'''<h3>Keep what I depend on</h3><p>Code, files and DNS live on machines I can reach out and touch.</p></div></div>'''
def step(n,h,p,pills): return f'<section class="step" aria-labelledby="l{n}"><h3 id="l{n}">{h}</h3><p>{p}</p><div class="demo"{" data-art" if n==0 else ""}>{svg(f"g{n}","0 0 460 190")}</div><div class="pills">'+''.join(f'<span>{x}</span>' for x in pills)+'</div></section>'
def card(cls,i,vb,h,p,s,url=None,pills=''):
    t=f'<a href="{url}">{h}</a>' if url else h
    d=f'<div class="x"><h3>{t}</h3><p>{p}</p>{pills}<small>{s}</small></div>'
    return f'<article class="card {cls}">'+(d+svg(i,vb) if cls=='c12' else svg(i,vb)+d)+'</article>'
VP='<div class="pills"><span>Applied ML</span><span>Computer vision</span><span>Hyperledger Fabric</span><span>FastAPI</span><span>Node</span></div>'
CLIP='<div class="clip" data-scene="clip"><video data-src="/assets/img/scrambler/rain.mp4" poster="/assets/img/scrambler/rain.webp" muted loop playsinline preload="none" width="800" height="1000" aria-label="The Scrambler wet with rain: engine, side panel, exhaust and tank"></video><button class="pause" type="button" data-motion>Pause motion</button></div>'
SHOTS=[('side',1900,1267,'Black Triumph Scrambler 400 XC with gold forks, side on, in front of a hibiscus hedge','Black tank, gold forks, wire wheels.'),('bars',900,675,'Handlebars, round speedometer and tank seen from the saddle','The view I get.'),('lamp',900,506,'Round headlight behind a wire grille, between gold forks','Grille, lamp and gold forks.'),('badge',900,506,'Side panel badge reading Scrambler 400 XC','The badge.')]
CARDS='<div class="bento" data-art>'+card('c12','v','0 0 640 360','Vastavik','Checks whether a photo, video or audio file is authentic, with deepfake detection and ownership recorded on a blockchain. I led the ML, backend, computer-vision and blockchain work.','Active development at Adroitx','/projects/vastavik/',VP)+card('c7','f','0 0 560 230','fetch_pages','A Flutter package that renders app screens from JSON on a server, so a screen can change without a new release.','Published on pub.dev','/projects/fetch-pages/')+card('c5','y','0 0 400 230','Yantra','A notification delivery system: one event in, many deliveries out.','Active development, private')+card('c5','c','0 0 400 230','VerifyCall','A call verification web product.','Active development, private')+card('c7','k','0 0 560 230','KVG exam portal','Online scholarship exams for KVG AJPUC in Sullia, built in Flask by a team of two.','Source on GitHub','/projects/kvg-exam-portal/')+'</div>'
SK={'Platform':['Proxmox','Docker','OpenWrt','WireGuard','Nginx','Linux','CI/CD','AWS'],'Backend':['Node','NestJS','FastAPI','Flask','Spring Boot','PostgreSQL','MySQL'],'Languages':['Python','TypeScript','Go','Dart','Java','C++'],'Apps':['Flutter','React','SwiftUI','Android'],'AI':['Applied ML','Computer vision','Deepfake detection']}
home=f'''
<div class="w hero"><canvas class="bg" aria-hidden="true"></canvas><div><h1>Building reliable systems before beautiful interfaces.</h1><p><strong>Jeevan P Rai.</strong> Systems engineer and platform builder, working across DevOps and AI. I like knowing what every layer is doing, down to the bits.</p><div class="cta"><a class="main" href="#work">Projects</a><a href="#lab">Infrastructure lab</a><a href="https://github.com/Jeevan-Rai">GitHub</a><a href="#contact">Contact</a></div>
<div class="term"><pre id="out" role="log" aria-label="Terminal output" tabindex="0"><b>$ whoami</b>
Jeevan P Rai. Systems engineer and platform builder.
Full-stack and DevOps at Adroitx, working from India.
</pre><label><span aria-hidden="true">$</span><input id="cmd" placeholder="Type help" aria-label="Terminal command" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div class="chips"><button type="button">whoami</button><button type="button">projects</button><button type="button">lab</button><button type="button">status</button></div></div></div>
<div class="stage"><svg id="s1" data-scene="stack" viewBox="0 0 700 730" role="img" aria-label="Five stacked layers of a system: interface, services, platform, network and metal, with requests travelling down and back"></svg><button class="pause" type="button" data-motion>Pause motion</button></div></div>
<section class="sec w mission" aria-labelledby="mission"><h2 id="mission">Current mission</h2><p>I’m a <b>full-stack developer and DevOps engineer at Adroitx</b>, a UK company, working remotely from India. I build <b>Vastavik</b>, a media authenticity platform, and the infrastructure that ships it. At home I run <b>Kronos-Nexus</b>, a lab where I prove infrastructure decisions before they reach production.</p></section>
<section class="story" id="layers" aria-label="How a system is layered"><div><div class="stick"><svg id="s2" data-scene="layers" viewBox="0 0 700 730" aria-hidden="true"></svg></div><div><h2 class="sr">What sits under an interface</h2>
{step(0,'Interface','The part people see. It should feel simple because everything under it isn’t.',['React','Flutter','SwiftUI','Android'])}
{step(1,'Services','APIs take the request, a queue holds the slow work, and workers get through it in the background.',['Node','NestJS','FastAPI','Go'])}
{step(2,'Platform','One machine split into many, each doing one job. If one falls over, the rest don’t notice.',['Proxmox','Docker','Gitea','TrueNAS'])}
{step(3,'Network','A Raspberry Pi 4 keeps my lab in five separate networks. Every name is looked up from the root, at home.',['OpenWrt','WireGuard','Pi-hole','unbound','Nginx'])}
{step(4,'Metal','What the bytes actually do. Here are two numbers being added, one bit at a time, with the carry moving left.',['Python','Rust','ARM64'])}
</div></div></section>
<section class="sec w" id="work" aria-labelledby="h-work"><div class="head"><div><h2 id="h-work">Projects</h2><p class="in">Where a product or its code is public, there’s a link. Where it’s private, I say what it is and leave it there.</p></div><a class="more" href="/projects/">All projects</a></div>
{CARDS}</section>
<section class="sec w" id="skills" aria-labelledby="h-skills"><h2 id="h-skills">What I work with</h2><p class="in"><span class="dk">Move over any skill to see what it connects to.</span><span class="mb">Grouped by where they sit in the stack.</span></p><div class="graph"><svg id="sk" data-scene="skills" viewBox="-45 -5 1330 620" role="img" aria-label="Skills: {'; '.join(k+': '+', '.join(v) for k,v in SK.items())}"></svg></div><div class="groups">{''.join(f'<div><h3>{k}</h3><div class="pills">'+''.join(f'<span>{x}</span>' for x in v)+'</div></div>' for k,v in SK.items())}</div></section>
<section class="sec w" id="lab" aria-labelledby="h-lab"><div class="head"><div><h2 id="h-lab">Kronos-Nexus, the lab I run at home</h2><p class="in">Self-hosted, segmented and run like production. Pick a story and follow one request through it.</p></div><a class="more" href="/lab/">How it’s built</a></div>
{KR}
<h3 class="sr">How it is run in production</h3>{RULES}</section>
<section class="sec w" id="path" aria-labelledby="h-path"><h2 id="h-path">The path so far</h2><div class="tl"><svg viewBox="0 0 1200 32" preserveAspectRatio="none" aria-hidden="true"><path d="M10 16H1190" stroke="#3a434f" stroke-width="4" stroke-linecap="round"/><path class="flow" d="M10 16H1190" stroke="#ffb65c" stroke-width="4" stroke-linecap="round" style="stroke-dasharray:40 360;animation:flow2 5s linear infinite"/></svg>
<div><span>2019 to 2023</span><h3>Computer Science, KVG College of Engineering</h3><p>Where the exam portal began.</p></div><div><span>2022 to 2023</span><h3>Web and app intern, Anasoft</h3><p>College automation systems and Android work in Sullia.</p></div><div><span>From 2023</span><h3>Software engineer, Tayana Mobility</h3><p>Flutter apps, an Express API and a Spring Boot charging module.</p></div><div><span>Since January 2025</span><h3>Full-stack and DevOps, Adroitx</h3><p>Building Vastavik, and the infrastructure that ships it.</p></div></div>
<div class="ride" id="scrambler"><div><h3>A Scrambler, for the work</h3><p>In August 2025, Adroitx gave me this Triumph Scrambler 400 XC in recognition of my performance.</p><a class="more" href="/photography/#scrambler">See it up close</a></div>{CLIP}</div></section>
<section class="sec w" id="research" aria-labelledby="h-res"><h2 id="h-res">Research</h2><p class="in">Questions I’m working through in the open.</p><div class="three" data-art>
<article class="card">{svg('q0','0 0 360 160')}<div class="x"><h3><a href="/metal/">What do the bytes actually do?</a></h3><p>Every topic at four levels: how you write it, what it means, what the machine does and what it costs.</p></div></article>
<article class="card">{svg('q1','0 0 360 160')}<div class="x"><h3><a href="/blog/posts/my-ancestors-alphabet-became-code">How does an endangered script become code?</a></h3><p>How Tulu-Tigalari, the script my ancestors wrote, got its own place in Unicode.</p></div></article>
<article class="card">{svg('q2','0 0 360 160')}<div class="x"><h3><a href="/blog/posts/my-house-was-whispering-to-strangers">Who answers when my house asks?</a></h3><p>Tracing where every DNS question went, and bringing the answers home.</p></div></article></div></section>
<section class="rooms w" id="rooms" aria-label="Writing, To the Metal and Photography"><div class="r1"><img src="/assets/img/moon-900.webp" srcset="/assets/img/moon-900.webp 900w, /assets/img/moon-1600.webp 1600w" sizes="(max-width:820px) 220vw, 1080px" width="1600" height="1066" alt="" loading="lazy" decoding="async"><span class="glow"></span><h2>Writing</h2><ul>
<!-- latest:start --><!-- latest:end -->
</ul><div class="pills"><a href="/blog/?cat=heritage">Heritage</a><a href="/blog/?cat=technology">Technology</a><a href="/blog/?cat=writing">Field notes</a></div><a class="more" href="/blog/">All essays</a></div>
<div class="r2"><div class="bits" aria-hidden="true"><div class="row" id="bits"></div><p id="hex"></p><div class="mem" id="mem"></div></div><h2>To the Metal</h2><p>Fifty days from a bit to the bare machine.</p><a class="more" href="/metal/">Start with day one</a></div>
<div class="r3" id="photography"><div><h2>Photography</h2><p>Mostly the night sky, and small things from home. This is the December 2026 supermoon I photographed, going through its phases.</p><a class="more" href="/photography/">All photos</a></div><div class="moon" data-scene="moon" data-photo="/blog/img/w/cold-supermoon-closeup-1100.webp"><svg viewBox="-280 -220 560 440" role="img" aria-label="The moon going through its phases"></svg><p class="cap">Full moon</p><button class="pause" type="button" data-motion>Pause motion</button></div></div></section>
<section class="end w" id="contact" aria-labelledby="h-contact" data-art><div><h2 id="h-contact">Let’s build something reliable.</h2><p>Happy to talk infrastructure, self-hosting or a good systems problem.</p><div class="cta"><a class="main" href="https://www.linkedin.com/in/jeevanprai">LinkedIn</a><a href="https://github.com/Jeevan-Rai">GitHub</a><a href="https://pub.dev/packages/fetch_pages">pub.dev</a><a href="https://www.instagram.com/jeevan.__.rai/">Instagram</a></div></div>{svg('en','0 0 520 220')}</section>
'''
page('/',head('Jeevan P Rai | Systems engineer, platform builder, DevOps','Jeevan P Rai is a systems engineer and platform builder working across DevOps and AI. Projects, a self-hosted homelab explained in motion, and essays.','/',G({"@type":"WebSite","@id":B+"/#site","url":B+"/","name":"Jeevan P Rai","publisher":REF,"inLanguage":"en"},{"@type":"ProfilePage","url":B+"/","mainEntity":REF,"isPartOf":{"@id":B+"/#site"}},ME),typ='profile'),home,'/',True)

page('/lab/',head('Kronos-Nexus homelab | Jeevan P Rai','An interactive map of a self-hosted, segmented homelab: OpenWrt on a Raspberry Pi 4, Proxmox, WireGuard, Pi-hole with unbound, Gitea, Nginx, TrueNAS and Docker.','/lab/',G({"@type":"TechArticle","headline":"Kronos-Nexus, a homelab run like production","description":"How a self-hosted, segmented homelab works, followed one request at a time.","author":ME,"mainEntityOfPage":B+"/lab/","image":B+"/assets/img/og/lab.jpg"},crumbs(('Lab','/lab/'))),'/assets/img/og/lab.jpg',typ='article'),f'''
<div class="w page"><h1>Kronos-Nexus, the lab I run at home</h1><p class="lead">Self-hosted, segmented and run like production. Pick a story and follow one request through it.</p></div>
<section class="w" style="margin-top:36px" aria-label="Interactive map">{KR}</section>
<section class="sec w" aria-labelledby="h-rules"><h2 id="h-rules">Four rules it runs on</h2><p class="in">The same ones I’d want in any production system.</p>{RULES}</section>
<section class="sec w" aria-labelledby="h-parts"><h2 id="h-parts">What each part does</h2>
<div class="case"><h3>OpenWrt on a Raspberry Pi 4</h3><p>The router and firewall. It splits the house into <b>five separate networks</b>, so a smart bulb and a server never share one, and it decides what may cross between them.</p></div>
<div class="case"><h3>Proxmox</h3><p>Turns one physical machine into many small ones. Each does one job, and if one falls over the rest carry on.</p></div>
<div class="case"><h3>Pi-hole and unbound</h3><p>Pi-hole checks every name against a blocklist. unbound then finds the answer itself, starting from the internet’s root servers, so no public resolver sees the questions. I wrote about how I got there in <a href="/blog/posts/my-house-was-whispering-to-strangers">My House Was Whispering to Strangers</a>.</p></div>
<div class="case"><h3>WireGuard</h3><p>The only way in for admin work. Each device has its own key, and each key can reach only what it needs.</p></div>
<div class="case"><h3>Nginx and Let’s Encrypt</h3><p>One front door for web services, with a real certificate, so traffic is encrypted inside the house as well.</p></div>
<div class="case"><h3>Gitea, TrueNAS and Docker</h3><p>My own code hosting, my own storage, and containers for everything else.</p></div></section>
<section class="sec w" aria-labelledby="h-why"><h2 id="h-why">Why run one</h2><p class="in">Renting a service teaches you a dashboard. Running one teaches you the network, storage and certificates underneath. The longer answer is in <a class="more" href="/blog/posts/a-cloud-of-my-own">A Cloud of My Own</a>.</p></section>''','/lab/')

page('/projects/',head('Projects | Jeevan P Rai','Projects by Jeevan P Rai: Vastavik, a media authenticity platform; fetch_pages, a Flutter package on pub.dev; Yantra; VerifyCall; and the KVG exam portal.','/projects/',G({"@type":"CollectionPage","name":"Projects","url":B+"/projects/","author":ME},{"@type":"ItemList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"url":B+u} for i,(n,u) in enumerate((('Vastavik','/projects/vastavik/'),('fetch_pages','/projects/fetch-pages/'),('KVG exam portal','/projects/kvg-exam-portal/')))]},crumbs(('Projects','/projects/'))),'/assets/img/og/projects.jpg'),f'''
<div class="w page"><h1>Projects</h1><p class="lead">Where a product or its code is public, there’s a link. Where it’s private, I say what it is and leave it there.</p></div>
<section class="w" style="margin-top:40px" aria-label="Project list"><h2 class="sr">All projects</h2>{CARDS}</section>
<section class="sec w" aria-labelledby="h-gh"><h2 id="h-gh">On GitHub</h2><p class="in">Most of my work is in private repositories. These numbers cover the public ones.</p><div class="stats"><div><b data-gh="repos">49</b><span>public repositories, forks included</span></div><div><b data-gh="stars">3</b><span>stars on fetch_pages</span></div><div><b>2021</b><span>the year I joined</span></div></div><p style="margin-top:22px"><a class="more" href="https://github.com/Jeevan-Rai">See the repositories</a></p></section>''','/projects/')

def case(slug,name,lead,art,vb,rows,ld,desc,links):
    body=f'''<article class="w page"><p class="crumb"><a href="/projects/">Projects</a></p><h1>{name}</h1><p class="lead">{lead}</p>{links}<div class="show" data-art>{svg(art,vb)}</div>'''+''.join(f'<section class="case" aria-labelledby="c{i}"><h2 id="c{i}">{h}</h2><div>{b}</div></section>' for i,(h,b) in enumerate(rows))+'</article>'
    page(f'/projects/{slug}/',head(f'{name} | Jeevan P Rai',desc,f'/projects/{slug}/',G({**ld,"name":name,"description":desc,"url":f"{B}/projects/{slug}/","author":ME},crumbs(('Projects','/projects/'),(name,f'/projects/{slug}/'))),f'/assets/img/og/{slug}.jpg',typ='article'),body,'/projects/')
P=lambda *x:''.join(f'<p>{i}</p>' for i in x); UL=lambda *x:'<ul>'+''.join(f'<li>{i}</li>' for i in x)+'</ul>'; FL=lambda *x:'<ol class="flowline">'+''.join(f'<li>{i}</li>' for i in x)+'</ol>'
PL=lambda *x:'<div class="pills" style="margin-top:0">'+''.join(f'<span>{i}</span>' for i in x)+'</div>'
CTA=lambda *x:'<div class="cta" style="margin-top:26px">'+''.join(f'<a{" class=main" if i==0 else ""} href="{u}">{n}</a>' for i,(n,u) in enumerate(x))+'</div>'
case('vastavik','Vastavik','A platform that checks whether a photo, video or audio file is authentic, and keeps a record of who owns it.','v','0 0 640 360',[
('Problem',P('Generated and edited media now look real. People need a way to check a file, and creators need a way to show that something is theirs.')),
('Solution',P('Vastavik combines several independent checks. It looks for signs of deepfakes across image, video and audio, compares a suspect file with the original, and records ownership on a blockchain so it can be verified later.','I led the <b>ML, backend, computer-vision and blockchain</b> work.')),
('Architecture',FL('<b>Apps and web</b><br>Capture, verify and review','<b>API and workers</b><br>Checks run in the background','<b>Detection and comparison</b><br>Models and forensic comparison','<b>Ledger</b><br>Register, verify, transfer')+UL('Native iOS and Android apps, an admin panel, a creator portal and public verification sites','A Node and TypeScript API with background workers, object storage, payments and role-based access','A FastAPI service that compares original and edited media and produces visual evidence for reviewers','Media ownership on Hyperledger Fabric, written in Go','A separate track that verifies businesses and websites and issues badges')),
('Tech stack',PL('Node','TypeScript','FastAPI','Go','Hyperledger Fabric','React','SwiftUI','Android','NestJS','AWS','Stripe')),
('Status',P('Active development at Adroitx. The code is private.'))],
{"@type":"SoftwareApplication","applicationCategory":"SecurityApplication","operatingSystem":"Web, iOS, Android"},'Vastavik is a media authenticity platform: deepfake detection across image, video and audio, forensic comparison, and ownership recorded on a blockchain.',CTA(('Visit vastavik.org','https://vastavik.org')))
case('fetch-pages','fetch_pages','A Flutter package that renders app screens from JSON on a server, so a screen can change without a new release.','f','0 0 560 230',[
('Problem',P('Changing one screen in a mobile app usually means a new build, a store review, and waiting for people to update.')),
('Solution',P('The server sends pages as JSON. The app fetches them, stores them, and renders them with <code>json_dynamic_widget</code>. A <code>RenderPage</code> widget handles loading and errors.')),
('Architecture',FL('<b>Check the version</b><br>Compare local and server','<b>Fetch if it changed</b><br>Skip the network if not','<b>Store it</b><br>Kept on the device','<b>Render it</b><br>Works offline')+P('Each app version maps to its own folder of pages, so an older app keeps getting pages it understands.')),
('Challenges',UL('Creating more than one widget registry caused conflicts. Fixed in 0.1.2.','Asking the server for every page on every launch was wasteful, so 1.0.0 added version checks.','Pages sometimes failed to load from the cache, or when no local version existed yet. Fixed in 1.0.1 and 1.2.1.')),
('Releases','<div class="rel" style="padding-left:10px;padding-right:10px">'+svg('re','0 0 1200 170')+'</div>'+P('Ten releases, from 0.0.1 in June 2024 to 1.2.1 in October 2024.')),
('Tech stack',PL('Dart','Flutter','json_dynamic_widget','SharedPreferences','Express')),
('Status',P('Published on pub.dev under the MIT licence.'))],
{"@type":"SoftwareSourceCode","programmingLanguage":"Dart","runtimePlatform":"Flutter","codeRepository":"https://github.com/Jeevan-Rai/fetch_pages","license":"https://opensource.org/license/mit"},'fetch_pages is a Flutter package that fetches, caches and renders app screens from JSON on a server, with version checks and offline support.',CTA(('View on pub.dev','https://pub.dev/packages/fetch_pages'),('Source on GitHub','https://github.com/Jeevan-Rai/fetch_pages')))
case('kvg-exam-portal','KVG exam portal','Online scholarship exams for KVG AJPUC in Sullia, built in Flask by a team of two.','k','0 0 560 230',[
('Problem',P('The college needed to run a scholarship test online: register students, time the test, watch for cheating and grade the results.')),
('Solution',P('A web portal where staff create tests and students sit them, with a <b>trust score</b> based on what the camera and browser see during the exam.')),
('Architecture',FL('<b>Register</b><br>Students sign up','<b>Sit the test</b><br>Timed, one window','<b>Watch</b><br>Face checks and window changes','<b>Grade</b><br>Marks and trust score')+P('A Flask app with a MySQL database, served behind Nginx.')),
('Screenshots','<figure><img src="/assets/img/kvg-home.webp" width="1140" height="570" alt="Exam portal home page announcing a scholarship exam for 10th standard students" loading="lazy" decoding="async"><figcaption>The home page students saw first.</figcaption></figure><figure><img src="/assets/img/kvg-create.webp" width="1140" height="540" alt="Form for creating a test, with subject, topic, start and end time, duration and password" loading="lazy" decoding="async"><figcaption>Creating a test.</figcaption></figure>'),
('Challenges',P('In the first year, registration couldn’t cope and many students missed the mock test, so the portal was held back. We rebuilt that part and used it for online exams at two colleges the next year.')),
('Tech stack',PL('Python','Flask','MySQL','OpenCV','DeepFace','Nginx')),
('Status',P('Finished. The source is public.'))],
{"@type":"SoftwareSourceCode","programmingLanguage":"Python","codeRepository":"https://github.com/Jeevan-Rai/Exam-Website"},'An online scholarship exam portal for KVG AJPUC in Sullia, built in Python and Flask, with timed tests, face checks and a trust score.',CTA(('Source on GitHub','https://github.com/Jeevan-Rai/Exam-Website')))

PH=[('cold-supermoon-over-palms',1600,1066,'The Cold Supermoon glowing in a deep blue sky above silhouetted palms','The Cold Supermoon over our palms, 24 December 2026.','cold-supermoon-2026','The Closest Moon in Eight Years'),
('cold-supermoon-closeup',1100,1100,'Close-up of the full moon, warm golden brown, with its dark seas visible','The same moon, zoomed all the way in.','cold-supermoon-2026','The Closest Moon in Eight Years'),
('diwali-baliyendra',1125,1500,'The stand raised for Baliyendra at night, dressed with garlands and lit by oil lamps','The stand we raise for Baliyendra at Deepavali.','deepavali-in-tulu-nadu','Deepavali in Tulu Nadu'),
('aati-cups',1500,1125,'Steel tumblers and a ladle holding brown herbal kashaya on a wooden table','The bitter kashaya of Aati Amavasya.','aati-the-month-with-no-gods','Aati: The Month With No Gods'),
('nux-buguri-rest',1500,1225,'A small spinning top made from a seed and a sliver of stick, lying on its side','A buguri made from a nux vomica seed.','buguri-a-top-from-a-poison-seed','The Poison Seed That Spins')]
PH=[PH[0],PH[1],PH[4],PH[2],PH[3]]
def pic(p,sizes,lazy=True): n,w,h,alt=p[:4]; m=min(w,1600); return f'<img src="/blog/img/w/{n}-800.webp" srcset="/blog/img/w/{n}-800.webp 800w, /blog/img/w/{n}-{m}.webp {m}w" sizes="{sizes}" width="{w}" height="{h}" alt="{alt}"{" loading=lazy" if lazy else " fetchpriority=high"} decoding="async">'
page('/photography/',head('Photography | Jeevan P Rai','Photographs by Jeevan P Rai from Sullia, Tulu Nadu: the 2026 Cold Supermoon, festivals at home and small things worth a closer look.','/photography/',G({"@type":"ImageGallery","name":"Photography","url":B+"/photography/","author":ME,"image":[{"@type":"ImageObject","contentUrl":f"{B}/blog/img/{p[0]}.jpg","caption":p[4],"creator":REF} for p in PH]},crumbs(('Photography','/photography/'))),'/assets/img/og/photography.jpg'),'<div class="w page"><div class="duo"><div><h1>Photography</h1><p class="lead">The night sky, small things from home, and <a href="#scrambler">the motorcycle</a>.</p><div class="cta" style="margin-top:26px"><a href="https://www.instagram.com/jeevan.__.rai/">Follow on Instagram</a></div></div><div class="moon" data-scene="moon" data-photo="/blog/img/w/cold-supermoon-closeup-1100.webp"><svg viewBox="-280 -220 560 440" role="img" aria-label="The moon going through its phases"></svg><p class="cap">Full moon</p><button class="pause" type="button" data-motion>Pause motion</button></div></div><div class="gal">'+''.join(f'<figure>{pic(p,"(max-width:820px) 92vw, 650px",i>0)}<figcaption>{p[4]} From <a href="/blog/posts/{p[5]}">{p[6]}</a>.</figcaption></figure>' for i,p in enumerate(PH))+'</div><section id="scrambler" class="bike" aria-labelledby="h-bike"><div class="ride"><div><h2 id="h-bike">The Scrambler</h2><p>A Triumph Scrambler 400 XC, given to me by Adroitx in August 2025 in recognition of my performance. Filmed wet with rain.</p><p>It wears its garland in <a href="/blog/posts/deepavali-in-tulu-nadu">the Deepavali essay</a>.</p></div>'+CLIP+'</div><div class="shots">'+''.join(f'<figure><img src="/assets/img/scrambler/{n}.webp"'+(' srcset="/assets/img/scrambler/side-900.webp 900w, /assets/img/scrambler/side.webp 1900w" sizes="(max-width:820px) 92vw, 1300px"' if n=='side' else '')+f' width="{w}" height="{h}" alt="{a}" loading="lazy" decoding="async"><figcaption>{c}</figcaption></figure>' for n,w,h,a,c in SHOTS)+'</div></section></div>','/photography/')
h=head('Page not found | Jeevan P Rai','This page doesn’t exist.','/404',G(ME)).replace('index, follow, max-image-preview:large','noindex'); h=re.sub(r'<link rel="canonical".*?\n','',h)
page('/404.html',h,'<div class="w page" style="min-height:62vh"><h1>That page isn’t here</h1><p class="lead">The link may be old. Search for it, or go back to the start.</p><div class="cta" style="margin-top:28px"><a class="main" href="/">Home</a><a href="/blog/">Writing</a><a href="/projects/">Projects</a></div></div>')
