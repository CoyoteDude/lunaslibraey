export type NoteColor = "pink" | "blue" | "lilac" | "mint" | "amber"

export const NOTE_COLORS: {
  value: NoteColor
  label: string
  swatch: string
  chip: string
  ring: string
}[] = [
  {
    value: "pink",
    label: "Bubblegum",
    swatch: "oklch(0.8 0.11 350)",
    chip: "bg-[oklch(0.8_0.11_350)] text-[oklch(0.2_0.03_330)]",
    ring: "ring-[oklch(0.8_0.11_350)]",
  },
  {
    value: "blue",
    label: "Baby blue",
    swatch: "oklch(0.82 0.08 235)",
    chip: "bg-[oklch(0.82_0.08_235)] text-[oklch(0.2_0.03_300)]",
    ring: "ring-[oklch(0.82_0.08_235)]",
  },
  {
    value: "lilac",
    label: "Lilac",
    swatch: "oklch(0.78 0.09 300)",
    chip: "bg-[oklch(0.78_0.09_300)] text-[oklch(0.2_0.03_300)]",
    ring: "ring-[oklch(0.78_0.09_300)]",
  },
  {
    value: "mint",
    label: "Mint",
    swatch: "oklch(0.85 0.09 165)",
    chip: "bg-[oklch(0.85_0.09_165)] text-[oklch(0.2_0.03_165)]",
    ring: "ring-[oklch(0.85_0.09_165)]",
  },
  {
    value: "amber",
    label: "Honey",
    swatch: "oklch(0.83 0.11 60)",
    chip: "bg-[oklch(0.83_0.11_60)] text-[oklch(0.2_0.03_60)]",
    ring: "ring-[oklch(0.83_0.11_60)]",
  },
]

export function colorSwatch(value: string) {
  return NOTE_COLORS.find((c) => c.value === value)?.swatch ?? NOTE_COLORS[0].swatch
}

export function colorChip(value: string) {
  return NOTE_COLORS.find((c) => c.value === value)?.chip ?? NOTE_COLORS[0].chip
}

export type TemplateKey = "cornell" | "lecture" | "lab" | "study"

export const NOTE_TEMPLATES: {
  value: TemplateKey
  label: string
  description: string
  starter: string
}[] = [
  {
    value: "cornell",
    label: "Cornell notes",
    description: "Cues, notes, and a summary — the classic recall layout.",
    starter: `## Cues / Questions

- 

## Notes

- 

## Summary

`,
  },
  {
    value: "lecture",
    label: "Lecture notes",
    description: "Free-flowing notes for following along in class.",
    starter: `# Lecture — {date}

## Key ideas

- 

## Details

- 

## Follow up

- `,
  },
  {
    value: "lab",
    label: "Lab report",
    description: "Hypothesis, method, data, and conclusion for the scientists.",
    starter: `# Lab Report

## Objective

## Hypothesis

## Materials

## Procedure

1. 

## Observations / Data

## Conclusion
`,
  },
  {
    value: "study",
    label: "Reading / study guide",
    description: "Summaries, key terms, and questions for review.",
    starter: `# Study Guide

## Summary

## Key terms

- **Term** — definition

## Questions to review

1. `,
  },
]

export function templateStarter(value: string) {
  const t = NOTE_TEMPLATES.find((t) => t.value === value)
  return (t ?? NOTE_TEMPLATES[1]).starter.replace(
    "{date}",
    new Date().toLocaleDateString(),
  )
}

export function templateLabel(value: string) {
  return NOTE_TEMPLATES.find((t) => t.value === value)?.label ?? "Notes"
}

export const CLASS_COLORS = NOTE_COLORS
