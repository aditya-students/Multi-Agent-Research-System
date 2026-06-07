/* ============================================
   Multi-Agent AI Research Dashboard — Script
   ============================================ */

(() => {
  'use strict';

  // ── DOM References ──
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const searchInput   = $('#search-input');
  const btnRun        = $('#btn-run');
  const btnReset      = $('#btn-reset');
  const statusBadge   = $('#status-badge');
  const statusText    = $('#status-text');
  const progressSection = $('#progress-section');
  const progressFill  = $('#progress-fill');
  const progressPct   = $('#progress-pct');
  const progressStep  = $('#progress-step');
  const reportSection = $('#report-section');
  const reportBody    = $('#report-body');
  const criticSection = $('#critic-section');
  const toast         = $('#toast');

  const pipelineNodes   = $$('.pipeline-node');
  const pipelineConns   = $$('.pipeline-connector');
  const outputCards     = $$('.output-card');

  // ── State ──
  let isRunning = false;
  let currentStep = -1;
  let stepTimers = [];
  let typewriterTimers = [];
  let abortController = null;

  // ── Helpers ──
  function setStatus(status, label) {
    statusBadge.setAttribute('data-status', status);
    statusText.textContent = label;
  }

  function setProgress(pct, stepLabel) {
    progressFill.style.width = pct + '%';
    progressPct.textContent = pct + '%';
    if (stepLabel) progressStep.textContent = stepLabel;
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }

  // ── Typewriter Effect ──
  function typewrite(element, text, speed = 8, callback) {
    let i = 0;
    element.textContent = '';

    const cursor = document.createElement('span');
    cursor.classList.add('typewriter-cursor');
    element.appendChild(cursor);

    function type() {
      if (i < text.length) {
        const textNode = document.createTextNode(text.charAt(i));
        element.insertBefore(textNode, cursor);
        i++;
        element.scrollTop = element.scrollHeight;
        const timerId = setTimeout(type, speed);
        typewriterTimers.push(timerId);
      } else {
        cursor.remove();
        if (callback) callback();
      }
    }
    type();
  }

  // ── Pipeline Node Control ──
  function setNodeState(index, state) {
    if (index >= 0 && index < pipelineNodes.length) {
      pipelineNodes[index].setAttribute('data-state', state);
    }
  }

  function setConnectorActive(index, active) {
    if (index >= 0 && index < pipelineConns.length) {
      pipelineConns[index].setAttribute('data-active', active.toString());
    }
  }

  function setNodeTime(index, timeStr) {
    if (index >= 0 && index < pipelineNodes.length) {
       pipelineNodes[index].querySelector('.node-time').textContent = timeStr;
    }
  }

  // ── Output Card Control ──
  function expandCard(index) {
    if (index >= 0 && index < outputCards.length) {
      outputCards[index].classList.add('expanded');
    }
  }

  function setCardStatus(index, status) {
    if (index < 0 || index >= outputCards.length) return;
    const card = outputCards[index];
    card.classList.remove('active', 'done');
    if (status) card.classList.add(status);

    const statusEl = card.querySelector('.output-step-status');
    if (status === 'active') statusEl.textContent = 'Running...';
    else if (status === 'done') statusEl.textContent = 'Complete';
    else statusEl.textContent = 'Waiting';
  }

  // ── Parse Critic Feedback ──
  function renderCriticFeedback(feedbackStr) {
    // Basic parser for the expected format
    let scoreMatch = feedbackStr.match(/Score:\s*([0-9.]+\/10)/i);
    let score = scoreMatch ? scoreMatch[1] : '?/10';
    
    // Use regex to roughly separate the sections
    let strengths = '';
    let areasToImprove = '';
    let verdict = '';
    
    let strengthsMatch = feedbackStr.match(/Strengths:([\s\S]*?)Areas to Improve:/i);
    if(strengthsMatch) strengths = strengthsMatch[1].trim();
    
    let areasMatch = feedbackStr.match(/Areas to Improve:([\s\S]*?)One line verdict:/i);
    if(areasMatch) areasToImprove = areasMatch[1].trim();
    
    let verdictMatch = feedbackStr.match(/One line verdict:([\s\S]*)$/i);
    if(verdictMatch) verdict = verdictMatch[1].trim();

    // Fallback if parsing fails
    if(!strengths && !areasToImprove) {
      verdict = feedbackStr;
    }

    const html = `
      <div style="text-align: center;">
        <div class="critic-score">
          <span class="critic-score-value">${score}</span>
          <span class="critic-score-label">Critic Score</span>
        </div>
      </div>
      <div class="report-body" style="margin-top: 40px;">
        <h2>💪 Strengths</h2>
        <div>${marked.parse(strengths || 'N/A')}</div>
        <h2>🔧 Areas to Improve</h2>
        <div>${marked.parse(areasToImprove || 'N/A')}</div>
        <h2>⚡ One-Line Verdict</h2>
        <p><em>${verdict || 'N/A'}</em></p>
      </div>
    `;
    criticSection.innerHTML = `
      <div class="report-header">
        <span class="report-title">🧠 Critic Review</span>
      </div>
      <div class="report-card">${html}</div>
    `;
    criticSection.classList.add('visible');
  }

  // ── Run Pipeline ──
  async function runPipeline() {
    const topic = searchInput.value.trim();
    if (!topic || isRunning) return;

    isRunning = true;
    currentStep = -1;

    // UI: Lock input
    searchInput.disabled = true;
    btnRun.disabled = true;
    btnRun.classList.add('running', 'pulse');
    setTimeout(() => btnRun.classList.remove('pulse'), 600);
    btnReset.classList.add('visible');

    // Status
    setStatus('running', 'Running');
    progressSection.classList.add('visible');
    setProgress(0, 'Initializing pipeline...');

    // Reset all nodes
    pipelineNodes.forEach(n => n.setAttribute('data-state', 'idle'));
    pipelineConns.forEach(c => c.setAttribute('data-active', 'false'));
    outputCards.forEach(c => {
      c.classList.remove('expanded', 'active', 'done');
      c.querySelector('.output-step-status').textContent = 'Waiting';
      c.querySelector('.output-content').textContent = '';
    });
    reportSection.classList.remove('visible');
    criticSection.classList.remove('visible');

    abortController = new AbortController();

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
        signal: abortController.signal
      });

      if (!response.ok) throw new Error('API request failed');

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        
        let boundary = buffer.indexOf('\n\n');
        while (boundary !== -1) {
          const chunk = buffer.slice(0, boundary).trim();
          buffer = buffer.slice(boundary + 2);
          
          if (chunk.startsWith('data: ')) {
            const dataStr = chunk.slice(6);
            if(dataStr) {
              const event = JSON.parse(dataStr);
              handlePipelineEvent(event);
            }
          }
          boundary = buffer.indexOf('\n\n');
        }
      }
    } catch (err) {
      if(err.name === 'AbortError') {
        showToast("Pipeline cancelled.");
      } else {
        console.error(err);
        showToast("Error running pipeline.");
        setStatus('idle', 'Error');
        btnRun.classList.remove('running');
        btnRun.disabled = false;
        isRunning = false;
      }
    }
  }

  function handlePipelineEvent(event) {
    const stepIdx = event.step - 1; // 0-based for UI arrays
    
    if (event.status === 'start') {
      currentStep = stepIdx;
      setNodeState(stepIdx, 'active');
      if (stepIdx > 0) setConnectorActive(stepIdx - 1, true);
      setCardStatus(stepIdx, 'active');
      expandCard(stepIdx);
      
      const pct = Math.round((stepIdx / 4) * 100) + 5;
      setProgress(pct, `Step ${event.step}: ${event.name}`);
      
      const startTime = Date.now();
      const timerInterval = setInterval(() => {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        setNodeTime(stepIdx, elapsed + 's');
      }, 100);
      stepTimers.push(timerInterval);
    } 
    else if (event.status === 'done') {
      // Clear latest timer
      if (stepTimers.length > 0) {
        clearInterval(stepTimers.pop());
      }
      if(event.time) {
        setNodeTime(stepIdx, event.time + 's');
      }
      setNodeState(stepIdx, 'done');
      setCardStatus(stepIdx, 'done');
      
      const pct = Math.round((event.step / 4) * 100);
      setProgress(pct, `Step ${event.step} complete`);
      
      if(event.output) {
        const outputEl = outputCards[stepIdx].querySelector('.output-content');
        // Fast typewrite for real data
        typewrite(outputEl, event.output, 1);
      }
    } 
    else if (event.status === 'error') {
      showToast(`Error in ${event.name}`);
      if (stepTimers.length > 0) clearInterval(stepTimers.pop());
      setNodeState(stepIdx, 'idle');
      setCardStatus(stepIdx, 'waiting');
      const outputEl = outputCards[stepIdx].querySelector('.output-content');
      outputEl.textContent = `Error: ${event.output}`;
      
      btnRun.classList.remove('running');
      btnRun.disabled = false;
      setStatus('idle', 'Failed');
      isRunning = false;
    }
    else if (event.status === 'complete') {
      isRunning = false;
      setStatus('done', 'Done');
      setProgress(100, 'Pipeline complete');
      btnRun.classList.remove('running');
      btnRun.disabled = false;

      setTimeout(() => {
        reportBody.innerHTML = marked.parse(event.report || '');
        reportSection.classList.add('visible');
      }, 400);

      setTimeout(() => {
        renderCriticFeedback(event.feedback || '');
      }, 800);
    }
  }

  // ── Reset ──
  function resetPipeline() {
    if(abortController) abortController.abort();

    stepTimers.forEach(clearTimeout);
    stepTimers.forEach(clearInterval);
    stepTimers = [];
    typewriterTimers.forEach(clearTimeout);
    typewriterTimers = [];

    isRunning = false;
    currentStep = -1;

    searchInput.disabled = false;
    searchInput.value = '';
    searchInput.focus();

    btnRun.disabled = false;
    btnRun.classList.remove('running');
    btnReset.classList.remove('visible');

    setStatus('idle', 'Idle');
    progressSection.classList.remove('visible');
    setProgress(0, '');

    pipelineNodes.forEach(n => {
      n.setAttribute('data-state', 'idle');
      n.querySelector('.node-time').textContent = '';
    });
    pipelineConns.forEach(c => c.setAttribute('data-active', 'false'));

    outputCards.forEach(c => {
      c.classList.remove('expanded', 'active', 'done');
      c.querySelector('.output-step-status').textContent = 'Waiting';
      c.querySelector('.output-content').textContent = '';
    });

    reportSection.classList.remove('visible');
    criticSection.classList.remove('visible');
  }

  // ── Copy Report ──
  function copyReport() {
    const text = reportBody.innerText;
    navigator.clipboard.writeText(text).then(() => {
      const btn = $('#btn-copy');
      btn.classList.add('copied');
      btn.innerHTML = '✓ Copied';
      showToast('Report copied to clipboard!');
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = '📋 Copy Report';
      }, 2000);
    });
  }

  // ── Download Report ──
  function downloadReport() {
    const text = reportBody.innerText;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'research_report.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Report downloaded!');
  }

  // ── Toggle Output Card ──
  function toggleCard(card) {
    card.classList.toggle('expanded');
  }

  // ── Event Listeners ──
  btnRun.addEventListener('click', runPipeline);
  btnReset.addEventListener('click', resetPipeline);
  $('#btn-copy').addEventListener('click', copyReport);
  $('#btn-download').addEventListener('click', downloadReport);

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runPipeline();
  });

  outputCards.forEach(card => {
    const header = card.querySelector('.output-header');
    header.addEventListener('click', () => toggleCard(card));
  });

})();
