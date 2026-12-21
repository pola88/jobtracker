import type { Interview, InterviewNote, InterviewStep } from '@prisma/client';

import {
  type InterviewDTO,
  mapInterviewToDTO,
} from '@/lib/validators/interview';
import {
  type InterviewNoteDTO,
  mapInterviewNoteToDTO,
} from '@/lib/validators/interview-note';
import {
  type InterviewStepDTO,
  mapInterviewStepToDTO,
} from '@/lib/validators/interview-step';

/** Everything that the user wrote about an application. */
export type InterviewExportDTO = InterviewDTO & {
  steps: InterviewStepDTO[];
  notes: InterviewNoteDTO[];
};

export function mapInterviewToExportDTO({
  steps,
  notes,
  ...interview
}: Interview & {
  steps: InterviewStep[];
  notes: InterviewNote[];
}): InterviewExportDTO {
  return {
    ...mapInterviewToDTO(interview),
    steps: steps.map(mapInterviewStepToDTO),
    notes: notes.map(mapInterviewNoteToDTO),
  };
}
