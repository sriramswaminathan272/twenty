import { CoreObjectNameSingular } from 'twenty-shared/types';
import { t } from '@lingui/core/macro';

export const getEmptyStateTitle = (
  objectNameSingular: string,
  objectLabel: string,
) => {
  if (objectNameSingular === CoreObjectNameSingular.WorkflowVersion) {
    return t`No workflow versions yet`;
  }

  if (objectNameSingular === CoreObjectNameSingular.WorkflowRun) {
    return t`No workflow runs yet`;
  }

  if (objectNameSingular === CoreObjectNameSingular.Company) {
    return t`No companies yet — add your first one to get started.`;
  }

  return t`Add your first ${objectLabel}`;
};
