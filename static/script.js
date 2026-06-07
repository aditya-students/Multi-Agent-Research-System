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

  // ── Step Configuration ──
  const steps = [
    {
      name: 'Search Agent',
      icon: '🔍',
      delay: 2200,
      output: `Searching for: "{{TOPIC}}"...\n\n` +
        `[Tavily API] Querying top 5 results...\n\n` +
        `─────────────────────────────────────\n` +
        `Title: The Future of {{TOPIC}} — 2025 Deep Dive\n` +
        `URL:   https://techreview.com/{{SLUG}}-2025\n` +
        `Snippet: Recent breakthroughs in {{TOPIC}} are reshaping the industry landscape. Experts predict a 40% increase in adoption by Q4 2025, driven by advances in automation and AI-driven analytics...\n\n` +
        `─────────────────────────────────────\n` +
        `Title: {{TOPIC}}: A Comprehensive Market Analysis\n` +
        `URL:   https://marketresearch.io/{{SLUG}}-analysis\n` +
        `Snippet: The global market for {{TOPIC}} is projected to reach $128B by 2030, with a CAGR of 28.5%. Key players include major tech corporations investing heavily in R&D...\n\n` +
        `─────────────────────────────────────\n` +
        `Title: How {{TOPIC}} Is Changing Everything\n` +
        `URL:   https://wired.com/story/{{SLUG}}-revolution\n` +
        `Snippet: From healthcare to finance, {{TOPIC}} applications are delivering measurable results. A Stanford study found 35% efficiency gains in early adopters...\n\n` +
        `─────────────────────────────────────\n` +
        `Title: Top 10 Trends in {{TOPIC}} for 2025\n` +
        `URL:   https://forbes.com/{{SLUG}}-trends-2025\n` +
        `Snippet: Industry leaders identify edge computing, federated learning, and responsible AI as the top trends shaping {{TOPIC}} in 2025 and beyond...\n\n` +
        `─────────────────────────────────────\n` +
        `Title: {{TOPIC}} Research Papers & Breakthroughs\n` +
        `URL:   https://arxiv.org/list/{{SLUG}}\n` +
        `Snippet: Over 2,400 papers published in 2024-2025 focus on novel approaches to {{TOPIC}}, including transformer architectures and multi-modal learning systems...\n\n` +
        `✅ Found 5 relevant results.`,
    },
    {
      name: 'Reader Agent',
      icon: '📄',
      delay: 2500,
      output: `Analyzing search results for most relevant URL...\n` +
        `Selected: https://techreview.com/{{SLUG}}-2025\n\n` +
        `[Scraping] Sending GET request...\n` +
        `[Scraping] Status: 200 OK\n` +
        `[Scraping] Cleaning HTML — removing scripts, styles, nav, footer...\n` +
        `[Scraping] Extracted 2,847 characters of clean text.\n\n` +
        `── Scraped Content ──────────────────\n\n` +
        `The landscape of {{TOPIC}} has undergone a dramatic transformation in the past 18 months. ` +
        `What was once considered an emerging technology has now become a cornerstone of enterprise strategy across ` +
        `virtually every sector.\n\n` +
        `Key developments include:\n` +
        `• Automated decision-making systems achieving 94% accuracy in controlled environments\n` +
        `• Integration costs reduced by 60% compared to 2023 benchmarks\n` +
        `• New regulatory frameworks established in 23 countries\n` +
        `• Open-source tooling maturity reaching enterprise-grade quality\n\n` +
        `Experts at leading research institutions emphasize the importance of responsible deployment, ` +
        `citing both the enormous potential and the need for governance frameworks that keep pace with technological advancement.\n\n` +
        `The article further discusses three case studies where {{TOPIC}} implementations delivered ` +
        `ROI within 6 months, a marked improvement from the 18-24 month timeline seen in earlier adoption cycles.\n\n` +
        `✅ Scraping complete.`,
    },
    {
      name: 'Writer Chain',
      icon: '✍️',
      delay: 3000,
      output: `Generating structured research report...\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `## Introduction\n\n` +
        `{{TOPIC}} represents one of the most significant technological shifts of the current decade. ` +
        `This report synthesizes findings from multiple authoritative sources to provide a comprehensive overview ` +
        `of the current state, key developments, and future trajectory of this rapidly evolving field.\n\n` +
        `## Key Findings\n\n` +
        `### 1. Unprecedented Market Growth\n` +
        `The global market for {{TOPIC}} is projected to reach $128 billion by 2030, growing at a CAGR of 28.5%. ` +
        `This growth is primarily driven by enterprise adoption across healthcare, finance, manufacturing, and logistics sectors. ` +
        `Investment in R&D has increased by 45% year-over-year, with major tech corporations allocating significant resources to innovation.\n\n` +
        `### 2. Technological Maturation\n` +
        `Recent breakthroughs have pushed accuracy rates to 94% in controlled environments, while integration costs ` +
        `have decreased by 60% compared to 2023. The emergence of open-source frameworks has democratized access, ` +
        `enabling smaller organizations to leverage capabilities previously reserved for well-funded enterprises. ` +
        `Transformer architectures and multi-modal learning systems represent the cutting edge of research.\n\n` +
        `### 3. Regulatory & Ethical Landscape\n` +
        `23 countries have established new regulatory frameworks in the past year. The emphasis on responsible deployment ` +
        `reflects growing awareness of both opportunities and risks. Industry leaders identify edge computing, ` +
        `federated learning, and responsible AI as the top trends shaping the field in 2025.\n\n` +
        `## Conclusion\n\n` +
        `{{TOPIC}} has transitioned from an emerging technology to a strategic imperative. Organizations that invest ` +
        `in building robust capabilities now will be well-positioned to capture the significant value this technology promises. ` +
        `However, success requires a balanced approach that pairs innovation with governance.\n\n` +
        `## Sources\n` +
        `• https://techreview.com/{{SLUG}}-2025\n` +
        `• https://marketresearch.io/{{SLUG}}-analysis\n` +
        `• https://wired.com/story/{{SLUG}}-revolution\n` +
        `• https://forbes.com/{{SLUG}}-trends-2025\n` +
        `• https://arxiv.org/list/{{SLUG}}\n\n` +
        `✅ Report generated.`,
    },
    {
      name: 'Critic Chain',
      icon: '🧠',
      delay: 2000,
      output: `Evaluating research report quality...\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `Score: 7/10\n\n` +
        `Strengths:\n` +
        `• Well-organized structure with clear sections\n` +
        `• Includes concrete data points and statistics\n` +
        `• Balanced perspective covering growth, technology, and regulation\n` +
        `• Sources are cited and verifiable\n\n` +
        `Areas to Improve:\n` +
        `• Could include more specific case studies and real-world examples\n` +
        `• The conclusion could offer more actionable recommendations\n` +
        `• Missing discussion of potential risks and failure modes\n` +
        `• Would benefit from comparative analysis with competing technologies\n\n` +
        `One line verdict:\n` +
        `A solid, well-structured overview that provides good foundational understanding but would benefit from deeper analysis and more critical examination of limitations.\n\n` +
        `✅ Review complete.`,
    },
  ];

  // ── State ──
  let isRunning = false;
  let currentStep = -1;
  let stepTimers = [];
  let typewriterTimers = [];

  // ── Helpers ──
  function slugify(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function fillTemplate(text, topic) {
    const slug = slugify(topic);
    return text.replace(/\{\{TOPIC\}\}/g, topic).replace(/\{\{SLUG\}\}/g, slug);
  }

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

    // Add cursor
    const cursor = document.createElement('span');
    cursor.classList.add('typewriter-cursor');
    element.appendChild(cursor);

    function type() {
      if (i < text.length) {
        // Insert character before cursor
        const textNode = document.createTextNode(text.charAt(i));
        element.insertBefore(textNode, cursor);
        i++;

        // Auto-scroll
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
    if (index < pipelineNodes.length) {
      pipelineNodes[index].setAttribute('data-state', state);
    }
  }

  function setConnectorActive(index, active) {
    if (index < pipelineConns.length) {
      pipelineConns[index].setAttribute('data-active', active.toString());
    }
  }

  // ── Output Card Control ──
  function expandCard(index) {
    outputCards[index].classList.add('expanded');
  }

  function setCardStatus(index, status) {
    const card = outputCards[index];
    card.classList.remove('active', 'done');
    if (status) card.classList.add(status);

    const statusEl = card.querySelector('.output-step-status');
    if (status === 'active') statusEl.textContent = 'Running...';
    else if (status === 'done') statusEl.textContent = 'Complete';
    else statusEl.textContent = 'Waiting';
  }

  // ── Format Report for Display ──
  function formatReport(topic) {
    const slug = slugify(topic);
    return `
      <h2>📋 Introduction</h2>
      <p><strong>${topic}</strong> represents one of the most significant technological shifts of the current decade. This report synthesizes findings from multiple authoritative sources to provide a comprehensive overview of the current state, key developments, and future trajectory of this rapidly evolving field.</p>

      <h2>🔑 Key Findings</h2>

      <h3>1. Unprecedented Market Growth</h3>
      <p>The global market for ${topic} is projected to reach <strong>$128 billion by 2030</strong>, growing at a CAGR of 28.5%. This growth is primarily driven by enterprise adoption across healthcare, finance, manufacturing, and logistics sectors. Investment in R&D has increased by <strong>45% year-over-year</strong>.</p>

      <h3>2. Technological Maturation</h3>
      <p>Recent breakthroughs have pushed accuracy rates to <strong>94%</strong> in controlled environments, while integration costs have decreased by <strong>60%</strong> compared to 2023. The emergence of open-source frameworks has democratized access, enabling smaller organizations to leverage capabilities previously reserved for well-funded enterprises.</p>

      <h3>3. Regulatory & Ethical Landscape</h3>
      <p><strong>23 countries</strong> have established new regulatory frameworks in the past year. Industry leaders identify edge computing, federated learning, and responsible AI as the top trends shaping the field in 2025.</p>

      <h2>📌 Conclusion</h2>
      <p>${topic} has transitioned from an emerging technology to a strategic imperative. Organizations that invest in building robust capabilities now will be well-positioned to capture the significant value this technology promises. However, success requires a balanced approach that pairs <strong>innovation with governance</strong>.</p>

      <h2>🔗 Sources</h2>
      <ul>
        <li><a href="#">https://techreview.com/${slug}-2025</a></li>
        <li><a href="#">https://marketresearch.io/${slug}-analysis</a></li>
        <li><a href="#">https://wired.com/story/${slug}-revolution</a></li>
        <li><a href="#">https://forbes.com/${slug}-trends-2025</a></li>
        <li><a href="#">https://arxiv.org/list/${slug}</a></li>
      </ul>
    `;
  }

  // ── Build Critic Section ──
  function showCriticScore() {
    criticSection.classList.add('visible');
  }

  // ── Run Pipeline ──
  function runPipeline() {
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

    // Start step 0
    executeStep(0, topic);
  }

  function executeStep(stepIdx, topic) {
    if (stepIdx >= steps.length) {
      // All done
      finishPipeline(topic);
      return;
    }

    currentStep = stepIdx;
    const step = steps[stepIdx];
    const pctStart = Math.round((stepIdx / steps.length) * 100);
    const pctEnd = Math.round(((stepIdx + 1) / steps.length) * 100);

    // Activate node
    setNodeState(stepIdx, 'active');
    if (stepIdx > 0) setConnectorActive(stepIdx - 1, true);

    // Activate output card
    setCardStatus(stepIdx, 'active');
    expandCard(stepIdx);

    // Progress
    setProgress(pctStart + 5, `Step ${stepIdx + 1}: ${step.name}`);

    // Start timer for node
    const startTime = Date.now();
    const timeEl = pipelineNodes[stepIdx].querySelector('.node-time');
    const timerInterval = setInterval(() => {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      timeEl.textContent = elapsed + 's';
    }, 100);
    stepTimers.push(timerInterval);

    // Typewriter output
    const outputEl = outputCards[stepIdx].querySelector('.output-content');
    const outputText = fillTemplate(step.output, topic);

    typewrite(outputEl, outputText, 6, () => {
      // Step complete
      clearInterval(timerInterval);
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      timeEl.textContent = elapsed + 's';

      setNodeState(stepIdx, 'done');
      setCardStatus(stepIdx, 'done');
      setProgress(pctEnd, `Step ${stepIdx + 1} complete`);

      // Small pause then next step
      const nextTimer = setTimeout(() => {
        executeStep(stepIdx + 1, topic);
      }, 500);
      stepTimers.push(nextTimer);
    });
  }

  function finishPipeline(topic) {
    isRunning = false;

    setStatus('done', 'Done');
    setProgress(100, 'Pipeline complete');
    btnRun.classList.remove('running');
    btnRun.disabled = false;

    // Show final report
    setTimeout(() => {
      reportBody.innerHTML = formatReport(topic);
      reportSection.classList.add('visible');
    }, 400);

    // Show critic score
    setTimeout(() => {
      showCriticScore();
    }, 800);
  }

  // ── Reset ──
  function resetPipeline() {
    // Clear all timers
    stepTimers.forEach(clearTimeout);
    stepTimers.forEach(clearInterval);
    stepTimers = [];
    typewriterTimers.forEach(clearTimeout);
    typewriterTimers = [];

    isRunning = false;
    currentStep = -1;

    // Reset input
    searchInput.disabled = false;
    searchInput.value = '';
    searchInput.focus();

    // Reset button
    btnRun.disabled = false;
    btnRun.classList.remove('running');
    btnReset.classList.remove('visible');

    // Reset status
    setStatus('idle', 'Idle');

    // Reset progress
    progressSection.classList.remove('visible');
    setProgress(0, '');

    // Reset nodes
    pipelineNodes.forEach(n => {
      n.setAttribute('data-state', 'idle');
      n.querySelector('.node-time').textContent = '';
    });
    pipelineConns.forEach(c => c.setAttribute('data-active', 'false'));

    // Reset output cards
    outputCards.forEach(c => {
      c.classList.remove('expanded', 'active', 'done');
      c.querySelector('.output-step-status').textContent = 'Waiting';
      c.querySelector('.output-content').textContent = '';
    });

    // Hide report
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

  // Enter key to run
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runPipeline();
  });

  // Output card toggle
  outputCards.forEach(card => {
    const header = card.querySelector('.output-header');
    header.addEventListener('click', () => toggleCard(card));
  });

})();
