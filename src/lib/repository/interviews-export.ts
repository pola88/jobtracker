import 'server-only';

import { prisma } from '@/lib/prisma';
import {
  type InterviewExportDTO,
  mapInterviewToExportDTO,
} from '@/lib/validators/interview-export';

export const findInterviewsToExport = async (
  userId: string,
): Promise<InterviewExportDTO[]> => {
  const interviews = await prisma.interview.findMany({
    where: { userId },
    include: {
      steps: { orderBy: { createdAt: 'asc' } },
      notes: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: [{ date: 'desc' }, { id: 'asc' }],
  });
  return interviews.map(mapInterviewToExportDTO);
};
