import axios from "axios";

export const service = axios.create({
  baseURL: "/api",
  timeout: 6000,
  allowAbsoluteUrls: false,
});
