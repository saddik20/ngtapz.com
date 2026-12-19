const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];

const nav = one('nav');
const burger = one('#hamburger');
function showNav(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.onclick = () => showNav(!nav.classList.contains('open'));
nav.onclick = () => showNav(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') showNav(false);
});

for (const product of all('[data-photo]')) {
  const type = product.dataset.photo;
  const img = product.querySelector('img');
  const controls = document.createElement('div');
  controls.className = 'colors';
  const name = product.querySelector('h3').textContent.trim();
  controls.innerHTML = '<button aria-pressed="true"></button><button aria-pressed="false"></button><span>Black</span>';
  controls.querySelectorAll('button').forEach((button, index) => {
    const color = index ? 'White' : 'Black';
    button.setAttribute('aria-label', name + ' in ' + color);
    button.onclick = () => {
      const variant = type + '-' + color.toLowerCase();
      img.src = '../assets/' + (type === 'google' ? 't/' + variant + '-2-480' : variant) + '.webp';
      img.alt = controls.lastChild.textContent = color;
      controls.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
    };
  });
  product.append(controls);
}

const lunch = one('.phone').cloneNode(true);
lunch.querySelector('strong').textContent = 'Lunch';
const dinner = lunch.cloneNode(true);
dinner.querySelector('strong').textContent = 'Dinner';
dinner.querySelector('.menu').classList.add('dinner');
const paper = dinner.querySelector('.paper');
paper.insertBefore(paper.lastElementChild, paper.querySelector('.dish'));
one('.swap').append(lunch, dinner);
for (const height of [27,41,36,52,32,61,55,64,46,79,66,88,72,97]) {
  one('.chart').insertAdjacentHTML('beforeend','<i style="height:' + height + '%"></i>');
}

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({duration:.65, ease:'power3.out'});
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // The phone meets the NFC area before settling beside the card.
    gsap.timeline()
      .from('.mobile', {xPercent:42, yPercent:18, opacity:0, duration:.55})
      .to('.mobile', {xPercent:-23, yPercent:7, rotation:5, duration:.45, ease:'power2.inOut'})
      .from('.signal', {opacity:0, scale:.65, duration:.4}, '<.2')
      .to('.mobile', {xPercent:0, yPercent:0, rotation:10}, '-=.1')
      .from('.mobile .menu', {yPercent:12, opacity:0}, '<');
    gsap.to('.card-wrap', {yPercent:-13, rotation:6, ease:'none',
      scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:.5}});
    const x = gsap.quickTo('.tilt', 'rotationX', {duration:.55});
    const y = gsap.quickTo('.tilt', 'rotationY', {duration:.55});
    function tilt(e) {
      if (e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      x(7 + 9 * (.5 - (e.clientY - rect.top) / rect.height));
      y(14 + 12 * ((e.clientX - rect.left) / rect.width - .5));
    }
    function reset() { x(7); y(14); }
    const hero = one('.hero');
    hero.addEventListener('pointermove', tilt);
    hero.addEventListener('pointerleave', reset);

    const methods = all('.method');
    const switchMode = gsap.timeline({paused:true, defaults:{duration:.5}})
      .fromTo(methods[1], {opacity:.8}, {opacity:1}, 0)
      .to(methods[0], {opacity:.8}, 0)
      .to('.tap', {opacity:0, scale:.85}, 0)
      .from('.scan', {opacity:0, scale:1.25}, 0);
    ScrollTrigger.create({trigger:'#how',pin:true,start:'top top',end:'+=85%',
      onUpdate:self => self.progress >= .45 ? switchMode.play() : switchMode.reverse()});

    gsap.from('li', {opacity:0,y:16,stagger:.38, duration:.55,
      scrollTrigger:{trigger:'ol',start:'top 84%',end:() => innerWidth >= 900 ? 'top 64%' : 'bottom 63%',scrub:.5,invalidateOnRefresh:true}});
    gsap.from('.track i', {scaleX:() => innerWidth >= 900 ? 0 : 1, scaleY:() => innerWidth >= 900 ? 1 : 0,duration:.9,ease:'power2.out',
      scrollTrigger:{trigger:'ol',start:'top 84%',end:() => innerWidth >= 900 ? 'top 64%' : 'bottom 63%',scrub:.5,invalidateOnRefresh:true}});
    const second = dinner.querySelector('.menu');
    lunch.querySelector('.menu').after(second);
    dinner.remove();
    gsap.from(second, {opacity:0,yPercent:6,duration:.8,
      scrollTrigger:{trigger:'.swap', start:'center 58%', toggleActions:'play none none reverse'}});
    gsap.from('article', {y:24,x:12,opacity:0,stagger:.11,clearProps:'transform,opacity',
      scrollTrigger:{trigger:'.grid',start:'top 86%'}});
    gsap.from('.metrics strong',{textContent:0,snap:{textContent:1},duration:.9,
      scrollTrigger:{trigger:'.panel',start:'top 78%'}});
    gsap.from('.end > *',{y:15,opacity:0,stagger:.1,
      scrollTrigger:{trigger:'.end',start:'top 82%'}});
    return () => {
      hero.removeEventListener('pointermove', tilt);
      hero.removeEventListener('pointerleave', reset);
      dinner.querySelector('.display').prepend(second);
      one('.swap').append(dinner);
    };
  });
}
