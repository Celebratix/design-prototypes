import { type GuestChanges } from '../guests';
import { type GuestProfileDraft } from '../guest-form/GuestProfileForm';

export type GuestDetailChange = Partial<GuestChanges>;
export type GuestProfileField = Exclude<keyof GuestProfileDraft, 'list'>;
export function guestProfileChange(field: GuestProfileField, draft: GuestProfileDraft): { error: string; changes?: GuestDetailChange } {
  if (field === 'firstName' || field === 'lastName') {
    const firstName = draft.firstName.trim(), lastName = draft.lastName.trim();
    const name = [firstName, lastName].filter(Boolean).join(' ');
    return name ? { error: '', changes: { name, firstName, lastName } } : { error: 'Enter a name.' };
  }
  const value = draft[field].trim();
  return { error: '', changes: { [field]: value } };
}
