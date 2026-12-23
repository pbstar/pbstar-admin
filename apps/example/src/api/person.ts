import request from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";

export interface PersonItem {
  id: number;
  name: string;
  age: number;
  sex: string;
  ethnic: string;
  isHealthy: string;
}

export type PersonFilters = Partial<Omit<PersonItem, "id">>;
export type PersonPayload = Omit<PersonItem, "id"> & { id?: number };

export const getPersonList = (data: PersonFilters & PageParams) =>
  request.post<PageResult<PersonItem>>("/example/person/getList", data);

export const getPersonDetail = (data: { id: number }) =>
  request.get<PersonItem>("/example/person/getDetail", { params: data });

export const createPerson = (data: PersonPayload) =>
  request.post("/example/person/create", data);

export const updatePerson = (data: PersonPayload) =>
  request.post("/example/person/update", data);

export const deletePersons = (idList: number[]) =>
  request.post("/example/person/delete", { idList });
