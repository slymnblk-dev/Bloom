// What the app shows for each life stage picked in onboarding / Profile.
// 0 natural, 1 hormonal birth control, 2 trying to conceive, 3 pregnant,
// 4 (peri)menopause, 5 not sure.
export interface StageRules { predict: boolean; fertile: boolean; phases: boolean }

export function stageRules(stage: number): StageRules {
  switch (stage) {
    case 1: return { predict: true, fertile: false, phases: false }; // pill bleeds are not a natural cycle
    case 3: return { predict: false, fertile: false, phases: false }; // predictions pause
    case 4: return { predict: true, fertile: false, phases: true }; // cycles change; no fertile window
    default: return { predict: true, fertile: true, phases: true };
  }
}
