import { api } from '@/api/client';
import type {
  Inspection,
  InspectionItem,
  InspectionWithItems,
  NewInspectionInput,
  NewInspectionItemInput,
} from '@/types';

/** Cria uma nova inspeção com status "em andamento". */
export function createInspection(input: NewInspectionInput): Promise<Inspection> {
  return api.post<Inspection>('/inspections', input);
}

/** Lista todas as inspeções, mais recentes primeiro. */
export function listInspections(): Promise<InspectionWithItems[]> {
  return api.get<InspectionWithItems[]>('/inspections');
}

/** Busca uma inspeção com todos os seus itens. */
export function getInspectionWithItems(id: string): Promise<InspectionWithItems> {
  return api.get<InspectionWithItems>(`/inspections/${id}`);
}

/** Adiciona um item a uma inspeção existente. */
export function addInspectionItem(
  inspectionId: string,
  input: NewInspectionItemInput
): Promise<InspectionItem> {
  return api.post<InspectionItem>(`/inspections/${inspectionId}/items`, input);
}

/** Busca um único item pelo id. */
export function getInspectionItem(inspectionId: string, itemId: string): Promise<InspectionItem> {
  return api.get<InspectionItem>(`/inspections/${inspectionId}/items/${itemId}`);
}

/** Atualiza os dados de um item já existente. */
export function updateInspectionItem(
  inspectionId: string,
  itemId: string,
  input: NewInspectionItemInput
): Promise<InspectionItem> {
  return api.patch<InspectionItem>(`/inspections/${inspectionId}/items/${itemId}`, input);
}

/** Remove um item ainda não finalizado da inspeção. */
export function deleteInspectionItem(inspectionId: string, itemId: string): Promise<void> {
  return api.delete<void>(`/inspections/${inspectionId}/items/${itemId}`);
}

/** Marca a inspeção como finalizada, travando novas edições. */
export function finalizeInspection(id: string): Promise<Inspection> {
  return api.patch<Inspection>(`/inspections/${id}/finalize`);
}

/** Exclui a inspeção, seus itens e as imagens associadas. */
export function deleteInspection(id: string): Promise<void> {
  return api.delete<void>(`/inspections/${id}`);
}
