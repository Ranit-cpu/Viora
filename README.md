# ✨ Viora — AI-Powered Resume Analyzer

<p align="center">
  <strong>Build a stronger resume. Find your perfect career match.</strong>
</p>

<p align="center">
  An intelligent resume analysis platform that helps job seekers understand how well their resumes align with job descriptions through automated parsing, skill analysis, and ATS-style scoring.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk" />
  <img src="https://img.shields.io/badge/Spring%20Boot-3.5-green?style=for-the-badge&logo=springboot" />
  <img src="https://img.shields.io/badge/Python-FastAPI-blue?style=for-the-badge&logo=fastapi" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-316192?style=for-the-badge&logo=postgresql" />
</p>

---

## 🚀 About Viora

**Viora** is an AI-powered resume intelligence platform designed to help candidates optimize their resumes for specific job opportunities.

Instead of guessing whether a resume will pass an Applicant Tracking System (ATS), Viora analyzes the relationship between a candidate's resume and a job description.

Upload your resume once, analyze multiple job descriptions, understand skill gaps, and make data-driven improvements to your job applications.

### 💡 The Vision

Make professional resume analysis accessible, understandable, and actionable for every job seeker.

---

## ✨ Key Features

- 📄 **Resume Upload & Parsing** — Upload PDF resumes and extract structured text for analysis.
- 🎯 **ATS Compatibility Scoring** — Generate an overall resume-to-job match score.
- 🧠 **Skill Gap Analysis** — Identify matching and missing skills based on job requirements.
- 🔑 **Keyword Analysis** — Understand which important job-related keywords appear in your resume.
- 📊 **Detailed Score Breakdown** — Evaluate skills, keywords, experience, and education separately.
- ♻️ **Resume Management** — Maintain a current resume while preserving historical resume records.
- 📈 **Analysis History** — Store previous resume-job matching results for future reference.
- 🔐 **Authentication & Security** — Secure application access using Spring Security.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| Resume Processing | Python, FastAPI |
| Document Processing | PDF text extraction |
| Build Tool | Maven |
| API Communication | REST APIs |
| Version Control | Git & GitHub |

---

## 🏗️ Architecture

Viora follows a modular backend architecture, separating application management from document processing and resume analysis.

```text
                  ┌──────────────────────┐
                  │      Client App      │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │   Spring Boot API   │
                  │       Java 21       │
                  └──────────┬───────────┘
                             │
             ┌───────────────┼────────────────┐
             │               │                │
             ▼               ▼                ▼
       ┌──────────┐   ┌────────────┐   ┌──────────────┐
       │   Auth   │   │   Resume   │   │  Matching    │
       │  Module  │   │   Module   │   │   Module     │
       └──────────┘   └─────┬──────┘   └──────┬───────┘
                            │                 │
                            ▼                 ▼
                    ┌──────────────┐  ┌──────────────┐
                    │ Python       │  │ ATS Scoring  │
                    │ FastAPI      │  │ Engine       │
                    └──────────────┘  └──────────────┘
                            │                 │
                            └────────┬────────┘
                                     ▼
                           ┌──────────────────┐
                           │   PostgreSQL     │
                           │    Database      │
                           └──────────────────┘
```

---

## ⚙️ How It Works

### 1. Upload Your Resume

Upload your resume in PDF format. Viora extracts the resume content and stores the associated resume information.

### 2. Provide a Job Description

Submit the job description for the position you want to apply for.

### 3. Resume Analysis

The matching engine evaluates the resume against the job requirements.

### 4. Get Your ATS Match Score

Receive an overall score and a detailed breakdown covering:

| Analysis Category | What It Evaluates |
|---|---|
| Skills Score | Relevant skills found in the resume |
| Keywords Score | Important job-related keywords |
| Experience Score | Alignment with experience requirements |
| Education Score | Education-related alignment |

### 5. Identify Skill Gaps

Understand your matched and missing skills and keywords to identify areas where your resume could improve.

---

## 📁 Project Structure

