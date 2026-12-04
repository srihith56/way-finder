import { STUDENT_PRESETS } from '../data/presets.ts';
import type { CompanionWorkspace } from '../types.ts';

const STORAGE_KEY = 'wayfinder_workspace_v1';

export function loadWorkspace(): CompanionWorkspace {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return STUDENT_PRESETS.robotics;
    }
    const parsed = JSON.parse(raw) as CompanionWorkspace;
    if (!parsed?.profile?.name || !Array.isArray(parsed.milestones)) {
      return STUDENT_PRESETS.robotics;
    }
    return parsed;
  } catch {
    return STUDENT_PRESETS.robotics;
  }
}

export function saveWorkspace(workspace: CompanionWorkspace): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
  } catch {
    // Ignore storage quota issues gracefully
  }
}
