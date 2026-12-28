# 📡 ArabTech Pulse — MENA Tech, IT & AI Job Market Analytics

<div align="center">

![ArabTech Pulse Live Dashboard — Dark Mode](assets/dashboard-dark.png)

[![Live Dashboard](https://img.shields.io/badge/Live_Demo-Interactive_Dashboard-F59E0B?style=for-the-badge&logo=googlechrome&logoColor=black)](https://islamyasser424-design.github.io/ArabTech-Pulse-Job-Market-Analytics/)
[![Open In Colab](https://img.shields.io/badge/Google_Colab-Run_Python_Pipeline-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=black)](https://colab.research.google.com/github/islamyasser424-design/ArabTech-Pulse-Job-Market-Analytics/blob/main/MENA_Tech_Pulse_Pipeline.ipynb)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Pandas](https://img.shields.io/badge/Pandas_%26_NumPy-Data_ETL-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![Google Sheets](https://img.shields.io/badge/Google_Sheets-Live_Data_Store-34A853?style=for-the-badge&logo=googlesheets&logoColor=white)](https://www.google.com/sheets/about/)
[![Chart.js](https://img.shields.io/badge/Chart.js-v4.4.7-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![PapaParse](https://img.shields.io/badge/PapaParse-v5.4.1-10B981?style=for-the-badge)]()
[![Dual Theme](https://img.shields.io/badge/UI%2FUX-Dark_%26_Light_Mode-0066FF?style=for-the-badge)]()
[![Portfolio](https://img.shields.io/badge/Live_Portfolio-Islam_Yasser-F59E0B?style=for-the-badge&logo=googlechrome&logoColor=black)](https://islamyasser424-design.github.io/portfolio-/)

<p align="center">
  <strong>An end-to-end Python data engineering, exploratory analysis, and live Web BI platform tracking 5,608 verified Tech, IT &amp; AI job postings and 10,829 cleaned skill mentions across MENA markets — powered by Python (JobSpy, Pandas, Matplotlib/Seaborn), Google Sheets live storage, and a zero-build Chart.js interactive dashboard.</strong>
</p>

[🌐 Open Live Dashboard](https://islamyasser424-design.github.io/ArabTech-Pulse-Job-Market-Analytics/) • [**🏛️ Pipeline Architecture**](#-end-to-end-pipeline-architecture) • [**📊 Verified Market KPIs**](#-verified-market-kpis--python-audit) • [**🔍 Data & AI Deep Dive**](#-python-deep-dive-mena-data--ai-market) • [**📖 ملخص المشروع بالعربية**](#-ملخص-المشروع-باللغة-العربية)

</div>

---

## 📑 Table of Contents
- [Executive Overview & Problem Statement](#-executive-overview--problem-statement)
- [End-to-End Pipeline Architecture](#-end-to-end-pipeline-architecture)
- [Verified Market KPIs & Python Audit](#-verified-market-kpis--python-audit)
- [Python Deep Dive: MENA Data & AI Market](#-python-deep-dive-mena-data--ai-market)
- [Top In-Demand Skills & Junior vs. Mid-Level Gap](#-top-in-demand-skills--junior-vs-mid-level-gap)
- [Interactive Web BI Dashboard Features](#-interactive-web-bi-dashboard-features)
- [Repository Structure & Tech Stack](#-repository-structure--tech-stack)
- [Local Setup & Reproduction](#-local-setup--reproduction)
- [ملخص المشروع باللغة العربية](#-ملخص-المشروع-باللغة-العربية)
- [Author & Connect](#-author--connect)

---

## 📌 Executive Overview & Problem Statement

Tech hiring across the Middle East & North Africa (MENA) is fragmented across regional job boards, inconsistent local currencies, ambiguous seniority labels, and opaque salary postings (**90.2%** of listings omit salary). Candidates, hiring managers, and educators lack a unified, data-driven benchmark answering:

1. **Where is real tech hiring concentrated** across Egypt, Saudi Arabia, UAE, Qatar, Kuwait, and Jordan?
2. **Which technical skills truly drive demand** across 8 core tech domains — and what distinguishes **Junior vs. Mid-Level Data Analyst** expectations?
3. **What are realistic USD monthly salary benchmarks** once multi-currency, hourly/annual postings are normalized into clean monthly USD?
4. **How large is the shift toward Emerging & AI roles** (Prompt Engineers, Generative AI, MLOps, AI Automation) and Remote work across MENA?

**ArabTech Pulse** solves this with a reproducible **Python ETL & statistical analysis notebook** (`MENA_Tech_Pulse_Pipeline.ipynb`) synced directly into a **two-table Google Sheets relational store** (`Fact_Jobs` + `Bridge_Skills`) that powers a **live, auto-refreshing Chart.js Web BI dashboard** deployed on GitHub Pages.

---

## 🏛️ End-to-End Pipeline Architecture

```mermaid
flowchart TD
    subgraph S1["Phase 1: Automated Ingestion (Python + JobSpy)"]
        A1["32 Target Tech Roles across 8 Domains<br/>6 MENA Markets (Egypt, KSA, UAE, Qatar, Kuwait, Jordan)"] --> B1["JobSpy Multi-Board Scraper<br/>5,645 Raw Job Postings · 11,905 Raw Skill Mentions"]
    end

    subgraph S2["Phase 2: Python Cleaning, Normalization & Audit (Pandas / NumPy)"]
        B1 --> C1["Deduplication & Text Hygiene<br/>5,608 Clean Jobs · Zero Null Titles/Dates"]
        C1 --> C2["USD Salary Normalization & Status Tagging<br/>552 Disclosed Monthly/Annual USD Salaries (9.8%)"]
        C1 --> C3["Regex Skill Extraction & False-Positive Filtering<br/>Removed 'make'/'go' noise → 10,829 Clean Skill Rows"]
    end

    subgraph S3["Phase 3: Relational Cloud Store & Python Visual EDA"]
        C2 & C3 --> D1["Google Sheets Relational Tables (gspread)<br/>• Fact_Jobs (5,608 rows × 18 fields)<br/>• Bridge_Skills (10,829 rows joined by job_id)"]
        C2 & C3 --> D2["Python Visual EDA (Matplotlib & Seaborn)<br/>Domain Splits, Salary Benchmarks & Junior vs. Mid-Level Gaps"]
    end

    subgraph S4["Phase 4: Zero-Build Live Web BI (GitHub Pages)"]
        D1 --> E1["Live GViz CSV Sync (PapaParse 5.x · 5-Min Auto-Refresh)"]
        E1 --> E2["6 Cross-Filtering Chart.js Visuals + 7 Slicers<br/>Sortable Paginated Job Explorer · CSV Export · Dark/Light Theme"]
    end
```

---

## 📊 Verified Market KPIs & Python Audit

Every figure below is directly audited from the cleaned `Fact_Jobs` and `Bridge_Skills` tables produced by `MENA_Tech_Pulse_Pipeline.ipynb`:

| Metric | Audited Value | Analytical Context |
| :--- | :--- | :--- |
| **Clean Verified Job Postings** | **5,608** | Deduplicated from 5,645 scraped listings across MENA markets |
| **Clean Skill Mentions (`Bridge_Skills`)** | **10,829** | Audited down from 11,839 after stripping false-positive tokens (`make`, `go`) |
| **Emerging Tech & AI Roles** | **581** | Prompt Eng, GenAI, AI Automation, MLOps, Low-Code, Blockchain |
| **Tech Domains Tracked** | **8 Domains** | Data & AI, Software Eng, IT & Infra, Cloud & DevOps, Cybersecurity, Emerging Tech, QA, Product |
| **Remote Work Share** | **3.0%** | 170 Remote vs. 5,438 On-site postings across the full market |
| **Salary Transparency Rate** | **9.8%** | 552 Disclosed USD salaries vs. 5,056 (90.2%) Not Disclosed |
| **Overall Median Monthly Salary** | **$1,890 / mo** | Normalized USD monthly benchmark across disclosed postings |
| **#1 In-Demand Technical Skill** | **Python** | 591 job mentions (10.5% of all listings), followed closely by SQL (545) |

---

## 🔍 Python Deep Dive: MENA Data & AI Market

Beyond aggregate market metrics, `MENA_Tech_Pulse_Pipeline.ipynb` runs dedicated statistical deep dives on **Data & AI** (`1,514` jobs — **27.0%** of all MENA tech demand across `809` unique companies) and **Data Analyst** roles (`291` jobs — **5.2%** across `211` companies):

### 1. Data & AI Median Monthly Salaries (USD) by Role
| Data & AI Role | Disclosed Sample | Median Monthly Salary (USD) | Mean Monthly Salary (USD) |
| :--- | :---: | :---: | :---: |
| **Machine Learning Engineer** | 3 | **$3,375** | $8,625 |
| **Business Intelligence** | 28 | **$2,789** | $3,495 |
| **Data Engineer** | 37 | **$2,700** | $3,044 |
| **Data Analyst** | 25 | **$1,822** | $2,768 |
| **AI Engineer** | 14 | **$1,688** | $2,010 |
| **Data Scientist** | 5 | **$1,462** | $2,790 |

> **Overall Data & AI Benchmark:** Median **$2,423/mo** (Mean **$3,104/mo**) across 112 disclosed salaries (`7.4%` transparency, `2.4%` remote share).

### 2. Data Analyst Monthly Salary Benchmark (USD) by Country
| Country | Disclosed Sample | Median Monthly Salary (USD) | Mean Monthly Salary (USD) |
| :--- | :---: | :---: | :---: |
| **Saudi Arabia** | 5 | **$4,050** | $3,405 |
| **Qatar** | 5 | **$1,890** | $1,876 |
| **UAE** | 13 | **$1,620** | $3,188 |
| **Egypt** | 2 | **$670** | $670 |

*Top Companies Hiring Data Analysts in Dataset:* Grupo AXO (12), Muller's Solutions (7), McKinsey & Company (5), Capitex (5), Al-Futtaim (4), Henkel (4), Amazon.com (3), Tamara (3).

---

## 🧠 Top In-Demand Skills & Junior vs. Mid-Level Gap

### Top 10 Market-Wide Tech Skills (`Bridge_Skills` — 10,829 Clean Mentions)
| Rank | Skill | Job Mentions | Share of Clean Jobs |
| :---: | :--- | :---: | :---: |
| 1 | **Python** | 591 | 10.5% |
| 2 | **SQL** | 545 | 9.7% |
| 3 | **Azure** | 518 | 9.2% |
| 4 | **CI/CD** | 454 | 8.1% |
| 5 | **Excel** | 428 | 7.6% |
| 6 | **Agile** | 384 | 6.8% |
| 7 | **AWS** | 373 | 6.7% |
| 8 | **Git** | 324 | 5.8% |
| 9 | **SAP** | 275 | 4.9% |
| 10 | **Kubernetes** | 264 | 4.7% |

### Data Analyst Skills Shift: Entry/Junior (`n=19`) vs. Mid-Level (`n=220`)
| Skill | Entry / Junior (%) | Mid-Level (%) | Shift (Mid − Jr) |
| :--- | :---: | :---: | :---: |
| **Excel** | **47.4%** | 34.5% | −12.9 pts *(core entry baseline)* |
| **SQL** | 21.1% | **25.0%** | +3.9 pts |
| **Power BI** | 15.8% | **23.6%** | **+7.8 pts** |
| **Tableau** | 5.3% | **14.5%** | **+9.2 pts** |
| **Python** | 5.3% | **13.2%** | **+7.9 pts** |
| **Agile** | 0.0% | **6.8%** | +6.8 pts |

> **Key Takeaway:** Excel dominates Entry/Junior expectations (**47.4%**), while advancing to Mid-Level Data Analyst roles shows a sharp jump in **BI tooling (Power BI +7.8 pts, Tableau +9.2 pts)** and **Python automation (+7.9 pts)**.

---

## 🖥️ Interactive Web BI Dashboard Features

The live frontend ([islamyasser424-design.github.io/ArabTech-Pulse-Job-Market-Analytics/](https://islamyasser424-design.github.io/ArabTech-Pulse-Job-Market-Analytics/)) connects directly to the cleaned Google Sheets tables with zero backend server:

* **7 Synchronized Slicers + Live Search:** Filter instantly by Keyword/Company, Country, Tech Domain, Seniority Level, Work Mode (`Remote` / `On-site`), Posted Month, and Salary Status (`Disclosed` / `Not Disclosed`) with removable active filter chips.
* **6 Cross-Filtering Chart.js Visuals:** Click any bar, slice, or timeline point on *Jobs by Month*, *Jobs by Country*, *Top 12 In-Demand Skills*, *Seniority Distribution*, *Jobs by Tech Domain*, or *Average Monthly Salary by Country* to filter the entire workspace.
* **Sortable Paginated Job Explorer + CSV Export:** Inspect matching roles (20 rows/page, sortable by title, company, country, seniority, remote flag, salary, or date) and export any filtered view to CSV in one click.
* **Live 5-Minute Auto-Sync + Dual Theme:** Seamless Light & Dark themes with localStorage persistence, loading skeletons, and manual `"Sync Now"` refresh.

<details>
<summary><strong>☀️ Click to Preview Light Mode Interface</strong></summary>
<br/>

![ArabTech Pulse Live Dashboard — Light Mode](assets/dashboard-light.png)

</details>

---

## 📁 Repository Structure & Tech Stack

```plaintext
ArabTech-Pulse-Job-Market-Analytics/
├── MENA_Tech_Pulse_Pipeline.ipynb   # End-to-end Python ETL, JobSpy scraping, cleaning, EDA & Google Sheets sync
├── index.html                       # Semantic responsive layout (slicers, 4 KPI cards, 6 charts, paginated table)
├── styles.css                       # Light/Dark design tokens, responsive CSS grid & skeleton loaders
├── app.js                           # Live Google Sheets GViz CSV loader, cross-filtering state engine & CSV export
├── logo.png / logo-dark.png         # Dual-theme ArabTech Pulse brand marks
├── assets/
│   ├── dashboard-dark.png           # Dark Mode dashboard screenshot
│   └── dashboard-light.png          # Light Mode dashboard screenshot
├── LICENSE                          # MIT License
└── README.md                        # Full technical documentation & Python audit report
```

* **Data Engineering & Analysis:** Python 3, `python-jobspy`, Pandas, NumPy, Regex, Matplotlib, Seaborn, `gspread`, Google Colab
* **Cloud Data Store:** Google Sheets (`Fact_Jobs` & `Bridge_Skills` relational schema)
* **Interactive Web BI:** HTML5, CSS3, ES6+ Vanilla JavaScript, Chart.js 4.4.7, PapaParse 5.4.1, GitHub Pages

---

## 🚀 Local Setup & Reproduction

### 1. Explore Live Online (Zero Setup)
👉 **[Open ArabTech Pulse Dashboard](https://islamyasser424-design.github.io/ArabTech-Pulse-Job-Market-Analytics/)**

### 2. Run the Web Dashboard Locally
```bash
git clone https://github.com/islamyasser424-design/ArabTech-Pulse-Job-Market-Analytics.git
cd ArabTech-Pulse-Job-Market-Analytics
python -m http.server 8000
# Open http://localhost:8000 in your browser
```

### 3. Run or Extend the Python ETL Notebook
Open [`MENA_Tech_Pulse_Pipeline.ipynb`](MENA_Tech_Pulse_Pipeline.ipynb) in **Google Colab** or JupyterLab to re-scrape fresh listings, inspect the cleaning & false-positive audit reports, regenerate Matplotlib/Seaborn charts, and push refreshed tables to Google Sheets.

---

## 📖 ملخص المشروع باللغة العربية

**ArabTech Pulse** هو مشروع تحليل بيانات متكامل (End-to-End) لسوق وظائف التكنولوجيا والـ IT والذكاء الاصطناعي في الشرق الأوسط وشمال أفريقيا (مصر، السعودية، الإمارات، قطر، الكويت، والأردن)، مبني بالكامل بالاعتماد على **Python** للـ Web Scraping والتنظيف والتحليل الاستكشافي (EDA)، مع تخزين الجداول المنظفة في **Google Sheets** وتشغيل لوحة تحكم ويب تفاعلية حية بـ **Chart.js** على **GitHub Pages**.

* **حجم البيانات المدققة:** **5,608 وظيفة نظيفة** و**10,829 مهارة مستخرجة** (بعد إزالة التكرارات وتنظيف الكلمات المضللة مثل `make` و`go`).
* **تحليل قطاع Data & AI:** يمثل **27.0%** من إجمالي السوق (1,514 وظيفة)، بوسيط راتب شهري **$2,423** للقطاع و**$1,822** لوظائف محلل البيانات (**$4,050** في السعودية، **$1,890** في قطر، **$1,620** في الإمارات).
* **أهم مهارات السوق:** تتصدر **Python (591)** و**SQL (545)** و**Azure (518)** و**CI/CD (454)** و**Excel (428)**، مع قفزة واضحة في الطلب على **Power BI** و**Tableau** و**Python** عند الانتقال من مستوى Junior إلى Mid-Level في تحليل البيانات.

---

## 👤 Author & Connect

**Islam Yasser**  
*Data Analyst & Business Intelligence Specialist*

* 🌐 **Portfolio Website:** [islamyasser424-design.github.io/portfolio-](https://islamyasser424-design.github.io/portfolio-/)
* 💼 **LinkedIn Profile:** [linkedin.com/in/islam-yasser-55048b378](https://www.linkedin.com/in/islam-yasser-55048b378/)
* 🐙 **GitHub Profile:** [@islamyasser424-design](https://github.com/islamyasser424-design)
* ✉️ **Email:** [islamyasser424@gmail.com](mailto:islamyasser424@gmail.com)

---
<p align="center">
  <sub>ArabTech Pulse · End-to-End Python ETL, Market Intelligence &amp; Live Web BI · © 2026 Islam Yasser.</sub>
</p>
