import { instance } from "../instance";

export const apiContactUs = async (body: { name: string; email: string; message: string }) => {
  const res = await instance.post<{ success: boolean }>(`/contact`, body);
  return res.data;
};
