import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js';
import {
  getFirestore, collection, addDoc, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyBPHauBwkQDoC3-ucBwy3-7hiWCi04S8FQ",
  authDomain: "todoquiz-96739.firebaseapp.com",
  projectId: "todoquiz-96739",
  storageBucket: "todoquiz-96739.firebasestorage.app",
  messagingSenderId: "21861090865",
  appId: "1:21861090865:web:89d1b983f8727d96253710",
  measurementId: "G-DQMDS15PR2"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const questions = [
  {q:'What does HTML stand for?', a:['HyperText Markup Language','Home Tool Markup Language','Hyperlinks Text Markup Language','Hot Mail'], correct:0},
  {q:'Which tag is used to create a hyperlink?', a:['<link>','<a>','<href>','<nav>'], correct:1},
  {q:'Which CSS property controls text size?', a:['font-style','text-size','font-size','letter-spacing'], correct:2},
  {q:'How do you include a CSS file in HTML?', a:['<script src="style.css">','<link rel="stylesheet" href="style.css">','@import "style.css";','<style src="style.css">'], correct:1},
  {q:'Which property makes an element float?', a:['position','display','float','align'], correct:2},
  {q:'What does JS stand for?', a:['JavaScript','JavaSource','JustScript','JScript'], correct:0},
  {q:'How do you print to console in JS?', a:['console.log("Hi")','print("Hi")','echo("Hi")','log("Hi")'], correct:0},
  {q:'Which method parses a JSON string?', a:['JSON.stringify','JSON.parse','JSON.convert','JSON.toObject'], correct:1},
  {q:'Which framework is utility-first CSS?', a:['Bootstrap','Tailwind','Bulma','Materialize'], correct:1},
  {q:'Bootstrap grid has how many columns?', a:['8','10','12','16'], correct:2},
  {q:'Which attribute helps responsive images?', a:['srcset','responsive','media','sizes'], correct:0},
  {q:'Root-relative CSS unit is?', a:['em','rem','px','vh'], correct:1},
  {q:'Which pseudo-class for hover?', a:[':focus',':hover',':active',':visited'], correct:1},
  {q:'How do you declare a JS variable?', a:['var name','variable name','v name','dim name'], correct:0},
  {q:'Which keyword creates constant?', a:['let','var','const','fixed'], correct:2},
  {q:'Bootstrap class for green button?', a:['.btn-green','.btn-success','.btn-primary','.btn-light'], correct:1},
  {q:'CSS Flexbox aligns items along?', a:['cross-axis','main-axis','z-axis','none'], correct:1},
  {q:'In JS arrays start from?', a:['1','0','-1','undefined'], correct:1},
  {q:'Which tag defines the title of a webpage?', a:['<header>','<meta>','<title>','<head>'], correct:2},
  {q:'Which CSS property adds shadow to text?', a:['font-shadow','text-shadow','shadow','text-effect'], correct:1}
];

let answers = Array(questions.length).fill(null);
let current = 0;
let timer = null;
let timeLeft = 180;
let timerStarted = false;

const qBox = document.getElementById('questionBox');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitQuiz');
const timerEl = document.getElementById('timer');
const durationSelect = document.getElementById('quizDuration');

function formatTime(s){ const m = Math.floor(s/60).toString().padStart(2,'0'); const sec = (s%60).toString().padStart(2,'0'); return `${m}:${sec}`; }

function renderQuestion(){
  const item = questions[current];
  qBox.innerHTML = '';
  const qEl = document.createElement('div');
  qEl.innerHTML = `<div class="fw-semibold">Question ${current+1} of ${questions.length}</div><div class="mt-2 mb-3">${item.q}</div>`;
  const opts = document.createElement('div');
  item.a.forEach((opt, i)=>{
    const optEl = document.createElement('div');
    optEl.className = 'quiz-option';
    optEl.dataset.idx = i;
    if (answers[current] === i) optEl.classList.add('selected');
    optEl.textContent = opt;
    optEl.addEventListener('click', ()=> selectAnswer(i, optEl));
    opts.appendChild(optEl);
  });
  qBox.appendChild(qEl);
  qBox.appendChild(opts);
}

function selectAnswer(idx, el){
  if (!timerStarted){ startTimer(); timerStarted = true; }
  answers[current] = idx;
  document.querySelectorAll('.quiz-option').forEach(o=>o.classList.remove('selected'));
  el.classList.add('selected');
}

prevBtn.addEventListener('click', ()=>{ if (current>0){ current--; renderQuestion(); }});
nextBtn.addEventListener('click', ()=>{ if (current < questions.length-1){ current++; renderQuestion(); }});

durationSelect.addEventListener('change', ()=>{ if (timerStarted) return; timeLeft = +durationSelect.value; timerEl.textContent = formatTime(timeLeft); });

submitBtn.addEventListener('click', submitQuiz);

function startTimer(){
  timeLeft = +durationSelect.value;
  timerEl.textContent = formatTime(timeLeft);
  timer = setInterval(()=>{ timeLeft--; timerEl.textContent = formatTime(timeLeft); if(timeLeft<=0){ clearInterval(timer); finalizeQuiz(); } }, 1000);
}

async function submitQuiz(){
  if(!timerStarted){ if(!confirm('You did not start the timer yet. Submit anyway?')) return; }
  finalizeQuiz();
}

async function finalizeQuiz(){
  if(timer) clearInterval(timer);
  let score = 0, attempted = 0;
  answers.forEach((a,i)=>{ if(a !== null){ attempted++; if(a === questions[i].correct) score++; }});
  qBox.innerHTML = '';
  const resultBox = document.getElementById('quizResult');
  resultBox.classList.remove('d-none');
  resultBox.innerHTML = `<div class="h5">Result</div><div class="mt-2">Score: <strong>${score} / ${questions.length}</strong></div><div>Attempted: ${attempted}</div>`;
  try {
    const scoresColl = collection(db, 'scores');
    await addDoc(scoresColl, {
      score,
      total: questions.length,
      attempted,
      durationSelected: +durationSelect.value,
      timeLeftAtSubmit: timeLeft,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.error('Save score error', err);
  }
}

qBox.addEventListener('click', (e)=>{ const opt = e.target.closest('.quiz-option'); if(!opt) return; if(!timerStarted){ timerStarted=true; startTimer(); } document.querySelectorAll('.quiz-option').forEach(o=>o.classList.remove('selected')); opt.classList.add('selected'); answers[current]=parseInt(opt.dataset.idx,10); });

timerEl.textContent = formatTime(+durationSelect.value);
renderQuestion();
