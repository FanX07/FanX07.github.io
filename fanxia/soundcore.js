// Phones: fit the whole 1512px artboard to the screen, trimming the empty side margins so the work reads larger.
function caseFit(shell){const canvas=shell.querySelector('.design-canvas')||shell.firstElementChild,w=shell.clientWidth;if(!canvas||!w)return w;if(innerWidth>700){canvas.style.marginLeft='';return w}let crop=+canvas.dataset.mobileCrop;if(!(crop>=0)){const box=canvas.getBoundingClientRect(),k=box.width/1512;if(!k)return w;const edges=[];canvas.querySelectorAll('p,img,video').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const l=(r.left-box.left)/k,rt=1512-(r.right-box.left)/k;if(l<0||rt<0||r.width/k>1300)return;edges.push(l,rt)});if(edges.length<8)return w;edges.sort((a,b)=>a-b);crop=Math.max(0,Math.min(170,Math.round(edges[Math.floor(edges.length*.03)]-24)));canvas.dataset.mobileCrop=crop}canvas.style.marginLeft=-crop+'px';const eff=w*1512/(1512-2*crop);shell.style.setProperty('--fit-scale',Math.min(1,eff/1512));return eff}
const shell = document.querySelector('.canvas-shell');
const canvas = shell.querySelector('.design-canvas');
const story = canvas.querySelector('.sound-story');
const marks = [...document.querySelectorAll('.bookmark-nav a')];
let scale = 1;

function updateChapterPositions() {
  marks.forEach(link => {
    const section = document.getElementById(link.dataset.section);
    link.dataset.y = story.offsetTop + section.offsetTop;
  });
}

function resize() {
  scale = Math.min(1, caseFit(shell) / 1512);
  const height = story.offsetTop + story.offsetHeight + 120;
  canvas.style.height = height + 'px';
  canvas.dataset.designHeight = height;
  canvas.style.zoom = scale;
  shell.style.height = height * scale + 'px';
  updateChapterPositions();
  sync();
}

function chapterTop(link) {
  return shell.getBoundingClientRect().top + scrollY + Math.max(0, +link.dataset.y - 70) * scale;
}

marks.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({
    top: chapterTop(link),
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
  history.replaceState(null, '', link.hash);
}));

function sync() {
  const pos = (scrollY - shell.offsetTop + innerHeight * .25) / scale;
  let selected = marks[0];
  marks.forEach(link => { if (+link.dataset.y <= pos) selected = link; });
  marks.forEach(link => link.classList.toggle('active', link === selected));
}

new ResizeObserver(resize).observe(shell);
new ResizeObserver(resize).observe(story);
addEventListener('scroll', sync, {passive: true});
resize();
function navigateToHash() {
  const legacy = { '#moodboard': '#light', '#guidelines': '#system', '#application': '#touchpoints', '#result': '#touchpoints' };
  const target = legacy[location.hash] || location.hash;
  const linked = marks.find(link => link.hash === target);
  if (linked) window.scrollTo({top: chapterTop(linked), behavior: 'instant'});
}

addEventListener('hashchange', navigateToHash);
document.fonts.ready.then(() => {
  resize();
  navigateToHash();
});

// Phones: a one-time nudge that the artboards can be pinched for detail.
if(innerWidth<=700&&matchMedia('(pointer: coarse)').matches){const hint=document.createElement('div');hint.className='zoom-hint';hint.textContent='Pinch to zoom into details';document.body.append(hint);const hide=()=>{hint.classList.add('gone');setTimeout(()=>hint.remove(),500)};setTimeout(hide,4200);addEventListener('touchstart',e=>{if(e.touches.length>1)hide()},{passive:true})}

// Phones: show the tapped chapter's name for a moment, like the desktop hover label.
(()=>{const nav=document.querySelector('.bookmark-nav');if(!nav)return;const toast=document.createElement('div');toast.className='bookmark-toast';toast.setAttribute('aria-hidden','true');document.body.append(toast);let timer;nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||innerWidth>700)return;toast.textContent=(a.querySelector('.bookmark-label')?.textContent||a.getAttribute('aria-label')||'').trim();if(!toast.textContent)return;document.querySelector('.zoom-hint')?.remove();toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),1600)})})();





// Play the opening film after it has remained in view for 800 ms.
(() => {
  const video = document.querySelector('.sound-hero video');
  if (!video) return;
  let timer;
  const observer = new IntersectionObserver(entries => {
    const visible = entries[0].isIntersecting && entries[0].intersectionRatio >= .25;
    clearTimeout(timer);
    if (visible) {
      timer = setTimeout(() => { video.play().catch(() => {}); }, 800);
    } else {
      video.pause();
    }
  }, {threshold: [0, .25]});
  observer.observe(video);
})();
