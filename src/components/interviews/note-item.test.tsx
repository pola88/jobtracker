import { screen } from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';

import {
  deleteInterviewNoteAction,
  updateInterviewNoteAction,
} from '@/actions/interview-notes';
import { mapInterviewNoteToDTO } from '@/lib/validators/interview-note';
import { buildInterviewNoteRecord } from '@/test-utils/prisma-fixtures';
import { renderWithIntl } from '@/test-utils/render';

import { NoteItem } from './note-item';

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('@/actions/interview-notes', () => ({
  deleteInterviewNoteAction: jest.fn(),
  updateInterviewNoteAction: jest.fn(),
}));

const NOTE = mapInterviewNoteToDTO(buildInterviewNoteRecord());

const renderNote = () => {
  const onDelete = jest.fn();
  renderWithIntl(
    <NoteItem note={NOTE} onEdit={jest.fn()} onDelete={onDelete} />,
  );
  const [editButton, deleteButton] = screen.getAllByRole('button');
  return { onDelete, editButton, deleteButton, user: userEvent.setup() };
};

describe('editing a note', () => {
  const submitEdit = async () => {
    const { editButton, user } = renderNote();
    await user.click(editButton);
    const textbox = screen.getByRole('textbox');
    await user.clear(textbox);
    await user.type(textbox, 'Updated note');
    await user.click(screen.getByRole('button', { name: 'Add note' }));
  };

  it('closes the editor and shows the saved note', async () => {
    jest.mocked(updateInterviewNoteAction).mockResolvedValue({
      success: true,
      note: { ...NOTE, content: 'Updated note' },
    });

    await submitEdit();

    expect(await screen.findByText('Updated note')).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('keeps the editor open when saving fails', async () => {
    jest
      .mocked(updateInterviewNoteAction)
      .mockResolvedValue({ success: false, message: 'Invalid note' });

    await submitEdit();

    expect(await screen.findByText('Invalid note')).toBeVisible();
    expect(screen.getByRole('textbox')).toHaveValue('Updated note');
  });
});

describe('deleting a note', () => {
  const confirmDelete = async () => {
    const { deleteButton, onDelete, user } = renderNote();
    await user.click(deleteButton);
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    return onDelete;
  };

  it('removes the note after a successful delete', async () => {
    jest.mocked(deleteInterviewNoteAction).mockResolvedValue({ success: true });

    const onDelete = await confirmDelete();

    expect(onDelete).toHaveBeenCalledWith(NOTE.id);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('keeps the note and shows an error toast when the delete fails', async () => {
    jest
      .mocked(deleteInterviewNoteAction)
      .mockResolvedValue({ success: false });

    const onDelete = await confirmDelete();

    expect(onDelete).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(
      'Could not delete it. Please try again.',
      expect.anything(),
    );
  });
});
