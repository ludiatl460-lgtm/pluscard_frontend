import { ResultStore } from "@/stores/ResultStore";
import { useEffect } from "react";

export const useResult =() => {
  const store = ResultStore();
  useEffect(()=>{
    store.getAllResults();
  }, [store.getAllResults]);
  return {
    error: store.error,
    results: store.results,
    loading: store.loading,
    deletingOldResults: store.deletingOldResults,
    createResult: store.createResult,
    deleteOldResults: store.deleteOldResults,
  }
}