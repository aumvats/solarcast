import type { TOURateWindow } from "@/types";

export interface TOUTemplate {
  id: string;
  name: string;
  utility: string;
  state: string;
  schedule: TOURateWindow[];
}

function hoursRange(start: number, end: number): number[] {
  const hours: number[] = [];
  for (let h = start; h < end; h++) hours.push(h);
  return hours;
}

export const TOU_TEMPLATES: TOUTemplate[] = [
  {
    id: "pge-etou-c",
    name: "E-TOU-C",
    utility: "PG&E",
    state: "CA",
    schedule: [
      { label: "Peak", hours: hoursRange(16, 21), rate: 0.38 },
      { label: "Off-Peak", hours: [...hoursRange(0, 16), ...hoursRange(21, 24)], rate: 0.12 },
    ],
  },
  {
    id: "sce-tou-d-prime",
    name: "TOU-D-PRIME",
    utility: "SCE",
    state: "CA",
    schedule: [
      { label: "Peak", hours: hoursRange(16, 21), rate: 0.34 },
      { label: "Super Off-Peak", hours: hoursRange(9, 14), rate: 0.13 },
      { label: "Off-Peak", hours: [...hoursRange(0, 9), ...hoursRange(14, 16), ...hoursRange(21, 24)], rate: 0.18 },
    ],
  },
  {
    id: "sdge-ev-tou",
    name: "EV-TOU",
    utility: "SDG&E",
    state: "CA",
    schedule: [
      { label: "Peak", hours: hoursRange(16, 21), rate: 0.6 },
      { label: "Off-Peak", hours: [...hoursRange(0, 16), ...hoursRange(21, 24)], rate: 0.14 },
    ],
  },
  {
    id: "coned-ev",
    name: "EV Rate",
    utility: "ConEd",
    state: "NY",
    schedule: [
      { label: "Peak", hours: hoursRange(8, 22), rate: 0.28 },
      { label: "Off-Peak", hours: [...hoursRange(0, 8), ...hoursRange(22, 24)], rate: 0.15 },
    ],
  },
  {
    id: "fpl-ev",
    name: "EV Rate",
    utility: "FPL",
    state: "FL",
    schedule: [
      { label: "Peak", hours: hoursRange(6, 21), rate: 0.14 },
      { label: "Off-Peak", hours: [...hoursRange(0, 6), ...hoursRange(21, 24)], rate: 0.07 },
    ],
  },
  {
    id: "aps-saver-choice",
    name: "Saver Choice Plus",
    utility: "APS",
    state: "AZ",
    schedule: [
      { label: "Peak", hours: hoursRange(16, 19), rate: 0.26 },
      { label: "Off-Peak", hours: [...hoursRange(0, 16), ...hoursRange(19, 24)], rate: 0.07 },
    ],
  },
  {
    id: "xcel-ev",
    name: "EV Accelerate",
    utility: "Xcel",
    state: "CO",
    schedule: [
      { label: "Peak", hours: hoursRange(17, 21), rate: 0.25 },
      { label: "Off-Peak", hours: [...hoursRange(0, 17), ...hoursRange(21, 24)], rate: 0.08 },
    ],
  },
  {
    id: "duke-ev",
    name: "EV Rate",
    utility: "Duke Energy",
    state: "NC",
    schedule: [
      { label: "Peak", hours: hoursRange(6, 21), rate: 0.12 },
      { label: "Off-Peak", hours: [...hoursRange(0, 6), ...hoursRange(21, 24)], rate: 0.06 },
    ],
  },
  {
    id: "pseg-time-adv",
    name: "Time Advantage",
    utility: "PSEG",
    state: "NJ",
    schedule: [
      { label: "Peak", hours: hoursRange(6, 22), rate: 0.17 },
      { label: "Off-Peak", hours: [...hoursRange(0, 6), ...hoursRange(22, 24)], rate: 0.1 },
    ],
  },
  {
    id: "ameren-tou",
    name: "TOU Rate",
    utility: "Ameren",
    state: "MO",
    schedule: [
      { label: "Peak", hours: hoursRange(14, 20), rate: 0.2 },
      { label: "Off-Peak", hours: [...hoursRange(0, 14), ...hoursRange(20, 24)], rate: 0.08 },
    ],
  },
];
