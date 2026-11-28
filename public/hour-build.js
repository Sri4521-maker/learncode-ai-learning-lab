(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const key = 'learncoding-one-hour-build-v1';
  const steps = [
    { title:'Plan your game', time:'Design · 10 minutes', learn:'Start with a small goal. Decide who will play and what one idea your question will teach.', task:'Write a game name and one question about a topic you enjoy. Sketch where the title, question, and answers should go.', stretch:'Name one person who might enjoy your game and one thing you want them to learn.' },
    { title:'Build the page parts', time:'HTML · 10 minutes', learn:'HTML gives a page its parts and meaning. A heading names the game, a paragraph asks the question, and buttons give the player choices.', task:'Change your game name and question above. Open “See the code” and find the matching h1, p, and button examples.', stretch:'Explain how a browser can tell a heading from a button.' },
    { title:'Choose a look', time:'CSS · 10 minutes', learn:'CSS controls how a page looks. Color, space, and readable text help a player understand what to do.', task:'Pick a game color. Try two colors and decide which feels easier to read.', stretch:'Choose a second accent color on paper and describe where you would use it.' },
    { title:'Write the choices', time:'Content · 10 minutes', learn:'Useful choices make a quiz interesting. Keep one answer right and make the others believable enough to think about.', task:'Edit all four choices and pick the correct one from the menu. Make the other answers kind and clear.', stretch:'Rewrite any choice that could confuse a player.' },
    { title:'Make the game respond', time:'JavaScript · 10 minutes', learn:'JavaScript tells a page what to do after someone acts. An if/else rule can check an answer and show helpful feedback.', task:'Try a wrong answer and then the right one. Read the JavaScript example and find the if and else outcomes.', stretch:'Say the rule aloud: “If the player chooses ___, then ___; otherwise ___.”' },
    { title:'Test and celebrate', time:'Testing · 10 minutes', learn:'A finished project needs a test. Try every answer, check the instructions, and make one final improvement.', task:'Play your game from start to finish. Check spelling, try every choice, and make sure the feedback is clear.', stretch:'Ask someone you trust what was easy and what could be clearer.' }
  ];
  const title = $('#hour-game-title'), question = $('#hour-game-question');
  const options = [0,1,2,3].map(i => $('#hour-option-' + i));
  const correct = $('#hour-correct-answer'), accent = $('#hour-accent');
  const preview = $('#hour-game-preview'), list = $('#hour-step-list'), detail = $('#hour-step-detail');
  const progress = $('#hour-progress'), progressText = $('#hour-progress-text');
  if (!title || !preview || !list) return;
  let active = 0, done = new Set();
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const project = () => ({
    title: title.value.trim().slice(0,45) || 'My Color Quiz',
    question: question.value.trim().slice(0,140) || 'Write your quiz question here.',
    options: options.map((field,i) => field.value.trim().slice(0,50) || ('Choice ' + (i+1))),
    correct: Math.max(0,Math.min(3,Number(correct.value)||0)),
    accent: /^#[0-9a-f]{6}$/i.test(accent.value) ? accent.value : '#6651d8'
  });
  function save() {
    try { localStorage.setItem(key,JSON.stringify({title:title.value,question:question.value,options:options.map(x=>x.value),correct:correct.value,accent:accent.value,active:active,done:[...done]})); } catch (_) {}
  }
  function renderCode(p) {
    $('#hour-html-code').textContent = '<h1>' + p.title + '</h1>\n<p>' + p.question + '</p>\n' + p.options.map(x=>'<button>'+x+'</button>').join('\n');
    $('#hour-css-code').textContent = ':root { --game-color: ' + p.accent + '; }\n.game-card {\n  border-top: 8px solid var(--game-color);\n  padding: 24px;\n  border-radius: 18px;\n}';
    $('#hour-js-code').textContent = 'if (selectedAnswer === ' + (p.correct+1) + ') {\n  message = "That’s right!";\n} else {\n  message = "Try another choice.";\n}';
  }
  function renderGame() {
    const p=project(); preview.style.setProperty('--hour-accent',p.accent);
    preview.innerHTML='<div class="hour-game-card"><span class="hour-game-kicker">YOUR GAME</span><h4>'+esc(p.title)+'</h4><p class="hour-game-question">'+esc(p.question)+'</p><div class="hour-game-answers">'+p.options.map((x,i)=>'<button type="button" data-hour-answer="'+i+'">'+esc(x)+'</button>').join('')+'</div><p id="hour-game-feedback" class="hour-game-feedback" role="status" aria-live="polite">Choose an answer to play.</p><button type="button" class="button hour-play-again" hidden>Play again</button></div>';
    preview.querySelectorAll('[data-hour-answer]').forEach(button=>button.addEventListener('click',()=>{
      const feedback=$('#hour-game-feedback');
      if(Number(button.dataset.hourAnswer)===p.correct){
        feedback.textContent='That’s right! Your game works.'; feedback.className='hour-game-feedback is-correct';
        preview.querySelectorAll('[data-hour-answer]').forEach(choice=>choice.disabled=true);
        preview.querySelector('.hour-play-again').hidden=false;
      } else { feedback.textContent='Not quite. Try another choice.'; feedback.className='hour-game-feedback is-try-again'; button.disabled=true; }
    }));
    preview.querySelector('.hour-play-again').addEventListener('click',renderGame);
    renderCode(p);
  }
  function renderDetail() {
    const step=steps[active], finished=done.has(active);
    detail.innerHTML='<p class="eyebrow">'+esc(step.time)+'</p><h4>'+esc(step.title)+'</h4><p>'+esc(step.learn)+'</p><p><strong>Try this:</strong> '+esc(step.task)+'</p><p class="hour-stretch"><strong>Extra challenge:</strong> '+esc(step.stretch)+'</p><button type="button" class="button primary" id="hour-mark-step">'+(finished?'Mission complete ✓':'Mark this mission done')+'</button>';
    $('#hour-mark-step').addEventListener('click',()=>{
      if(done.has(active)) done.delete(active); else done.add(active);
      if(done.has(active)===false) {} else { const next=steps.findIndex((_,i)=>!done.has(i)); if(next>=0) active=next; }
      renderSteps(); renderDetail(); save();
    });
  }
  function renderSteps() {
    list.innerHTML=steps.map((step,i)=>'<button type="button" class="hour-step-button'+(i===active?' is-active':'')+(done.has(i)?' is-done':'')+'" data-hour-step="'+i+'" aria-current="'+(i===active?'step':'false')+'"><span class="hour-step-number">'+(done.has(i)?'✓':String(i+1).padStart(2,'0'))+'</span><span><strong>'+esc(step.title)+'</strong><small>'+esc(step.time)+'</small></span></button>').join('');
    list.querySelectorAll('[data-hour-step]').forEach(button=>button.addEventListener('click',()=>{active=Number(button.dataset.hourStep);renderSteps();renderDetail();save();}));
    progress.value=done.size; progressText.textContent=done.size+' of 6 done';
  }
  [title,question,...options,correct,accent].forEach(field=>{field.addEventListener('input',()=>{renderGame();save();});field.addEventListener('change',()=>{renderGame();save();});});
  try {
    const saved=JSON.parse(localStorage.getItem(key)||'null');
    if(saved){
      if(typeof saved.title==='string') title.value=saved.title;
      if(typeof saved.question==='string') question.value=saved.question;
      if(Array.isArray(saved.options)) saved.options.forEach((value,i)=>{if(options[i]&&typeof value==='string') options[i].value=value;});
      if(['0','1','2','3'].includes(String(saved.correct))) correct.value=String(saved.correct);
      if(typeof saved.accent==='string'&&/^#[0-9a-f]{6}$/i.test(saved.accent)) accent.value=saved.accent;
      if(Number.isInteger(saved.active)&&saved.active>=0&&saved.active<steps.length) active=saved.active;
      if(Array.isArray(saved.done)) done=new Set(saved.done.filter(i=>Number.isInteger(i)&&i>=0&&i<steps.length));
    }
  } catch (_) {}
  $('#hour-builder-form').addEventListener('submit',event=>event.preventDefault());
  renderGame(); renderSteps(); renderDetail();
})();
