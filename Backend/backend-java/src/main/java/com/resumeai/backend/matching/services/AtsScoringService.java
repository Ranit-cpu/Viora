package com.resumeai.backend.matching.services;

import com.resumeai.backend.job.entity.Job;
import com.resumeai.backend.resume.entity.Resume;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AtsScoringService {

      /*
       * Overall ATS score:
       *
       * Skills       = 45%
       * Keywords     = 25%
       * Experience   = 15%
       * Education    = 15%
       */

      private static final double SKILLS_WEIGHT = 0.45;
      private static final double KEYWORDS_WEIGHT = 0.25;
      private static final double EXPERIENCE_WEIGHT = 0.15;
      private static final double EDUCATION_WEIGHT = 0.15;


      public AtsResult calculate(Resume resume, Job job) {

            String resumeText = normalize(resume.getExtractedText());

            /*
             * ---------------------------
             * SKILLS
             * ---------------------------
             */

            List<String> requiredSkills =
                    parseList(job.getRequiredSkills());

            List<String> preferredSkills =
                    parseList(job.getPreferredSkills());

            List<String> allSkills = new ArrayList<>();

            allSkills.addAll(requiredSkills);
            allSkills.addAll(preferredSkills);

            allSkills = allSkills.stream()
                    .distinct()
                    .toList();

            List<String> matchedSkills = new ArrayList<>();
            List<String> missingSkills = new ArrayList<>();

            for (String skill : allSkills) {

                  String normalizedSkill = normalize(skill);

                  if (containsTerm(resumeText, normalizedSkill)) {
                        matchedSkills.add(skill);
                  } else {
                        missingSkills.add(skill);
                  }
            }

            double skillsScore = calculatePercentage(
                    matchedSkills.size(),
                    allSkills.size()
            );


            /*
             * ---------------------------
             * KEYWORDS
             * ---------------------------
             */

            List<String> keywords =
                    parseList(job.getKeywords());

            List<String> matchedKeywords = new ArrayList<>();
            List<String> missingKeywords = new ArrayList<>();

            for (String keyword : keywords) {

                  String normalizedKeyword = normalize(keyword);

                  if (containsTerm(resumeText, normalizedKeyword)) {
                        matchedKeywords.add(keyword);
                  } else {
                        missingKeywords.add(keyword);
                  }
            }

            double keywordsScore = calculatePercentage(
                    matchedKeywords.size(),
                    keywords.size()
            );


            /*
             * ---------------------------
             * EXPERIENCE
             * ---------------------------
             */

            double experienceScore =
                    calculateExperienceScore(
                            resumeText,
                            job.getExperience()
                    );


            /*
             * ---------------------------
             * EDUCATION
             * ---------------------------
             */

            double educationScore =
                    calculateEducationScore(
                            resumeText,
                            job.getEducation()
                    );


            /*
             * ---------------------------
             * OVERALL SCORE
             * ---------------------------
             */

            double overallScore =
                    skillsScore * SKILLS_WEIGHT
                            + keywordsScore * KEYWORDS_WEIGHT
                            + experienceScore * EXPERIENCE_WEIGHT
                            + educationScore * EDUCATION_WEIGHT;


            return new AtsResult(
                    round(overallScore),
                    round(skillsScore),
                    round(keywordsScore),
                    round(experienceScore),
                    round(educationScore),
                    matchedSkills,
                    missingSkills,
                    matchedKeywords,
                    missingKeywords
            );
      }


      private double calculatePercentage(
              int matched,
              int total
      ) {

            if (total == 0) {
                  return 100.0;
            }

            return ((double) matched / total) * 100.0;
      }


      private double calculateExperienceScore(
              String resumeText,
              String requiredExperience
      ) {

            if (requiredExperience == null ||
                    requiredExperience.isBlank()) {

                  return 100.0;
            }

            /*
             * Example:
             *
             * "2+ years"
             * "3 years"
             * "2 years of experience"
             */

            MatcherData requirement =
                    extractYears(requiredExperience);

            if (requirement.years == null) {

                  /*
                   * If we cannot determine the required number
                   * of years, perform textual matching.
                   */

                  return containsTerm(
                          resumeText,
                          normalize(requiredExperience)
                  ) ? 100.0 : 50.0;
            }

            MatcherData resumeExperience =
                    extractYears(resumeText);

            if (resumeExperience.years == null) {

                  /*
                   * Resume doesn't explicitly state years.
                   *
                   * Give partial score rather than automatically
                   * rejecting it.
                   */

                  return 50.0;
            }

            if (resumeExperience.years >= requirement.years) {
                  return 100.0;
            }

            return Math.max(
                    0.0,
                    (resumeExperience.years /
                            requirement.years) * 100.0
            );
      }


      private double calculateEducationScore(
              String resumeText,
              String requiredEducation
      ) {

            if (requiredEducation == null ||
                    requiredEducation.isBlank()) {

                  return 100.0;
            }

            String education =
                    normalize(requiredEducation);

            String[] terms =
                    education.split("\\s+");

            int matched = 0;

            for (String term : terms) {

                  if (term.length() < 3) {
                        continue;
                  }

                  if (containsTerm(resumeText, term)) {
                        matched++;
                  }
            }

            if (matched == 0) {
                  return 0.0;
            }

            return Math.min(
                    100.0,
                    ((double) matched / terms.length) * 100.0
            );
      }


      private MatcherData extractYears(String text) {

            if (text == null) {
                  return new MatcherData(null);
            }

            Pattern pattern =
                    Pattern.compile(
                            "(\\d+(?:\\.\\d+)?)\\s*\\+?\\s*(?:years?|yrs?)",
                            Pattern.CASE_INSENSITIVE
                    );

            var matcher = pattern.matcher(text);

            if (matcher.find()) {

                  try {

                        double years =
                                Double.parseDouble(
                                        matcher.group(1)
                                );

                        return new MatcherData(years);

                  } catch (NumberFormatException ignored) {
                  }
            }

            return new MatcherData(null);
      }


      private List<String> parseList(String value) {

            if (value == null || value.isBlank()) {
                  return new ArrayList<>();
            }

            return Arrays.stream(
                            value.split("[,;\\n|]")
                    )
                    .map(String::trim)
                    .filter(s -> !s.isBlank())
                    .distinct()
                    .collect(Collectors.toList());
      }


      private boolean containsTerm(
              String text,
              String term
      ) {

            if (text == null ||
                    text.isBlank() ||
                    term == null ||
                    term.isBlank()) {

                  return false;
            }

            /*
             * Exact-ish word matching.
             *
             * This prevents:
             *
             * "java" matching "javascript"
             */

            String regex =
                    "(?<![a-zA-Z0-9])"
                            + Pattern.quote(term)
                            + "(?![a-zA-Z0-9])";

            return Pattern
                    .compile(regex, Pattern.CASE_INSENSITIVE)
                    .matcher(text)
                    .find();
      }


      private String normalize(String text) {

            if (text == null) {
                  return "";
            }

            return text
                    .toLowerCase(Locale.ROOT)
                    .replaceAll("\\s+", " ")
                    .trim();
      }


      private double round(double value) {

            return Math.round(value * 100.0) / 100.0;
      }


      private record MatcherData(Double years) {
      }


      public record AtsResult(

              double overallScore,

              double skillsScore,

              double keywordsScore,

              double experienceScore,

              double educationScore,

              List<String> matchedSkills,

              List<String> missingSkills,

              List<String> matchedKeywords,

              List<String> missingKeywords

      ) {
      }
}