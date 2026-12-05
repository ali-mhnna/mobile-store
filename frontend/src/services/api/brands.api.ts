import { httpGet } from "@/services/api/client";
import type { Brand } from "@/types/models";

export const brandsApi = {
  list: async (): Promise<Brand[]> => {
    const response = await httpGet<{ data: Brand[] }>("/brands");

    return response.data;
  },
};
