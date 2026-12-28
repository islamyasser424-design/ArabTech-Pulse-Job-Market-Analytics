# 🐍 ArabTech Pulse — MENA Tech, IT & AI Job Market Web Scraping & Python Analytics

<div align="center">

[![Open In Colab](https://img.shields.io/badge/Google_Colab-Run_Python_Notebook-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=black)](https://colab.research.google.com/github/islamyasser424-design/ArabTech-Pulse-Job-Market-Analytics/blob/main/MENA_Tech_Pulse_Pipeline.ipynb)
[![Web Scraping](https://img.shields.io/badge/Web_Scraping-Python_JobSpy-F59E0B?style=for-the-badge&logo=python&logoColor=black)]()
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Pandas & NumPy](https://img.shields.io/badge/ETL_%26_Cleaning-Pandas_%26_NumPy-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![Matplotlib & Seaborn](https://img.shields.io/badge/Visual_EDA-Matplotlib_%26_Seaborn-11557C?style=for-the-badge&logo=python&logoColor=white)]()
[![Google Sheets Sync](https://img.shields.io/badge/Cloud_Export-gspread_Google_Sheets-34A853?style=for-the-badge&logo=googlesheets&logoColor=white)]()
[![Portfolio](https://img.shields.io/badge/Live_Portfolio-Islam_Yasser-F59E0B?style=for-the-badge&logo=googlechrome&logoColor=black)](https://islamyasser424-design.github.io/portfolio-/)

<p align="center">
  <strong>An end-to-end Python Web Scraping, Data Engineering, and Exploratory Data Analysis (EDA) pipeline scraping 5,645 raw listings (5,608 verified clean jobs &amp; 10,829 audited skill mentions) across 32 Tech, IT &amp; AI roles in MENA — uncovering regional hiring heatmaps, USD salary benchmarks, false-positive skill noise, and Junior vs. Mid-Level Data Analyst skill gaps.</strong>
</p>

[🚀 Open in Google Colab](https://colab.research.google.com/github/islamyasser424-design/ArabTech-Pulse-Job-Market-Analytics/blob/main/MENA_Tech_Pulse_Pipeline.ipynb) • [**🕷️ Web Scraping Engine**](#-automated-web-scraping-architecture) • [**🧹 Data Cleaning Audit**](#-data-cleaning--false-positive-audit) • [**📊 Python EDA Insights**](#-verified-market-kpis--eda-findings) • [**📖 ملخص المشروع بالعربية**](#-ملخص-المشروع-باللغة-العربية)

</div>

---

## 📑 Table of Contents
- [Executive Overview & Business Objective](#-executive-overview--business-objective)
- [Automated Web Scraping Architecture](#-automated-web-scraping-architecture)
- [End-to-End Python ETL & EDA Pipeline](#-end-to-end-python-etl--eda-pipeline)
- [Data Cleaning & False-Positive Audit](#-data-cleaning--false-positive-audit)
- [Verified Market KPIs & EDA Findings](#-verified-market-kpis--eda-findings)
- [MENA Tech Hiring Heatmap (Domains × Countries)](#-mena-tech-hiring-heatmap-domains--countries)
- [Median Monthly Salary (USD) by Tech Domain](#-median-monthly-salary-usd-by-tech-domain)
- [Python Deep Dive: Data & AI & Data Analyst Market](#-python-deep-dive-data--ai--data-analyst-market)
- [Top 15 Skills & Junior vs. Mid-Level Gap](#-top-15-skills--junior-vs-mid-level-gap)
- [Repository Contents & How to Run](#-repository-contents--how-to-run)
- [ملخص المشروع باللغة العربية](#-ملخص-المشروع-باللغة-العربية)
- [Author & Connect](#-author--connect)

---

## 📌 Executive Overview & Business Objective

Tech hiring across the Middle East & North Africa (MENA) is scattered across multiple regional job boards with unstandardized currencies, noisy job descriptions, inconsistent seniority titles, and **90.2%** undisclosed salaries.

**ArabTech Pulse** is a self-contained **Python Web Scraping & Data Analytics** study (`MENA_Tech_Pulse_Pipeline.ipynb`) engineered to:
1. **Automate multi-board Web Scraping** across **32 distinct tech roles**, **8 industry domains**, and **6 MENA markets** using `python-jobspy`.
2. **Audit, deduplicate, and normalize** raw scraped datasets into clean analytical tables (`Fact_Jobs` & `Bridge_Skills`) with standardized monthly/annual USD compensation.
3. **Eliminate NLP/regex extraction noise** by auditing and removing high-volume English false-positive tokens (`make`, `go`).
4. **Produce 18 publication-ready Matplotlib & Seaborn visualizations** answering hiring concentration, domain compensation, top skills, and **Junior vs. Mid-Level Data Analyst** career progression gaps.

---

## 🕷️ Automated Web Scraping Architecture

The ingestion stage in `MENA_Tech_Pulse_Pipeline.ipynb` automates structured job-board scraping via **`python-jobspy`** with built-in rate-limit handling, domain tagging, and regex skill parsing:

* **Target Markets (6 MENA Countries):** `Egypt`, `Saudi Arabia`, `UAE`, `Qatar`, `Kuwait`, `Jordan` *(active clean listings captured across UAE, Egypt, Saudi Arabia, Qatar, and Kuwait)*.
* **32 Scraped Roles Mapped Across 8 Tech Domains:**
  * **Data & AI:** Data Analyst, Business Intelligence, Data Engineer, Data Scientist, AI Engineer, Machine Learning Engineer
  * **Emerging & New Tech:** Prompt Engineer, Generative AI Engineer, AI Automation, MLOps Engineer, Low Code Developer, Blockchain Developer
  * **IT & Infrastructure:** IT Support, System Administrator, Network Engineer, ERP Consultant, SAP Consultant, IT Manager
  * **Software Engineering:** Software Engineer, Frontend Developer, Backend Developer, Full Stack Developer, Mobile Developer, Flutter Developer
  * **Cloud & DevOps:** DevOps Engineer, Cloud Engineer
  * **Cybersecurity:** Cybersecurity Engineer, SOC Analyst
  * **QA & Testing:** QA Engineer, Automation Tester
  * **Product & Design:** UI/UX Designer, Product Manager
* **Relational Extraction Output:** Automatically splits scraped job descriptions into a normalized **Fact Table** (`fact_mena_tech_jobs_final.csv`, 18 engineered columns) and a **Skills Bridge Table** (`bridge_mena_tech_skills_clean.csv`, joined on `job_id`), with automated sync to Google Sheets via `gspread`.

---

## 🏛️ End-to-End Python ETL & EDA Pipeline

```mermaid
flowchart TD
    subgraph S1["Stage 1: Automated Web Scraping (python-jobspy)"]
        A1["32 Target Roles × 8 Domains × 6 MENA Countries"] --> B1["Multi-Board Web Scraper<br/>5,645 Raw Job Postings · 11,905 Raw Skill Rows"]
    end

    subgraph S2["Stage 2: Python Data Cleaning & Normalization (Pandas / NumPy)"]
        B1 --> C1["Text Hygiene & Deduplication<br/>5,608 Clean Jobs · Zero Null Titles/Dates"]
        C1 --> C2["Multi-Currency Salary Normalization<br/>552 Disclosed USD Monthly/Annual Salaries (9.8%)"]
        C1 --> C3["Regex Skill Extraction & False-Positive Audit<br/>Stripped 'make' & 'go' noise → 10,829 Clean Skills"]
    end

    subgraph S3["Stage 3: Python Exploratory Data Analysis & Cloud Export"]
        C2 & C3 --> D1["18 Matplotlib & Seaborn Charts<br/>Domain Heatmaps, Salary Benchmarks & Junior vs. Mid Gap"]
        C2 & C3 --> D2["Automated Google Sheets Sync (gspread)<br/>Fact_Jobs (5,608 rows) + Bridge_Skills (10,829 rows)"]
    end
```

---

## 🧹 Data Cleaning & False-Positive Audit

Rather than trusting raw scraped text, the Python notebook enforces strict data-quality validation gates:

| Audit Stage | Before Cleaning | After Cleaning | Engineering Fix Applied |
| :--- | :---: | :---: | :--- |
| **Job Listings (`Fact_Jobs`)** | `5,645` raw rows | **`5,608` clean jobs** | Trimmed whitespace, standardized nulls (`Confidential / Not Specified`), deduplicated postings |
| **Skill Extractions (`Bridge_Skills`)** | `11,905` → `11,839` rows | **`10,829` clean skills** | Identified and removed **1,010 false-positive mentions** caused by generic English words (`make`, `go`) |
| **Salary Standardization** | Mixed currencies & intervals | **`552` USD numeric rows** | Converted local/hourly/annual compensation to `salary_monthly_usd` & `salary_annual_usd`, tagged `salary_status` (`9.8%` Disclosed / `90.2%` Not Disclosed) |
| **Seniority Taxonomy** | Unstructured job titles | **6 standardized tiers** | Engineered `seniority_level` (Mid-Level/Unspecified `3,068`, Senior `1,046`, Lead/Manager, Junior, Intern/Fresh, Principal) |

---

## 📊 Verified Market KPIs & EDA Findings

| Metric | Audited Value | Analytical Takeaway |
| :--- | :--- | :--- |
| **Clean Scraped Job Postings** | **5,608** | Multi-board verified MENA tech hiring sample |
| **Audited Skill Mentions** | **10,829** | Clean relational `Bridge_Skills` mappings linked by `job_id` |
| **Emerging & New Tech Roles** | **581 (10.4%)** | Prompt Eng, GenAI, AI Automation, MLOps, Low-Code, Blockchain |
| **Data & AI Market Share** | **1,514 (27.0%)** | Second-largest hiring pillar across `809` unique companies |
| **Remote Work Share** | **3.0%** | `170` Remote vs. `5,438` On-site listings (MENA remains heavily on-site) |
| **Overall Median Monthly Salary** | **$1,890 / mo** | Across `552` disclosed USD salaries (`9.8%` transparency rate) |
| **#1 In-Demand Skill** | **Python (591)** | Followed closely by **SQL (545)** and **Azure (518)** |

---

## 🗺️ MENA Tech Hiring Heatmap (Domains × Countries)

Audited directly from Cell 12 of `MENA_Tech_Pulse_Pipeline.ipynb`:

| Tech Domain | UAE | Saudi Arabia | Egypt | Qatar | Kuwait |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **IT & Infrastructure** | **431** | **389** | **370** | 264 | 136 |
| **Data & AI** | **427** | **348** | **321** | **265** | **153** |
| **Software Engineering** | 247 | 146 | 207 | 54 | 12 |
| **Emerging & New Tech** | 230 | 104 | 164 | 59 | 24 |
| **Product & Design** | 135 | 97 | 116 | 74 | 30 |
| **QA & Testing** | 90 | 88 | 64 | 67 | 15 |
| **Cloud & DevOps** | 104 | 51 | 73 | 18 | 3 |
| **Cybersecurity** | 40 | 66 | 89 | 35 | 2 |

---

## 💰 Median Monthly Salary (USD) by Tech Domain

Normalized monthly USD compensation across disclosed postings (Cell 7):

| Tech Domain | Disclosed Jobs (`n`) | Median Monthly Salary (USD) |
| :--- | :---: | :---: |
| **Cybersecurity** | 5 | **$3,915 / mo** |
| **Cloud & DevOps** | 10 | **$2,700 / mo** |
| **Product & Design** | 54 | **$2,700 / mo** |
| **Data & AI** | 112 | **$2,423 / mo** |
| **QA & Testing** | 51 | **$2,160 / mo** |
| **Emerging & New Tech** | 36 | **$1,890 / mo** |
| **Software Engineering** | 73 | **$1,890 / mo** |
| **IT & Infrastructure** | 211 | **$1,539 / mo** |

---

## 🔍 Python Deep Dive: Data & AI & Data Analyst Market

### Data & AI Role Salary Benchmarks (`1,514` Total Jobs | `$2,423` Median / `$3,104` Mean USD)
| Data & AI Role | Disclosed (`n`) | Median Monthly (USD) | Mean Monthly (USD) |
| :--- | :---: | :---: | :---: |
| **Machine Learning Engineer** | 3 | **$3,375** | $8,625 |
| **Business Intelligence** | 28 | **$2,789** | $3,495 |
| **Data Engineer** | 37 | **$2,700** | $3,044 |
| **Data Analyst** | 25 | **$1,822** | $2,768 |
| **AI Engineer** | 14 | **$1,688** | $2,010 |
| **Data Scientist** | 5 | **$1,462** | $2,790 |

### Data Analyst Deep Dive (`291` Jobs · `211` Companies · `1.4%` Remote)
| Country | Disclosed (`n`) | Median Monthly Salary (USD) | Mean Monthly Salary (USD) |
| :--- | :---: | :---: | :---: |
| **Saudi Arabia** | 5 | **$4,050** | $3,405 |
| **Qatar** | 5 | **$1,890** | $1,876 |
| **UAE** | 13 | **$1,620** | $3,188 |
| **Egypt** | 2 | **$670** | $670 |

---

## 🧠 Top 15 Skills & Junior vs. Mid-Level Gap

### Top 15 Most Demanded Tech Skills (Post False-Positive Cleanup)
1. **Python** (`591`) · 2. **SQL** (`545`) · 3. **Azure** (`518`) · 4. **CI/CD** (`454`) · 5. **Excel** (`428`) · 6. **Agile** (`384`) · 7. **AWS** (`373`) · 8. **Git** (`324`) · 9. **SAP** (`275`) · 10. **Kubernetes** (`264`) · 11. **Docker** (`263`) · 12. **JavaScript** (`254`) · 13. **Machine Learning** (`246`) · 14. **Linux** (`234`) · 15. **React** (`204`).

### Data Analyst Progression: Entry/Junior (`n=19`) vs. Mid-Level (`n=220`)
| Skill | Entry / Junior (%) | Mid-Level (%) | Progression Shift |
| :--- | :---: | :---: | :---: |
| **Excel** | **47.4%** | 34.5% | −12.9 pts *(foundational baseline)* |
| **SQL** | 21.1% | **25.0%** | +3.9 pts |
| **Power BI** | 15.8% | **23.6%** | **+7.8 pts** |
| **Tableau** | 5.3% | **14.5%** | **+9.2 pts** |
| **Python** | 5.3% | **13.2%** | **+7.9 pts** |
| **Agile** | 0.0% | **6.8%** | +6.8 pts |

---

## 🚀 Repository Contents & How to Run

```plaintext
ArabTech-Pulse-Job-Market-Analytics/
├── MENA_Tech_Pulse_Pipeline.ipynb   # Full Python Web Scraping (JobSpy), Cleaning, EDA (18 Charts) & Sheets Sync
└── README.md                        # Complete Technical Documentation & Audited Findings
```

### Option 1: Instant 1-Click Execution in Google Colab
[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/islamyasser424-design/ArabTech-Pulse-Job-Market-Analytics/blob/main/MENA_Tech_Pulse_Pipeline.ipynb)

### Option 2: Run Locally via Jupyter
```bash
git clone https://github.com/islamyasser424-design/ArabTech-Pulse-Job-Market-Analytics.git
cd ArabTech-Pulse-Job-Market-Analytics
pip install python-jobspy pandas numpy matplotlib seaborn gspread
jupyter notebook MENA_Tech_Pulse_Pipeline.ipynb
```

---

## 📖 ملخص المشروع باللغة العربية

**ArabTech Pulse** هو مشروع **Web Scraping وتحليل بيانات متكامل بلغة بايثون (Python)** لسوق وظائف التكنولوجيا والـ IT والذكاء الاصطناعي في الشرق الأوسط وشمال أفريقيا. يعتمد بالكامل على مكتبة **`python-jobspy`** لسحب بيانات الوظائف أوتوماتيكياً، ثم التنظيف وتوحيد الرواتب بـ **`Pandas` و`NumPy`**، واستخراج المهارات بالـ **Regex** وتنقية الـ False Positives، وتوليد **18 رسم بياني تحليلي** بـ **`Matplotlib` و`Seaborn`**.

* **نتائج الـ Web Scraping والتنظيف:** سحب **5,645 وظيفة خام** وتنقيتها إلى **5,608 وظيفة نظيفة** و**10,829 مهارة موثقة** بعد استبعاد 1,010 كلمة مضللة (`make`, `go`).
* **توزيع السوق والرواتب:** قطاع **Data & AI** يمثل **27.0%** من السوق (1,514 وظيفة بوسيط راتب شهري **$2,423**)، ووسيط راتب محلل البيانات **$1,822** (**$4,050** في السعودية، **$1,890** في قطر، **$1,620** في الإمارات).
* **أهم مهارات السوق:** تتصدر **Python (591)** ثم **SQL (545)** ثم **Azure (518)**، بينما يظهر التحليل المقارن لمحللي البيانات قفزة قوية في طلب **Power BI (+7.8%)** و**Tableau (+9.2%)** و**Python (+7.9%)** عند الانتقال من Junior إلى Mid-Level.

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
  <sub>ArabTech Pulse · Python Web Scraping, Data Engineering &amp; Market Analytics · © 2026 Islam Yasser.</sub>
</p>
