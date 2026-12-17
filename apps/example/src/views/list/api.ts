import request, { type PageResult } from "@Passets/request";
import type { PersonItem, PersonListParams, PersonPayload } from "./types";

export * from "./types";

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
