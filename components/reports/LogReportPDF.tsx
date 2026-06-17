import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 11,
    lineHeight: 1.5,
    color: "#111827",
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 10,
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: "#4B5563",
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
    color: "#1F2937",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: 2,
  },
  row: {
    flexDirection: "row",
    marginBottom: 4,
  },
  label: {
    width: 150,
    fontFamily: "Helvetica-Bold",
    color: "#4B5563",
  },
  value: {
    flex: 1,
  },
  textBlock: {
    marginBottom: 8,
    textAlign: "justify",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 9,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 10,
  },
  pageNumber: {
    position: "absolute",
    fontSize: 9,
    bottom: 30,
    right: 40,
    color: "#9CA3AF",
  }
});

function monthName(m: number): string {
  const date = new Date(2000, m - 1, 1);
  return date.toLocaleString("en-US", { month: "long" });
}

export function LogReportPDF({ log, profile }: { log: any; profile?: any }) {
  const isEcsa = log.registration_tracks?.track_type === "ECSA";
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Monthly Training & Experience Report</Text>
          <Text style={styles.subtitle}>
            {monthName(log.month)} {log.year} - {log.registration_tracks?.track_type} ({log.registration_tracks?.target_category})
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.label}>Candidate Name:</Text>
            <Text style={styles.value}>{profile?.candidate_name || "N/A"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Current Role:</Text>
            <Text style={styles.value}>{profile?.current_role || "N/A"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Employer:</Text>
            <Text style={styles.value}>{profile?.employer || "N/A"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Project Name:</Text>
            <Text style={styles.value}>{log.projects?.project_name || "N/A"}</Text>
          </View>
        </View>

        {log.executive_summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Executive Summary</Text>
            <Text style={styles.textBlock}>{log.executive_summary}</Text>
          </View>
        )}

        {log.key_activities && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Key Activities</Text>
            <Text style={styles.textBlock}>{log.key_activities}</Text>
          </View>
        )}

        {log.key_responsibilities && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Key Responsibilities</Text>
            <Text style={styles.textBlock}>{log.key_responsibilities}</Text>
          </View>
        )}

        {log.problems_encountered && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Problems Encountered</Text>
            <Text style={styles.textBlock}>{log.problems_encountered}</Text>
          </View>
        )}

        {log.decisions_made && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Decisions Made</Text>
            <Text style={styles.textBlock}>{log.decisions_made}</Text>
          </View>
        )}

        {log.outcomes_achieved && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Outcomes Achieved</Text>
            <Text style={styles.textBlock}>{log.outcomes_achieved}</Text>
          </View>
        )}

        {log.lessons_learned && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lessons Learned</Text>
            <Text style={styles.textBlock}>{log.lessons_learned}</Text>
          </View>
        )}

        {log.next_month_actions && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Next Month's Actions</Text>
            <Text style={styles.textBlock}>{log.next_month_actions}</Text>
          </View>
        )}

        {isEcsa && log.responsibility_level && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Responsibility Level</Text>
            <Text style={styles.textBlock}>Level {log.responsibility_level}</Text>
          </View>
        )}

        <Text style={styles.footer}>
          Generated by Pr Logbook Tracker • {new Date().toLocaleDateString("en-ZA")}
        </Text>
        
        <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
          `${pageNumber} / ${totalPages}`
        )} fixed />
      </Page>
    </Document>
  );
}
