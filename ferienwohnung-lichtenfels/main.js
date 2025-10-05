/* ===== Jahr ===== */
document.getElementById("year").textContent = new Date().getFullYear();

/* ===== Tabs: Wohnung 1/2 ===== */
function zeigeInfoA11y(btn, id){
    document.querySelectorAll('.wohnung').forEach(el=>{
        el.classList.remove('is-visible'); el.setAttribute('aria-hidden','true');
    });
    const target = document.getElementById(id);
    if(target){ target.classList.add('is-visible'); target.setAttribute('aria-hidden','false'); }

    document.querySelectorAll('.tabs button').forEach(b=>{
        b.classList.remove('active'); b.setAttribute('aria-expanded','false');
    });
    btn.classList.add('active'); btn.setAttribute('aria-expanded','true');
}
window.zeigeInfoA11y = zeigeInfoA11y;

/* ===== Carousel Component ===== */
function initCarousel(root){
    const track = root.querySelector('.carousel-track');
    const slides = Array.from(root.querySelectorAll('.slide'));
    const prev = root.querySelector('.prev');
    const next = root.querySelector('.next');
    const dotsWrap = root.querySelector('.carousel-nav');
    let index = 0, autoTimer = null;
    const autoplay = root.getAttribute('data-autoplay') === 'true';

    // Create dots
    slides.forEach((_,i)=>{
        const d=document.createElement('div'); d.className='dot'; if(i===0) d.classList.add('active');
        d.addEventListener('click',()=>go(i));
        dotsWrap.appendChild(d);
    });
    const dots = Array.from(dotsWrap.children);

    function go(i){
        index = (i+slides.length)%slides.length;
        track.style.transform = `translateX(${-index*100}%)`;
        dots.forEach(d=>d.classList.remove('active'));
        dots[index].classList.add('active');
    }

    function nextSlide(){ go(index+1); }
    function prevSlide(){ go(index-1); }

    next.addEventListener('click', nextSlide);
    prev.addEventListener('click', prevSlide);

    if(autoplay){
        const start=()=> autoTimer = setInterval(nextSlide, 3500);
        const stop =()=> autoTimer && clearInterval(autoTimer);
        root.addEventListener('mouseenter', stop);
        root.addEventListener('mouseleave', start);
        start();
    }

    // Lightbox on image click (optional)
    root.querySelectorAll('.slide img').forEach(img=>{
        img.addEventListener('click', ()=>{
            const pop=document.createElement('div'); pop.className='lightbox';
            const big=document.createElement('img'); big.src=img.src; big.alt=img.alt||"";
            pop.appendChild(big); pop.addEventListener('click', ()=>document.body.removeChild(pop));
            document.body.appendChild(pop);
        });
    });
}

document.querySelectorAll('.carousel').forEach(initCarousel);

/* ===== Gästebuch (sicher) ===== */
let comments = [];
const COMMENTS_URL = "https://zuse1.efi.ohmportal.de:8443/hash/ferienwohnungen_kommentare_amrozia2025";

function setFormHint(msg){ document.getElementById('formHint').textContent = msg || ''; }

function showAllComments(){
    const container = document.getElementById('commentSection');
    container.innerHTML = '';
    comments.forEach(c=>{
        const card = document.createElement('div');
        card.className = 'comment';
        const head = document.createElement('div');
        head.className = 'head';
        head.textContent = `${c.user} — ${c.date}`;
        const body = document.createElement('p');
        body.textContent = c.text; // sicher (kein innerHTML)
        card.appendChild(head); card.appendChild(body);
        container.appendChild(card);
    });
}

function loadCommentsFromServer(){
    fetch(COMMENTS_URL)
        .then(r=>r.json())
        .then(data=>{
            if(Array.isArray(data)){ comments = data; showAllComments(); }
        }).catch(()=> setFormHint("Noch keine Kommentare vorhanden"));
}
function saveCommentsToServer(){
    fetch(COMMENTS_URL, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify(comments)
    }).catch(()=> setFormHint("Speichern fehlgeschlagen."));
}
loadCommentsFromServer();

document.getElementById('newCommentForm').addEventListener('submit', function(e){
    e.preventDefault();
    if (document.getElementById('hp_field').value.trim() !== '') return; // Honeypot
    const user = document.getElementById('newUser').value.trim();
    const text = document.getElementById('newText').value.trim();
    if(!user || !text){ setFormHint("Bitte Name und Kommentar ausfüllen."); return; }
    const today = new Date().toISOString().split('T')[0];
    const newComment = { user, date: today, text };
    comments.push(newComment); showAllComments(); saveCommentsToServer();
    document.getElementById('newUser').value=''; document.getElementById('newText').value='';
    setFormHint("Danke für deinen Kommentar!");
});

function toggleCommentsA11y(btn){
    const section = document.getElementById("commentSection");
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    btn.textContent = expanded ? "Kommentare einblenden" : "Kommentare ausblenden";
    if (expanded){ section.setAttribute('hidden',''); } else { section.removeAttribute('hidden'); showAllComments(); }
}
window.toggleCommentsA11y = toggleCommentsA11y;

// ===== Aktives Menü-Highlight beim Scrollen =====
const sections = document.querySelectorAll("main section");
const navLinks = document.querySelectorAll(".site-nav a");

window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach(sec => {
        const secTop = sec.offsetTop - 80; // 80px = Headerhöhe
        const secHeight = sec.clientHeight;
        if (pageYOffset >= secTop && pageYOffset < secTop + secHeight) {
            current = sec.getAttribute("id");
        }
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href") === "#" + current) {
            link.classList.add("active");
        }
    });
});

// iOS: Autoplay nach erster Interaktion nochmal versuchen
(function(){
    const v = document.querySelector('.hero-video');
    if(!v) return;
    const tryPlay = () => v.play().catch(()=>{});
    tryPlay();
    ['touchstart','click'].forEach(evt=>{
        window.addEventListener(evt,function once(){
            tryPlay();
            window.removeEventListener(evt, once, {capture:true});
        },{capture:true});
    });
})();

// Poster->Video Umschalten, sobald Video bereit/spielt
(function(){
    const hero = document.querySelector('.hero');
    const video = document.querySelector('.hero-video');
    if(!hero || !video) return;

    const markPlaying = () => hero.classList.add('is-playing');

    // Wenn das Video genug Daten hat / zu spielen beginnt
    video.addEventListener('canplay', markPlaying, { once:true });
    video.addEventListener('playing', markPlaying, { once:true });

    // Autoplay bei iOS/Browser notfalls nach erstem Tap nochmal triggern
    const tryPlay = () => video.play().catch(()=>{});
    tryPlay();
    ['touchstart','click'].forEach(evt=>{
        window.addEventListener(evt, function once(){
            tryPlay();
            window.removeEventListener(evt, once, {capture:true});
        }, {capture:true});
    });

    // Fallback: nach 2s Poster ausblenden, falls "playing" Event ausbleibt
    setTimeout(()=>{ if(!hero.classList.contains('is-playing')) markPlaying(); }, 2000);
})();
