import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type { CreateCheckRequest, Document, DocumentList } from './types'

export const keys = {
  documents: ['documents'] as const,
  checks: ['checks'] as const,
}

export function useDocuments() {
  return useQuery({ queryKey: keys.documents, queryFn: api.documents.list })
}

export function useUploadDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ file, name }: { file: File; name?: string }) => api.documents.upload(file, name),
    onSuccess: (doc: Document) => {
      // Show the new document straight away; the refetch below then makes it authoritative.
      const { content: _content, ...summary } = doc
      qc.setQueryData<DocumentList>(keys.documents, (old) => ({ items: [summary, ...(old?.items ?? [])] }))
      void qc.invalidateQueries({ queryKey: keys.documents })
    },
  })
}

export function useCreateCheck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ body, signal }: { body: CreateCheckRequest; signal?: AbortSignal }) =>
      api.checks.create(body, signal),
    onSuccess: () => void qc.invalidateQueries({ queryKey: keys.checks }),
  })
}

export function useCheck(id: string | undefined) {
  return useQuery({
    queryKey: [...keys.checks, id],
    queryFn: () => api.checks.get(id as string),
    enabled: !!id,
  })
}

export function useRenameDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => api.documents.rename(id, name),
    onSuccess: () => void qc.invalidateQueries({ queryKey: keys.documents }),
  })
}

export function useDeleteDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.documents.remove(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: keys.documents }),
  })
}

export function useDocument(id: string | undefined) {
  return useQuery({
    queryKey: [...keys.documents, id],
    queryFn: () => api.documents.get(id as string),
    enabled: !!id,
  })
}

export function useChecks(limit: number, offset: number) {
  return useQuery({
    queryKey: [...keys.checks, 'list', limit, offset],
    queryFn: () => api.checks.list(limit, offset),
    placeholderData: keepPreviousData,
  })
}

export function useDeleteCheck() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.checks.remove(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: keys.checks }),
  })
}
