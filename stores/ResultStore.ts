import {create} from "zustand";
import { getAllResults, createResult, deleteOldResults } from "@/services/ResultService";
import { Result } from "@/types/Result";

interface ResultState {
   results: Result[];
   error: string | null;
   loading: boolean;
   deletingOldResults: boolean;

   getAllResults: () => Promise<void>;
   createResult: (result: Result) => Promise<void>;
   deleteOldResults: () => Promise<number>;
}

export const ResultStore = create<ResultState>((set)=>({
    results: [],
    error: null,
    loading: false,
    deletingOldResults: false,
    getAllResults: async() => {
       try {
         set({loading: true, error: null});
         const result: Result[] = await getAllResults();
         set({
            results: result,
            loading: false
         });
       } catch (e: any) {
          set({error: e?.response?.data?.message || e?.message || "ການໂຫລດຂໍ້ມູນລົ້ມເຫຼວ", loading: false});
       }
    },
    createResult: async(result: Result) => {
      try {
         const newResult:Result = await createResult(result);
         set((state)=>({
            results: [...state.results, newResult]
         }));
      } catch (e: any) {
         set({error: e?.response?.data?.message || e?.message || "ການສ້າງຂໍ້ມູນລົ້ມເຫຼວ"});
      }
    },
    deleteOldResults: async () => {
      try {
        set({deletingOldResults: true, error: null});
        const deletedCount = await deleteOldResults();
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 7);
        set((state) => ({
          deletingOldResults: false,
          results: state.results.filter((item) => !item.createdAt || new Date(item.createdAt) >= cutoff),
        }));
        return deletedCount;
      } catch (e: any) {
        set({
          deletingOldResults: false,
          error: e?.response?.data?.message || e?.message || "ການລຶບຂໍ້ມູນເກົ່າລົ້ມເຫຼວ",
        });
        throw e;
      }
    },
}))