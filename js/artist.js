(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const routes = {home:'/',music:'/music/',videos:'/videos/',about:'/about/',press:'/press/',contact:'/contact/',shop:'/merch/',join:'/join/',newsletter:'/join/'};
  function legacyLink() {
    const key = location.hash.slice(1);
    if (Object.hasOwn(routes,key) && routes[key] !== location.pathname) {
      location.replace(routes[key] + location.search);
    }
  }
  legacyLink();
  window.addEventListener('hashchange',legacyLink);
  const menu = $('#menu'), viewer = $('#viewer');
  $('#menuOpen').onclick = () => menu.showModal();
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
  menu.querySelectorAll('a').forEach(a => a.onclick = () => menu.close());
  document.querySelectorAll('[data-photo]').forEach(button => {
    button.onclick = () => {
      const pic = viewer.querySelector('img');
      pic.src = button.dataset.photo;
      pic.alt = button.firstElementChild.alt;
      viewer.querySelector('span').textContent = pic.alt;
      viewer.querySelector('a').href = pic.src;
      viewer.showModal();
    };
  });
  if (viewer) viewer.onclick = event => { if (event.target === viewer) viewer.close(); };

  const signup = $('#newsletter');
  if (signup) {
    const label = document.body.dataset.view === 'shop' ? 'Notify me' : 'Join the list';
    const observer = new MutationObserver(() => {
      const btn = signup.querySelector('button.primary');
      const email = signup.querySelector('input[type="email"]');
      if (!btn || !email) return;
      observer.disconnect();
      email.required = true;
      btn.textContent = label;
      signup.classList.add('ready');
      $('#signupAlt').textContent = 'Trouble signing up? Open MailerLite';
    });
    observer.observe(signup, {childList:true, subtree:true});
    window.ml = window.ml || function(){(window.ml.q=window.ml.q||[]).push(arguments)};
    window.ml('account','2674520');
    const script = document.createElement('script');
    script.src = 'https://assets.mailerlite.com/js/universal.js';
    script.async = true;
    document.head.append(script);
  }
  const form = $('#inquiry');
  if (!form) return;
  const message = form.elements.message;
  message.oninput = () => message.setCustomValidity(message.value.trim() ? '' : 'Enter a message.');
  form.onsubmit = async event => {
    event.preventDefault();
    const btn = form.querySelector('button'), status = form.querySelector('[role=status]');
    if (btn.disabled || form.elements._gotcha.value) return;
    btn.disabled = true;
    status.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 16000);
    try {
      const body = new FormData(form);
      body.set('_subject','Deric Music — ' + body.get('inquiry_type'));
      const response = await fetch(form.action, {method:'POST', headers:{Accept:'application/json'}, body, signal:controller.signal});
      const result = await response.json();
      if (!response.ok || result.errors?.length || result.error || result.ok === false) throw Error();
      status.textContent = 'Message sent. Thank you.';
      form.reset();
    } catch {
      status.textContent = 'Couldn’t confirm delivery. Try again or email info@dericmusic.com.';
    } finally {
      clearTimeout(timer);
      btn.disabled = false;
    }
  };

})();
