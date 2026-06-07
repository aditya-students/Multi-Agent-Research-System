# 🧠 Multi-Agent AI Research System

An automated research pipeline powered by **Mistral AI** and **LangChain** that uses multiple AI agents to search the web, scrape content, write structured reports, and critically review them — all through a stunning dark-themed web dashboard.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.x-000000?style=flat&logo=flask&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-0.2+-1C3C3C?style=flat&logo=langchain&logoColor=white)
![Mistral AI](https://img.shields.io/badge/Mistral_AI-FF7000?style=flat&logo=mistral&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Pipeline Workflow](#-pipeline-workflow)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Setup & Installation](#-setup--installation)
- [Usage](#-usage)
- [Web Dashboard](#-web-dashboard)
- [How It Works (Deep Dive)](#-how-it-works-deep-dive)
- [API Keys Required](#-api-keys-required)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

This project demonstrates a **multi-agent AI system** where specialized AI agents collaborate in a sequential pipeline to produce high-quality research reports on any topic. Instead of relying on a single LLM call, the system breaks the research process into 4 distinct stages — each handled by a dedicated agent or chain with its own role and tools.

### Key Features

- 🔍 **Automated Web Search** — Finds the latest, most relevant information using Tavily Search API
- 📄 **Intelligent Web Scraping** — Automatically selects and scrapes the most relevant URLs for deeper content
- ✍️ **Structured Report Writing** — Generates professional research reports with Introduction, Key Findings, Conclusion, and Sources
- 🧠 **Critical Review** — An AI critic evaluates the report, providing a score (X/10), strengths, areas to improve, and a verdict
- 🌐 **Beautiful Web Dashboard** — Dark deep-space themed UI with real-time pipeline visualization
- ⚡ **Real-time Progress** — Typewriter-animated output, step-by-step pipeline progression, and live status tracking

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    USER INPUT (Topic)                   │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │     🔍 SEARCH AGENT         │
        │  (LangChain Agent + Tavily) │
        │  Finds top 5 web results    │
        └──────────────┬───────────────┘
                       │ search results
                       ▼
        ┌──────────────────────────────┐
        │     📄 READER AGENT         │
        │  (LangChain Agent + BS4)    │
        │  Scrapes most relevant URL  │
        └──────────────┬───────────────┘
                       │ scraped content
                       ▼
        ┌──────────────────────────────┐
        │     ✍️ WRITER CHAIN          │
        │  (Prompt → LLM → Parser)   │
        │  Writes structured report   │
        └──────────────┬───────────────┘
                       │ research report
                       ▼
        ┌──────────────────────────────┐
        │     🧠 CRITIC CHAIN         │
        │  (Prompt → LLM → Parser)   │
        │  Reviews & scores report    │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────────┐
        │      📊 FINAL OUTPUT        │
        │  Report + Score + Feedback  │
        └──────────────────────────────┘
```

---

## 🔄 Pipeline Workflow

| Step | Agent/Chain | Tool Used | Input | Output |
|------|-------------|-----------|-------|--------|
| **1** | Search Agent | `web_search` (Tavily API) | User's topic | Top 5 search results with titles, URLs, snippets |
| **2** | Reader Agent | `scrape_url` (BeautifulSoup) | Search results | Clean scraped text from the most relevant URL |
| **3** | Writer Chain | LLM (Mistral AI) | Search results + scraped content | Structured research report |
| **4** | Critic Chain | LLM (Mistral AI) | Research report | Score (X/10), strengths, improvements, verdict |

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Python 3.10+** | Core programming language |
| **LangChain** | Agent framework & chain orchestration |
| **Mistral AI** (`mistral-small-latest`) | LLM for all agents and chains |
| **Tavily API** | Real-time web search tool |
| **BeautifulSoup4** | HTML parsing and web scraping |
| **Flask** | Web server for the dashboard |
| **python-dotenv** | Environment variable management |

### Frontend
| Technology | Purpose |
|------------|---------|
| **HTML5** | Page structure |
| **CSS3** | Dark deep-space theme with glassmorphism |
| **Vanilla JavaScript** | Pipeline simulation & UI interactions |
| **Inter + JetBrains Mono** | Typography (Google Fonts) |

---

## 📁 Project Structure

```
Multi-Agent AI Research System/
│
├── .env                    # API keys (not tracked by git)
├── .gitignore              # Git ignore rules
├── requirements.txt        # Python dependencies
│
├── tools.py                # Custom LangChain tools
│   ├── web_search()        #   → Tavily-powered web search
│   └── scrape_url()        #   → BeautifulSoup URL scraper
│
├── agents.py               # Agent & chain definitions
│   ├── build_search_agent()#   → Search agent with web_search tool
│   ├── build_reader_agent()#   → Reader agent with scrape_url tool
│   ├── writer_chain        #   → Prompt | LLM | OutputParser
│   └── critic_chain        #   → Prompt | LLM | OutputParser
│
├── pipeline.py             # Main orchestration pipeline
│   └── run_research_pipeline(topic) → dict
│
├── app.py                  # Flask web server
│
├── templates/
│   └── index.html          # Dashboard UI
│
└── static/
    ├── style.css           # Dark theme styling
    └── script.js           # Frontend pipeline logic
```

---

## ⚙ Setup & Installation

### Prerequisites

- Python 3.10 or higher
- Git
- A [Tavily API key](https://tavily.com/) (free tier available)
- A [Mistral AI API key](https://console.mistral.ai/) (free tier available)

### Step 1: Clone the Repository

```bash
git clone https://github.com/aditya-students/Multi-Agent-Research-System.git
cd Multi-Agent-Research-System
```

### Step 2: Create a Virtual Environment

```bash
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
pip install langchain-mistralai flask
```

### Step 4: Set Up Environment Variables

Create a `.env` file in the project root:

```env
TAVILY_API_KEY=your_tavily_api_key_here
MISTRAL_API_KEY=your_mistral_api_key_here
```

---

## 🚀 Usage

### Option 1: Run via Terminal (CLI)

```bash
python pipeline.py
```

You'll be prompted to enter a research topic:

```
Enter a research topic : Artificial Intelligence in Healthcare 2025
```

The pipeline will execute all 4 steps sequentially and print the results in the terminal.

### Option 2: Run via Web Dashboard

```bash
python app.py
```

Then open your browser and go to:

```
http://127.0.0.1:5000
```

---

## 🌐 Web Dashboard

The web dashboard features a **deep-space dark theme** with:

- **🧠 Header** — Project title with a glowing brain icon and live status badge (Idle → Running → Done)
- **🔍 Search Bar** — Neon-bordered input field with a pulse-animated "Run Research" button
- **⚡ Pipeline Visualizer** — 4 glowing agent nodes connected by animated dashed lines with flowing glow effects
  - Each node lights up when active (teal glow), dims when idle, and shows a green checkmark when complete
- **📋 Output Panels** — 4 collapsible cards with colored left borders, showing typewriter-animated output for each step
- **📝 Final Report** — Rendered report with formatted sections, plus **Copy Report** and **Download .txt** buttons
- **🧠 Critic Score** — Large circular score badge with strengths, improvements, and verdict

### Design Specs
| Property | Value |
|----------|-------|
| Background | `#0d1117`, `#161b22` |
| Accent Colors | Cyan `#00d4aa`, Teal `#00b8d9`, Purple `#7c6fff` |
| Fonts | Inter (UI), JetBrains Mono (output) |
| Effects | Glassmorphism, neon glows, micro-animations |
| Responsive | ✅ Desktop & Mobile |

---

## 🔬 How It Works (Deep Dive)

### 1. `tools.py` — Custom LangChain Tools

Two tools are defined using the `@tool` decorator:

- **`web_search(query)`** — Calls the Tavily Search API with the user's query, retrieves the top 5 results, and formats them as title + URL + snippet strings.
- **`scrape_url(url)`** — Sends an HTTP GET request to the given URL, parses the HTML with BeautifulSoup, removes non-content elements (scripts, styles, nav, footer), and returns the first 3000 characters of clean text.

### 2. `agents.py` — Agents & Chains

The LLM is initialized once as a shared instance:
```python
llm = ChatMistralAI(model="mistral-small-latest", temperature=0)
```

**Agents** (autonomous — they decide when/how to use tools):
- `build_search_agent()` — Gets the `web_search` tool, autonomously decides the search query based on the user's topic.
- `build_reader_agent()` — Gets the `scrape_url` tool, picks the most relevant URL from search results and scrapes it.

**Chains** (deterministic — fixed prompt → LLM → output):
- `writer_chain` — Takes topic + research data, produces a structured report (Intro → Key Findings → Conclusion → Sources).
- `critic_chain` — Takes the report, outputs Score/10 + Strengths + Areas to Improve + Verdict.

### 3. `pipeline.py` — Orchestration

The `run_research_pipeline(topic)` function orchestrates everything:

1. Creates the search agent → invokes it with the topic → stores search results
2. Creates the reader agent → passes search results → stores scraped content
3. Combines search results + scraped content → passes to writer chain → stores report
4. Passes report to critic chain → stores feedback
5. Returns the complete state dictionary

### 4. `app.py` — Flask Server

A minimal Flask app that:
- Serves the dashboard HTML at `/`
- Serves static files (CSS, JS) from `/static/`

---

## 🔑 API Keys Required

| Service | Purpose | Free Tier | Get Key |
|---------|---------|-----------|---------|
| **Tavily** | Web search API | ✅ 1000 searches/month | [tavily.com](https://tavily.com/) |
| **Mistral AI** | LLM (mistral-small-latest) | ✅ Free API access | [console.mistral.ai](https://console.mistral.ai/) |

---

## 🤝 Contributing

Contributions are welcome! Here are some ideas:

- [ ] Connect the web UI to the real backend pipeline (SSE streaming)
- [ ] Add a history panel to store past research sessions
- [ ] Support multiple LLM providers (OpenAI, Anthropic, Gemini)
- [ ] Add PDF export for reports
- [ ] Implement a re-write loop based on critic feedback

### Steps to Contribute

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Aditya**

- GitHub: [@aditya-students](https://github.com/aditya-students)

---

<p align="center">
  Built with ❤️ using Mistral AI, LangChain, and Flask
</p>
