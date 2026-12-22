import { useQuery } from '@tanstack/react-query';
import { ENVIRONMENT_TAGS, WORKSPACE_TYPES } from '../constants/index.js';
import { useAuth } from './useAuth.js';
import { optionService } from '../services/platformServices.js';

const DEFAULT_DOCUMENT_TYPES = Object.freeze([
  { value: 'business_registration', label: 'Business Registration' },
  { value: 'identity_proof', label: 'Identity Proof' },
  { value: 'address_proof', label: 'Address Proof' },
  { value: 'other', label: 'Other Document' },
]);

export function useWorkspaceOptions({ activeOnly = true } = {}) {
  const { user } = useAuth();
  const scopeKey = user ? `${user.role}:${user._id}` : 'public';

  const query = useQuery({
    queryKey: ['workspace-options', scopeKey, activeOnly],
    queryFn: () => optionService.list({ activeOnly }),
    staleTime: 30_000,
  });

  const apiTypes = query.data?.data?.workspaceTypes;
  const apiTags = query.data?.data?.environmentTags;
  const apiDocTypes = query.data?.data?.documentTypes;

  return {
    ...query,
    workspaceTypes:
      Array.isArray(apiTypes) && apiTypes.length > 0 ? apiTypes : WORKSPACE_TYPES,
    environmentTags:
      Array.isArray(apiTags) && apiTags.length > 0 ? apiTags : ENVIRONMENT_TAGS,
    documentTypes:
      Array.isArray(apiDocTypes) && apiDocTypes.length > 0
        ? apiDocTypes
        : DEFAULT_DOCUMENT_TYPES,
    allOptions: query.data?.data?.options || [],
  };
}
