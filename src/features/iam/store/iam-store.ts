import { create } from "zustand";
import {
  type GroupName,
  INITIAL_MEMBERSHIPS,
  type Memberships,
  type PersonId,
} from "../data/world";

interface IamState {
  memberships: Memberships;
  toggleMembership: (person: PersonId, group: GroupName) => void;
  reset: () => void;
}

// Shared between the hero sentence and the groups matrix, so moving
// someone between groups changes the answer everywhere on the page.
export const useIamStore = create<IamState>((set) => ({
  memberships: INITIAL_MEMBERSHIPS,
  toggleMembership: (person, group) =>
    set(({ memberships }) => {
      const current = memberships[person];
      const next = current.includes(group)
        ? current.filter((g) => g !== group)
        : [...current, group];
      return { memberships: { ...memberships, [person]: next } };
    }),
  reset: () => set({ memberships: INITIAL_MEMBERSHIPS }),
}));
