package com.resumeai.backend.job.services;

import com.resumeai.backend.job.dtos.JobParsingResult;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class JobParserService {

      private static final List<String> COMMON_SKILLS = List.of(

              "Java",
              "Python",
              "C++",
              "C",
              "JavaScript",
              "TypeScript",
              "Node.js",
              "React",
              "Angular",
              "Vue.js",

              "Spring Boot",
              "Spring",
              "FastAPI",
              "Django",
              "Flask",

              "REST API",
              "REST APIs",
              "Microservices",

              "PostgreSQL",
              "MySQL",
              "MongoDB",
              "SQLite",
              "Redis",

              "Hibernate",
              "JPA",
              "SQL",
              "NoSQL",

              "AWS",
              "Azure",
              "GCP",

              "Docker",
              "Kubernetes",
              "Linux",
              "Git",
              "GitHub",
              "Jenkins",

              "Kafka",
              "RabbitMQ",

              "HTML",
              "CSS",
              "Tailwind CSS",

              "Data Structures",
              "Algorithms",
              "Object-Oriented Programming",
              "OOP",

              "System Design",
              "Distributed Systems",

              "JUnit",
              "Mockito",

              "Maven",
              "Gradle"
      );


      public JobParsingResult parse(String description) {

            if (description == null || description.isBlank()) {
                  throw new IllegalArgumentException(
                          "Job description cannot be empty"
                  );
            }

            String normalized = description
                    .replace("\r\n", "\n")
                    .replace("\r", "\n")
                    .trim();


            String requiredSkills =
                    extractSkills(normalized);


            String preferredSkills =
                    extractSection(
                            normalized,
                            "preferred skills",
                            "preferred qualifications",
                            "nice to have",
                            "good to have"
                    );


            String responsibilities =
                    extractSection(
                            normalized,
                            "responsibilities",
                            "what you will do",
                            "what you'll do",
                            "role and responsibilities"
                    );


            String qualifications =
                    extractSection(
                            normalized,
                            "qualifications",
                            "requirements",
                            "required qualifications",
                            "minimum qualifications"
                    );


            String experience =
                    extractExperience(normalized);


            String education =
                    extractEducation(normalized);


            String keywords =
                    extractKeywords(normalized);


            return new JobParsingResult(
                    requiredSkills,
                    preferredSkills,
                    responsibilities,
                    qualifications,
                    experience,
                    education,
                    keywords
            );
      }


      private String extractSkills(String text) {

            Set<String> found = new LinkedHashSet<>();

            String lowerText = text.toLowerCase(Locale.ROOT);

            for (String skill : COMMON_SKILLS) {

                  if (lowerText.contains(skill.toLowerCase(Locale.ROOT))) {
                        found.add(skill);
                  }
            }

            return String.join(", ", found);
      }


      private String extractSection(
              String text,
              String... headings
      ) {

            String[] lines = text.split("\\n");

            StringBuilder result = new StringBuilder();

            boolean collecting = false;

            for (String line : lines) {

                  String trimmed = line.trim();

                  if (trimmed.isEmpty()) {
                        continue;
                  }

                  String lower = trimmed.toLowerCase(Locale.ROOT);

                  if (matchesHeading(lower, headings)) {

                        collecting = true;
                        continue;
                  }


                  if (collecting && isSectionHeading(lower)) {
                        break;
                  }


                  if (collecting) {

                        if (result.length() > 0) {
                              result.append("\n");
                        }

                        result.append(trimmed);
                  }
            }

            return result.toString().trim();
      }


      private boolean matchesHeading(
              String text,
              String... headings
      ) {

            for (String heading : headings) {

                  if (text.equals(heading)
                          || text.equals(heading + ":")
                          || text.startsWith(heading + ":")) {

                        return true;
                  }
            }

            return false;
      }


      private boolean isSectionHeading(String text) {

            String[] headings = {

                    "responsibilities",
                    "requirements",
                    "qualifications",
                    "preferred qualifications",
                    "preferred skills",
                    "nice to have",
                    "good to have",
                    "education",
                    "experience",
                    "about the role",
                    "about the company",
                    "benefits",
                    "what you will do",
                    "what you'll do"

            };

            return matchesHeading(text, headings);
      }


      private String extractExperience(String text) {

            List<String> results = new ArrayList<>();

            Pattern pattern = Pattern.compile(
                    "(\\d+)\\s*\\+?\\s*(?:years?|yrs?)\\s+(?:of\\s+)?experience",
                    Pattern.CASE_INSENSITIVE
            );

            Matcher matcher = pattern.matcher(text);

            while (matcher.find()) {

                  results.add(matcher.group());
            }

            return String.join(", ", results);
      }


      private String extractEducation(String text) {

            List<String> educationKeywords = List.of(

                    "bachelor",
                    "bachelor's",
                    "master",
                    "master's",
                    "b.tech",
                    "b.e",
                    "m.tech",
                    "m.e",
                    "computer science",
                    "engineering",
                    "degree",
                    "undergraduate",
                    "graduate"

            );

            List<String> found = new ArrayList<>();

            String lower = text.toLowerCase(Locale.ROOT);

            for (String keyword : educationKeywords) {

                  if (lower.contains(keyword)) {
                        found.add(keyword);
                  }
            }

            return String.join(", ", found);
      }


      private String extractKeywords(String text) {

            Set<String> keywords = new LinkedHashSet<>();

            keywords.addAll(
                    Arrays.asList(
                            extractSkills(text)
                                    .split(",\\s*")
                    )
            );

            String lower = text.toLowerCase(Locale.ROOT);

            List<String> importantKeywords = List.of(

                    "backend",
                    "frontend",
                    "full stack",
                    "software engineer",
                    "software developer",
                    "developer",
                    "api",
                    "cloud",
                    "scalable",
                    "distributed systems",
                    "machine learning",
                    "artificial intelligence",
                    "database",
                    "security",
                    "authentication",
                    "authorization",
                    "testing",
                    "agile",
                    "scrum"

            );

            for (String keyword : importantKeywords) {

                  if (lower.contains(keyword)) {
                        keywords.add(keyword);
                  }
            }

            keywords.remove("");

            return String.join(", ", keywords);
      }
}