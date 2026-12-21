import { addInterviewStepAction } from '@/actions/interview-steps';
import { InterviewStepDTO } from '@/lib/validators/interview-step';

import { InterviewStepForm } from '../forms/interview-step';

type AddStepFormProps = {
  interviewId: string;
  onCreate: (step: InterviewStepDTO) => void;
  onClose: () => void;
};

export const AddStepForm = ({
  interviewId,
  onCreate,
  onClose,
}: AddStepFormProps) => (
  <div className='panel p-4'>
    <InterviewStepForm
      action={(data) => addInterviewStepAction(interviewId, data)}
      defaultValues={{
        type: 'interview',
        title: '',
        status: 'scheduled',
        notes: '',
        scheduledAt: new Date(),
      }}
      onCancel={onClose}
      onSuccess={(step) => {
        onCreate(step);
        onClose();
      }}
    />
  </div>
);