```text
viora/
│
├── Backend/
│   │
│   ├── backend-java/
│   │   ├── src/
│   │   │   ├── main/
│   │   │   │   ├── java/com/resumeai/backend/
│   │   │   │   │   ├── auth/
│   │   │   │   ├── job/
│   │   │   │   ├── matching/
│   │   │   │   ├── resume/
│   │   │   │   └── BackendApplication.java
│   │   │   │
│   │   │   └── resources/
│   │   │
│   │   └── pom.xml
│   │
│   └── backend-python/
│       └── ...
│
└── README.md
```

*Note: The Python directory name and exact internal structure should be adjusted to match your repository.*

---

## 💻 Getting Started

### Prerequisites

Make sure you have the following installed:

- Java 21 or later
- Maven
- Python 3.10+
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/viora.git

cd viora
```

### 2. Configure PostgreSQL

Create a PostgreSQL database:

```sql
CREATE DATABASE viora;
```

Configure your Spring Boot database credentials in `application.properties` or your environment configuration.

Example:

```properties
spring.datasource.url=${DB_URL:jdbc:postgresql://localhost:5432/viora}
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD}
```

### 3. Run the Java Backend

```bash
cd Backend/backend-java

./mvnw clean install

./mvnw spring-boot:run
```

The Spring Boot application will start on:

```text
http://localhost:8080
```

### 4. Run the Python Processing Service

Navigate to your Python backend directory:

```bash
cd Backend/backend-python
```

Create and activate a virtual environment:

```bash
python -m venv venv

source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI application using your project's ASGI entry point. For example, if it is `main.py`:

```bash
uvicorn main:app --reload
```

---

## 🔌 API Overview

The Java backend is organized around authentication, resume management, job descriptions, and matching.

| Module | Responsibility |
|---|---|
| Authentication | User registration, login, and authentication |
| Resume | PDF upload and resume management |
| Job | Job description management |
| Matching | Resume-to-job analysis and score generation |

Example matching workflow:

```text
1. Authenticate user
2. Upload resume
3. Submit job description
4. Parse job requirements
5. Retrieve current resume
6. Calculate ATS match scores
7. Save analysis result
8. Return detailed matching response
```

*For exact endpoint paths and request formats, refer to the controllers in the source code.*

---

## 🔒 Data Management

Viora is designed around a reusable resume workflow:

- A candidate uploads a resume once.
- The uploaded resume becomes the current resume.
- Multiple job descriptions can be analyzed against that resume.
- Uploading a new resume changes the current resume.
- Historical resumes and matching records are preserved.

Job descriptions are intended to be processed without permanent storage by default.

---

## 🧪 Testing

Run the backend test suite:

```bash
./mvnw test
```

Run a specific ATS scoring test:

```bash
./mvnw -Dtest=AtsScoringServiceTest test
```

---

## 🗺️ Roadmap

- [x] Spring Boot backend foundation
- [x] PostgreSQL integration
- [x] Resume upload and PDF extraction
- [x] ATS scoring engine foundation
- [x] Skill and keyword comparison
- [x] Resume history and current-resume workflow
- [ ] Advanced resume section extraction
- [ ] AI-powered resume improvement suggestions
- [ ] Resume formatting and compatibility analysis
- [ ] Personalized job recommendations
- [ ] Interactive analytics dashboard
- [ ] Production deployment and scalability improvements

---

## 🎯 Why Viora?

Traditional resume builders focus on formatting.

Viora focuses on **understanding how your resume aligns with the opportunities you want.**

The goal is not simply to generate another resume, but to help candidates make smarter career decisions using meaningful analysis.

---

## 👨‍💻 Author

**Ranit Saha**

Software Developer | Backend Engineering | Java | Spring Boot | Python

- GitHub: [@Ranit-cpu](https://github.com/Ranit-cpu)
- LinkedIn: [Ranit Saha](https://www.linkedin.com/in/ranit-saha-b58984225/)

---

<p align="center">
  <strong>Viora — Your Resume. Your Potential. Your Next Opportunity.</strong>
</p>

<p align="center">
  Made with ❤️ by Ranit Saha
</p>
