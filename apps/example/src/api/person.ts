import request, { type PageParams, type PageResult } from "@Passets/request";

export interface PersonItem {
  id: number;
  name: string;
  age: number;
  sex: string;
  ethnic: string;
  isHealthy: string;
}

export type PersonFilters = Partial<Omit<PersonItem, "id">>;
export type PersonListParams = PersonFilters & PageParams;
export type PersonPayload = Omit<PersonItem, "id"> & { id?: number };

export const getPersonList = (data: PersonListParams) =>
  request.post<PageResult<PersonItem>>("/example/person/getList", data);

export const getPersonDetail = (data: { id: number }) =>
  request.get<PersonItem>("/example/person/getDetail", { params: data });

export const createPerson = (data: PersonPayload) =>
  request.post("/example/person/create", data);

export const updatePerson = (data: PersonPayload) =>
  request.post("/example/person/update", data);

export const deletePersons = (idList: number[]) =>
  request.post("/example/person/delete", { idList });
